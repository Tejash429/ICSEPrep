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

async function main() {
  const parts = [
    { text: `${SYSTEM_PROMPT}\n\nTarget subject_slug: "${subjectSlug}", year: ${Number(year)}.` },
    await toInlinePdfPart(questionPdfPath),
  ];

  if (markingPdfPath) {
    parts.push(await toInlinePdfPart(markingPdfPath));
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const payload = await response.json();
  const rawJson = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawJson) {
    throw new Error('Empty response from Gemini API.');
  }

  const parsed = JSON.parse(rawJson);
  const outDir = path.join(process.cwd(), 'data', 'seed', subjectSlug);
  await fs.mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, `${year}.json`);
  await fs.writeFile(outPath, JSON.stringify(parsed, null, 2), 'utf8');

  console.log(
    `Extracted ${parsed.questions?.length ?? 0} questions to ${path.relative(process.cwd(), outPath)}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
