/**
 * Upserts reviewed JSON from scripts/extract-paper.mjs into Supabase.
 *
 * Usage:
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-from-json.mjs data/seed/mathematics/2025.json
 */

import fs from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';

const [, , jsonPath, paperTypeArg = 'board'] = process.argv;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!jsonPath) {
  console.error('Usage: node scripts/seed-from-json.mjs <path-to-seed-json> [paper_type]');
  process.exit(1);
}

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const UNIT_SLUG_ALIASES = {
  'ratio-and-proportion': 'ratio-proportion',
  'heights-and-distances': 'heights-distances',
  'geometry-constructions': 'constructions',
  inequations: 'linear-inequations',
  polynomials: 'factorisation',
  'remainder-factor-theorem': 'factorisation',
  'co-ordinate-geometry': 'equation-of-line',
  'coordinate-geometry': 'equation-of-line',
  'section-and-midpoint-formula': 'section-midpoint-formula',
  'equation-of-a-straight-line': 'equation-of-line',
  'commercial-arithmetic': 'banking',
  'statistics-probability': 'statistics',
  'arithmetic-progression': 'ap-gp',
  'geometric-progression': 'ap-gp',
  'arithmetic-and-geometric-progressions': 'ap-gp',
  endocrinesystem: 'endocrine-system',
};

const VALID_TYPES = new Set(['mcq', 'short', 'numerical', 'program', 'diagram', 'essay']);

function normalizeSection(rawSection) {
  const s = String(rawSection ?? 'A').trim().toUpperCase();
  if (s === 'A' || s === 'I' || s === 'PART I' || s === '1') return 'A';
  return 'B';
}

function normalizeQuestionType(rawType) {
  const t = String(rawType ?? 'short').trim().toLowerCase();
  return VALID_TYPES.has(t) ? t : 'short';
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

async function main() {
  const raw = await fs.readFile(jsonPath, 'utf8');
  const payload = JSON.parse(raw);
  const { subject_slug, year, questions = [] } = payload;

  const { data: subject, error: subjErr } = await supabase
    .from('subjects')
    .select('id')
    .eq('slug', subject_slug)
    .single();

  if (subjErr || !subject) {
    throw new Error(`Subject not found: ${subject_slug}`);
  }

  const { data: paper, error: paperErr } = await supabase
    .from('papers')
    .select('id')
    .eq('subject_id', subject.id)
    .eq('year', year)
    .eq('paper_type', paperTypeArg)
    .single();

  if (paperErr || !paper) {
    throw new Error(`Paper not found: ${subject_slug} ${year} (${paperTypeArg})`);
  }

  const { data: units } = await supabase
    .from('units')
    .select('id, slug')
    .eq('subject_id', subject.id);

  const unitIdBySlug = new Map((units ?? []).map((u) => [u.slug, u.id]));

  const { data: existingQuestions } = await supabase
    .from('questions')
    .select('id, question_number, unit_id')
    .eq('paper_id', paper.id);

  const existingByNumber = new Map(
    (existingQuestions ?? []).map((row) => [row.question_number, row])
  );

  let inserted = 0;
  let skipped = 0;
  let repairedUnits = 0;
  const unmappedUnits = new Set();

  for (const q of questions) {
    const rawSlug = q.unit_slug ? String(q.unit_slug).trim().toLowerCase() : null;
    const normalizedSlug = rawSlug ? (UNIT_SLUG_ALIASES[rawSlug] ?? rawSlug) : null;
    const unitId = normalizedSlug ? (unitIdBySlug.get(normalizedSlug) ?? null) : null;

    if (normalizedSlug && !unitId) {
      unmappedUnits.add(normalizedSlug);
    }

    const existing = existingByNumber.get(q.question_number);
    if (existing) {
      const patch = {};
      if (unitId && existing.unit_id !== unitId) patch.unit_id = unitId;
      if (q.diagram_path) patch.diagram_path = q.diagram_path;
      if (Object.keys(patch).length > 0) {
        await supabase.from('questions').update(patch).eq('id', existing.id);
        if (patch.unit_id) repairedUnits += 1;
      }
      skipped += 1;
      continue;
    }

    const { data: insertedQ, error: qErr } = await supabase
      .from('questions')
      .insert({
        paper_id: paper.id,
        unit_id: unitId,
        question_number: q.question_number,
        section: normalizeSection(q.section),
        question_type: normalizeQuestionType(q.question_type),
        marks: Math.max(1, Math.round(Number(q.marks) || 1)),
        question_markdown: q.question_markdown,
        diagram_path: q.diagram_path ?? null,
        solution_markdown: q.solution_markdown ?? null,
        marking_breakdown: q.marking_breakdown ?? [],
        examiner_trap_note: q.examiner_trap_note ?? null,
        is_out_of_syllabus: Boolean(q.is_out_of_syllabus),
        topic_tags: q.topic_tags ?? [],
      })
      .select('id')
      .single();

    if (qErr) {
      console.warn(`Skipped ${q.question_number}: ${qErr.message}`);
      continue;
    }

    if (Array.isArray(q.mcq_options) && q.mcq_options.length > 0) {
      const options = q.mcq_options.map((opt) => ({
        question_id: insertedQ.id,
        label: opt.label,
        option_text: opt.option_text,
        is_correct: Boolean(opt.is_correct),
        explanation: opt.explanation ?? null,
      }));
      await supabase.from('mcq_options').insert(options);
    }

    existingByNumber.set(q.question_number, { id: insertedQ.id, question_number: q.question_number, unit_id: unitId });
    inserted += 1;
  }

  if (unmappedUnits.size > 0) {
    console.warn(`Unmapped unit_slug(s) in ${subject_slug} ${year}: ${[...unmappedUnits].join(', ')}`);
  }
  console.log(
    `Inserted ${inserted}, skipped ${skipped} existing (repaired ${repairedUnits} unit links, total ${questions.length}) for ${subject_slug} ${year}.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
