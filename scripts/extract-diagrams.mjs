/**
 * Automated Diagram Extraction & Linking Pipeline for ICSEPrep
 *
 * Renders PDF pages to PNG, uses Gemini Vision to locate bounding boxes for
 * `has_diagram: true` questions in `data/seed/<subject>/<year>.json`, crops
 * each diagram, saves it to `diagrams/<subject>/<year>/<q>.png`, updates the
 * seed JSON `diagram_path`, and optionally uploads + links in Supabase.
 *
 * Usage:
 *   node scripts/extract-diagrams.mjs <subject-slug> <year> <pdf-path> [--upload]
 *   node scripts/extract-diagrams.mjs --all [--subject <slug>] [--upload]
 *
 * Example:
 *   node scripts/extract-diagrams.mjs physics 2025 ./pdfs/physics/2025.pdf --upload
 *   node scripts/extract-diagrams.mjs --all --subject biology --upload
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { createClient } from '@supabase/supabase-js';

async function loadEnvLocal() {
  try {
    const raw = await fs.readFile(path.resolve('.env.local'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    // .env.local optional if env vars are already set
  }
}

function sanitizeFilename(qNum) {
  return qNum
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function renderSpecificPdfPages(pdfPath, pageNumbers, scale = 2.0) {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const bytes = new Uint8Array(await fs.readFile(pdfPath));
  const pdf = await pdfjsLib.getDocument({ data: bytes, useSystemFont: true }).promise;

  const pageMap = new Map();
  for (const pageNum of pageNumbers) {
    if (pageNum < 1 || pageNum > pdf.numPages || pageMap.has(pageNum)) continue;
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
    const context = canvas.getContext('2d');

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: context, viewport }).promise;
    pageMap.set(pageNum, canvas);
  }
  return pageMap;
}

async function detectDiagramBoxes(apiKey, pdfPath, diagramQuestions) {
  const questionList = diagramQuestions
    .map(
      (q) =>
        `- "${q.question_number}": ${q.question_markdown.replace(/\s+/g, ' ').slice(0, 180)}`
    )
    .join('\n');

  const prompt = `You are locating diagrams/figures in this ICSE Class 10 exam paper PDF.

Find the diagram/figure for each of these questions:
${questionList}

Rules:
- Return ONLY valid JSON matching:
  { "diagrams": [ { "question_number": string, "page": number, "box_2d": [ymin, xmin, ymax, xmax] } ] }
- "page" is the 1-based page number in the PDF.
- "box_2d" uses normalized 0..1000 coordinates [ymin, xmin, ymax, xmax] tightly enclosing ONLY the diagram/figure and its labels (exclude surrounding question prose).
- If a question has no visible diagram on any page, omit it.`;

  const pdfBytes = await fs.readFile(pdfPath);
  const parts = [
    { text: prompt },
    { inlineData: { mimeType: 'application/pdf', data: pdfBytes.toString('base64') } },
  ];

  const models = [
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.6-flash',
    'gemini-3.7-flash',
    'gemini-pro-latest',
  ];
  let lastError = null;

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    for (let attempt = 0; attempt < 2; attempt++) {
      let res;
      try {
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts }],
            generationConfig: {
              temperature: 0.1,
              responseMimeType: 'application/json',
            },
          }),
          signal: AbortSignal.timeout(120_000),
        });
      } catch (err) {
        lastError = err;
        console.warn(`Gemini (${model}) failed/timed out: ${err.message}`);
        break;
      }

      if (!res.ok) {
        const errText = await res.text();
        lastError = new Error(`Gemini (${model}) ${res.status}: ${errText}`);
        if (res.status === 503 && attempt === 0) {
          console.warn(`Gemini (${model}) 503, retrying in 4s...`);
          await new Promise((r) => setTimeout(r, 4000));
          continue;
        }
        console.warn(lastError.message);
        break;
      }

      const payload = await res.json();
      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        lastError = new Error(`Empty Gemini response (${model})`);
        break;
      }

      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      const list = Array.isArray(parsed) ? parsed : (parsed.diagrams ?? []);
      console.log(`Gemini (${model}) returned ${list.length} diagram detection(s).`);
      return list;
    }
  }

  throw lastError ?? new Error('Gemini diagram detection failed.');
}

function cropCanvas(sourceCanvas, box2d, paddingRatio = 0.015) {
  const [rawYMin, rawXMin, rawYMax, rawXMax] = box2d;
  const pad = paddingRatio * 1000;

  const ymin = Math.max(0, rawYMin - pad);
  const xmin = Math.max(0, rawXMin - pad);
  const ymax = Math.min(1000, rawYMax + pad);
  const xmax = Math.min(1000, rawXMax + pad);

  const sx = Math.floor((xmin / 1000) * sourceCanvas.width);
  const sy = Math.floor((ymin / 1000) * sourceCanvas.height);
  const sw = Math.max(1, Math.ceil(((xmax - xmin) / 1000) * sourceCanvas.width));
  const sh = Math.max(1, Math.ceil(((ymax - ymin) / 1000) * sourceCanvas.height));

  const out = createCanvas(sw, sh);
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sw, sh);
  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

  return out.toBuffer('image/png');
}

async function processPaper({
  subjectSlug,
  year,
  pdfPath,
  seedPath,
  apiKey,
  shouldUpload,
  supabase,
}) {
  const seedRaw = await fs.readFile(seedPath, 'utf8');
  const seedData = JSON.parse(seedRaw);

  const diagramQuestions = (seedData.questions ?? []).filter(
    (q) => q.has_diagram && !q.diagram_path
  );
  if (diagramQuestions.length === 0) {
    console.log(`[${subjectSlug} ${year}] No pending diagram questions, skipping.`);
    return 0;
  }

  console.log(`[${subjectSlug} ${year}] Detecting ${diagramQuestions.length} diagrams from ${path.basename(pdfPath)}...`);
  const detections = await detectDiagramBoxes(apiKey, pdfPath, diagramQuestions);
  const neededPages = [...new Set(detections.map((d) => Number(d.page)).filter((n) => n > 0))];
  const pageMap = await renderSpecificPdfPages(pdfPath, neededPages);
  const outDir = path.resolve('diagrams', subjectSlug, String(year));
  await fs.mkdir(outDir, { recursive: true });

  let paperId = null;
  if (shouldUpload && supabase) {
    const { data: subject } = await supabase
      .from('subjects')
      .select('id')
      .eq('slug', subjectSlug)
      .single();
    if (subject) {
      const { data: paper } = await supabase
        .from('papers')
        .select('id')
        .eq('subject_id', subject.id)
        .eq('year', year)
        .maybeSingle();
      paperId = paper?.id ?? null;
    }
  }

  let savedCount = 0;
  for (const det of detections) {
    const pageNum = Number(det.page);
    const pageCanvas = pageMap.get(pageNum);
    let box = det.box_2d ?? det.bbox ?? det.bounding_box;
    if (Array.isArray(box) && Array.isArray(box[0])) {
      box = box[0];
    }
    if (!pageCanvas || !Array.isArray(box) || box.length !== 4) {
      console.warn(`[${subjectSlug} ${year}] Skipping invalid detection:`, JSON.stringify(det));
      continue;
    }

    const fileName = `${sanitizeFilename(det.question_number)}.png`;
    const storagePath = `${subjectSlug}/${year}/${fileName}`;
    const pngBuffer = cropCanvas(pageCanvas, box.map(Number));
    await fs.writeFile(path.join(outDir, fileName), pngBuffer);

    const qEntry = seedData.questions.find((q) => q.question_number === det.question_number);
    if (qEntry) {
      qEntry.diagram_path = storagePath;
    }

    if (shouldUpload && supabase) {
      const { error: upErr } = await supabase.storage
        .from('question-diagrams')
        .upload(storagePath, pngBuffer, { contentType: 'image/png', upsert: true });

      if (upErr) {
        console.error(`Storage upload failed for ${storagePath}: ${upErr.message}`);
      } else if (paperId) {
        const { error: dbErr } = await supabase
          .from('questions')
          .update({ diagram_path: storagePath })
          .eq('paper_id', paperId)
          .eq('question_number', det.question_number);
        if (dbErr) {
          console.error(`DB update failed for ${det.question_number}: ${dbErr.message}`);
        }
      }
    }

    savedCount += 1;
    console.log(`[${subjectSlug} ${year}] Extracted ${det.question_number} (page ${det.page}) -> ${storagePath}`);
  }

  await fs.writeFile(seedPath, `${JSON.stringify(seedData, null, 2)}\n`, 'utf8');
  return savedCount;
}

async function resolvePdfPath(subjectSlug, year) {
  const candidates = [
    path.resolve('pdfs', subjectSlug, `${year}.pdf`),
    path.resolve('pdfs', subjectSlug, `${year}-specimen.pdf`),
  ];
  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next
    }
  }
  return null;
}

async function main() {
  await loadEnvLocal();

  const args = process.argv.slice(2);
  const shouldUpload = args.includes('--upload');
  const runAll = args.includes('--all');
  const subjectIdx = args.indexOf('--subject');
  const onlySubject = subjectIdx !== -1 ? args[subjectIdx + 1] : null;
  const positional = args.filter(
    (a, i) => !a.startsWith('--') && (subjectIdx === -1 || i !== subjectIdx + 1)
  );

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Missing GEMINI_API_KEY (set env var or add to .env.local).');
    process.exit(1);
  }

  let supabase = null;
  if (shouldUpload) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for --upload.');
    }
    supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  }

  if (runAll) {
    const seedRoot = path.resolve('data', 'seed');
    const subjectDirs = await fs.readdir(seedRoot, { withFileTypes: true });
    let totalSaved = 0;

    for (const dir of subjectDirs) {
      if (!dir.isDirectory()) continue;
      const subjectSlug = dir.name;
      if (onlySubject && subjectSlug !== onlySubject) continue;
      const files = await fs.readdir(path.join(seedRoot, subjectSlug));

      for (const file of files) {
        if (!file.endsWith('.json')) continue;
        const yearMatch = file.match(/^(\d{4})\.json$/);
        if (!yearMatch) continue;
        const year = Number(yearMatch[1]);
        const pdfPath = await resolvePdfPath(subjectSlug, year);
        if (!pdfPath) {
          console.warn(`[${subjectSlug} ${year}] No matching PDF found, skipping.`);
          continue;
        }
        const seedPath = path.join(seedRoot, subjectSlug, file);
        try {
          totalSaved += await processPaper({
            subjectSlug,
            year,
            pdfPath,
            seedPath,
            apiKey,
            shouldUpload,
            supabase,
          });
        } catch (err) {
          console.error(`[${subjectSlug} ${year}] Failed: ${err.message}`);
        }
      }
    }

    console.log(`All done! Total diagrams extracted: ${totalSaved}.`);
    return;
  }

  const [subjectSlug, yearArg, pdfPath] = positional;
  if (!subjectSlug || !yearArg || !pdfPath) {
    console.error(
      'Usage: node scripts/extract-diagrams.mjs <subject-slug> <year> <pdf-path> [--upload]\n' +
        '   or: node scripts/extract-diagrams.mjs --all [--upload]'
    );
    process.exit(1);
  }

  const year = Number(yearArg);
  const seedPath = path.resolve('data', 'seed', subjectSlug, `${year}.json`);
  const saved = await processPaper({
    subjectSlug,
    year,
    pdfPath,
    seedPath,
    apiKey,
    shouldUpload,
    supabase,
  });
  console.log(`Done! Saved ${saved} diagram(s) and updated ${seedPath}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
