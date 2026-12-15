/**
 * PDF-to-JSON Extraction Pipeline for ICSEPrep
 *
 * Usage:
 *   GEMINI_API_KEY=... node scripts/extract-paper.mjs <subject-slug> <year> <question-pdf-path> [marking-pdf-path]
 *
 * Example:
 *   GEMINI_API_KEY=... node scripts/extract-paper.mjs mathematics 2025 ./pdfs/math-2025.pdf ./pdfs/math-2025-ms.pdf
 *
 * Output:
 *   data/seed/<subject-slug>/<year>.json
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { UNITS_BY_SUBJECT } from './sync-all-units.mjs';

const [, , subjectSlug, year, questionPdfPath, markingPdfPath] = process.argv;
const apiKey = process.env.GEMINI_API_KEY;

if (!subjectSlug || !year || !questionPdfPath) {
  console.error(
    'Usage: GEMINI_API_KEY=... node scripts/extract-paper.mjs <subject-slug> <year> <question-pdf-path> [marking-pdf-path]'
  );
  process.exit(1);
}

if (!apiKey) {
  console.error('Missing GEMINI_API_KEY environment variable.');
  process.exit(1);
}

async function toInlinePdfPart(filePath) {
  const bytes = await fs.readFile(filePath);
  return {
    inlineData: {
      mimeType: 'application/pdf',
      data: bytes.toString('base64'),
    },
  };
}

const VALID_UNIT_SLUGS = Object.fromEntries(
  Object.entries(UNITS_BY_SUBJECT).map(([slug, units]) => [slug, units.map((u) => u.slug)])
);

const SYSTEM_PROMPT = `You are an expert CISCE Class 10 ICSE exam parser.
Extract every question from the provided Question Paper PDF (and optional Official Marking Scheme / Pupil Performance PDF) into a JSON array.
Rules:
- Format all math formulas in LaTeX ($...$ inline, $$...$$ block).
- Format all Java code in fenced \`\`\`java blocks.
- Set has_diagram: true whenever a question requires a figure, ray diagram, circuit, graph, or map.
- Include marking_breakdown as [{"step": "...", "marks": number}] and examiner_trap_note from the Pupil Performance / Marking Scheme if available.
- Return ONLY valid JSON matching:
{
  "subject_slug": string,
  "year": number,
  "questions": [
    {
      "question_number": string,
      "section": "A" | "B",
      "question_type": "mcq" | "short" | "numerical" | "program" | "diagram" | "essay",
      "unit_slug": string,
      "marks": number,
      "has_diagram": boolean,
      "is_out_of_syllabus": boolean,
      "topic_tags": string[],
      "question_markdown": string,
      "solution_markdown": string,
      "marking_breakdown": [{"step": string, "marks": number}],
      "examiner_trap_note": string | null,
      "mcq_options": [{"label": "A"|"B"|"C"|"D", "option_text": string, "is_correct": boolean, "explanation": string}]
    }
  ]
}`;

async function callGeminiWithRetry(models, body, maxRetries = 2) {
  let lastError = null;
  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      let response;
      try {
        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(150_000),
        });
      } catch (networkErr) {
        lastError = networkErr;
        if (attempt === maxRetries) {
          console.warn(`Model ${model} timed out / failed (${networkErr.message}); trying next fallback model...`);
          break;
        }
        const delayMs = 3000 * 2 ** attempt;
        console.warn(
          `${model} network/timeout (${networkErr.message}); retrying in ${delayMs / 1000}s (attempt ${attempt + 1}/${maxRetries})...`
        );
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }

      if (response.ok) {
        return response.json();
      }

      const errText = await response.text();
      lastError = new Error(`Gemini API error (${model} ${response.status}): ${errText}`);

      if (response.status === 404) {
        console.warn(`Model ${model} unavailable (404); trying next fallback model...`);
        break;
      }

      const isTransient = response.status === 429 || response.status === 503 || response.status === 500;
      if (!isTransient) {
        throw lastError;
      }

      if (attempt === maxRetries) {
        console.warn(`Model ${model} returned ${response.status} after retries; trying next fallback model...`);
        break;
      }

      const delayMs = 3000 * 2 ** attempt;
      console.warn(
        `${model} returned ${response.status}; retrying in ${delayMs / 1000}s (attempt ${attempt + 1}/${maxRetries})...`
      );
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastError ?? new Error('All Gemini fallback models failed.');
}

function safeJsonParse(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');

  try {
    return JSON.parse(cleaned);
  } catch {
    // Consume valid JSON escape pairs first so `\\underline` isn't misread at the second backslash
    const repaired = cleaned.replace(
      /\\(\\|["/bfnrt]|u[0-9a-fA-F]{4}|.)/g,
      (match, next) => {
        if (
          next === '\\' ||
          next === '"' ||
          next === '/' ||
          'bfnrt'.includes(next) ||
          /^u[0-9a-fA-F]{4}$/.test(next)
        ) {
          return match;
        }
        return `\\\\${next}`;
      }
    );
    return JSON.parse(repaired);
  }
}

async function main() {
  const allowedUnits = VALID_UNIT_SLUGS[subjectSlug];
  const unitHint = allowedUnits
    ? `\nValid unit_slug values (pick the closest exact match from this list): ${allowedUnits.join(', ')}.`
    : '';

  const parts = [
    {
      text: `${SYSTEM_PROMPT}${unitHint}\n\nTarget subject_slug: "${subjectSlug}", year: ${Number(year)}.`,
    },
    await toInlinePdfPart(questionPdfPath),
  ];

  if (markingPdfPath) {
    parts.push(await toInlinePdfPart(markingPdfPath));
  }

  const primaryModel = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite';
  const fallbackModels = [primaryModel, 'gemini-3-flash-preview', 'gemini-3.8-flash'].filter(
    (m, i, arr) => arr.indexOf(m) === i
  );
  let parsed = null;
  for (let parseAttempt = 0; parseAttempt < 2; parseAttempt++) {
    const modelsForAttempt =
      parseAttempt === 0
        ? fallbackModels
        : ['gemini-3-flash-preview', 'gemini-3.8-flash'];
    const payload = await callGeminiWithRetry(modelsForAttempt, {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 65536,
      },
    });
    const rawJson = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) {
      throw new Error('Empty response from Gemini API.');
    }

    try {
      parsed = safeJsonParse(rawJson);
      break;
    } catch (err) {
      if (parseAttempt === 1) throw err;
      console.warn('JSON parse failed; retrying Gemini extraction once...');
    }
  }

  // Normalize top-level fields and handle [{ questions: [...] }] or bare array responses
  const unwrapped = Array.isArray(parsed) && parsed[0]?.questions ? parsed[0] : parsed;
  const rawQuestions = Array.isArray(unwrapped) ? unwrapped : (unwrapped.questions ?? []);
  const seenNumbers = new Set();
  const dedupedQuestions = [];
  for (const q of rawQuestions) {
    const key = String(q.question_number ?? '').trim();
    if (!key || seenNumbers.has(key)) continue;
    seenNumbers.add(key);
    dedupedQuestions.push({ ...q, question_number: key });
  }

  if (dedupedQuestions.length === 0) {
    throw new Error(`No questions extracted for ${subjectSlug} ${year}.`);
  }

  const normalizedOutput = {
    subject_slug: subjectSlug,
    year: Number(year),
    questions: dedupedQuestions,
  };

  const outDir = path.join(process.cwd(), 'data', 'seed', subjectSlug);
  await fs.mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, `${year}.json`);
  await fs.writeFile(outPath, JSON.stringify(normalizedOutput, null, 2), 'utf8');

  console.log(
    `Extracted ${dedupedQuestions.length} questions to ${path.relative(process.cwd(), outPath)}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
