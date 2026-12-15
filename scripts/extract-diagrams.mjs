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
 *   node scripts/extract-diagrams.mjs --all [--upload]
 *
 * Example:
 *   node scripts/extract-diagrams.mjs physics 2025 ./pdfs/physics/2025.pdf --upload
 *   node scripts/extract-diagrams.mjs --all --upload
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

async function renderPdfPages(pdfPath, scale = 2.0) {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const bytes = new Uint8Array(await fs.readFile(pdfPath));
  const pdf = await pdfjsLib.getDocument({ data: bytes, useSystemFont: true }).promise;

  const pages = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });
    const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
    const context = canvas.getContext('2d');

    // Fill white background so transparent PDFs don't turn black
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: context, viewport }).promise;
    const pngBuffer = canvas.toBuffer('image/png');
    pages.push({
      pageNum,
      width: canvas.width,
      height: canvas.height,
      canvas,
      base64: pngBuffer.toString('base64'),
    });
  }
  return pages;
}

async function detectDiagramBoxes(apiKey, pages, diagramQuestions) {
  const questionList = diagramQuestions
    .map(
      (q) =>
        `- "${q.question_number}": ${q.question_markdown.replace(/\s+/g, ' ').slice(0, 180)}`
    )
    .join('\n');

  const prompt = `You are locating diagrams/figures in an ICSE Class 10 exam paper.
The pages below are numbered 1 to ${pages.length} in order.

Find the diagram/figure for each of these questions:
${questionList}

Rules:
- Return ONLY valid JSON matching:
  { "diagrams": [ { "question_number": string, "page": number, "box_2d": [ymin, xmin, ymax, xmax] } ] }
- "page" is the 1-based page number.
- "box_2d" uses normalized 0..1000 coordinates [ymin, xmin, ymax, xmax] tightly enclosing ONLY the diagram/figure and its labels (exclude surrounding question prose).
- If a question has no visible diagram on any page, omit it.`;

  const parts = [{ text: prompt }];
  for (const p of pages) {
    parts.push({ text: `--- Page ${p.pageNum} ---` });
    parts.push({ inlineData: { mimeType: 'image/png', data: p.base64 } });
  }

  const models = ['gemini-2.5-flash', 'gemini-2.5-pro'];
  let lastError = null;

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      lastError = new Error(`Gemini (${model}) ${res.status}: ${await res.text()}`);
      continue;
    }

    const payload = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      lastError = new Error(`Empty Gemini response (${model})`);
      continue;
    }

    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned).diagrams ?? [];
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

  const diagramQuestions = (seedData.questions ?? []).filter((q) => q.has_diagram);
  if (diagramQuestions.length === 0) {
    console.log(`[${subjectSlug} ${year}] No has_diagram: true questions, skipping.`);
    return 0;
  }

  console.log(`[${subjectSlug} ${year}] Rendering ${pdfPath}...`);
  const pages = await renderPdfPages(pdfPath);
  console.log(
    `[${subjectSlug} ${year}] Rendered ${pages.length} pages. Detecting ${diagramQuestions.length} diagrams...`
  );

  const detections = await detectDiagramBoxes(apiKey, pages, diagramQuestions);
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
    const pageObj = pages.find((p) => p.pageNum === det.page);
    if (!pageObj || !Array.isArray(det.box_2d) || det.box_2d.length !== 4) continue;

    const fileName = `${sanitizeFilename(det.question_number)}.png`;
    const storagePath = `${subjectSlug}/${year}/${fileName}`;
    const pngBuffer = cropCanvas(pageObj.canvas, det.box_2d);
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
  const positional = args.filter((a) => !a.startsWith('--'));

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
        totalSaved += await processPaper({
          subjectSlug,
          year,
          pdfPath,
          seedPath,
          apiKey,
          shouldUpload,
          supabase,
        });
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
