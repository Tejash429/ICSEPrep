/**
 * Bulk-uploads PDFs from a local folder to Supabase Storage (`papers-pdfs`)
 * and automatically links `question_pdf_path`, `marking_scheme_path`, or `solved_pdf_path`
 * on the matching `papers` rows.
 *
 * Expected folder layout:
 *   pdfs/<subject-slug>/<year>.pdf                 -> question_pdf_path (board)
 *   pdfs/<subject-slug>/<year>-marking.pdf         -> marking_scheme_path (board)
 *   pdfs/<subject-slug>/<year>-solved.pdf          -> solved_pdf_path (board)
 *   pdfs/<subject-slug>/<year>-specimen.pdf        -> question_pdf_path (specimen)
 *   pdfs/<subject-slug>/<year>-sem1.pdf            -> question_pdf_path (sem1_mcq)
 *   pdfs/<subject-slug>/<year>-sem2.pdf            -> question_pdf_path (sem2_subjective)
 *
 * Usage:
 *   $env:NEXT_PUBLIC_SUPABASE_URL="https://..."
 *   $env:SUPABASE_SERVICE_ROLE_KEY="..."
 *   node scripts/bulk-upload-pdfs.mjs ./pdfs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const [, , rootDir = './pdfs'] = process.argv;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

function parseFilename(filename) {
  const base = filename.replace(/\.pdf$/i, '').toLowerCase();
  const match = base.match(/^(\d{4})(?:-(specimen|sem1|sem2))?(?:-(marking|solved))?$/);
  if (!match) return null;

  const year = Number(match[1]);
  const typeToken = match[2];
  const roleToken = match[3];

  const paperType =
    typeToken === 'specimen'
      ? 'specimen'
      : typeToken === 'sem1'
        ? 'sem1_mcq'
        : typeToken === 'sem2'
          ? 'sem2_subjective'
          : 'board';

  const column =
    roleToken === 'marking'
      ? 'marking_scheme_path'
      : roleToken === 'solved'
        ? 'solved_pdf_path'
        : 'question_pdf_path';

  return { year, paperType, column };
}

async function main() {
  const subjectEntries = await fs.readdir(rootDir, { withFileTypes: true });
  const { data: subjects, error: subjErr } = await supabase
    .from('subjects')
    .select('id, slug');

  if (subjErr) {
    throw new Error(
      `Failed to query subjects from Supabase (check your SUPABASE_SERVICE_ROLE_KEY): ${subjErr.message}`
    );
  }

  if (!subjects || subjects.length === 0) {
    throw new Error('No subjects found in Supabase. Did you run supabase/seed.sql first?');
  }

  const subjectMap = new Map(subjects.map((s) => [s.slug, s.id]));

  let uploadedCount = 0;

  for (const entry of subjectEntries) {
    if (!entry.isDirectory()) continue;
    const subjectSlug = entry.name;
    const subjectId = subjectMap.get(subjectSlug);
    if (!subjectId) {
      console.warn(`Skipping unknown subject folder: ${subjectSlug}`);
      continue;
    }

    const subjectDir = path.join(rootDir, subjectSlug);
    const files = await fs.readdir(subjectDir);

    for (const file of files) {
      if (!file.toLowerCase().endsWith('.pdf')) continue;
      const parsed = parseFilename(file);
      if (!parsed) {
        console.warn(`Skipping unrecognized filename format: ${subjectSlug}/${file}`);
        continue;
      }

      const filePath = path.join(subjectDir, file);
      const storagePath = `${subjectSlug}/${file}`;
      const buffer = await fs.readFile(filePath);

      const { error: uploadErr } = await supabase.storage
        .from('papers-pdfs')
        .upload(storagePath, buffer, {
          contentType: 'application/pdf',
          upsert: true,
        });

      if (uploadErr) {
        console.error(`Failed upload ${storagePath}: ${uploadErr.message}`);
        continue;
      }

      const title =
        parsed.paperType === 'specimen'
          ? `${parsed.year} Official Specimen Paper`
          : parsed.paperType === 'sem1_mcq'
            ? `${parsed.year} Semester 1 (MCQ)`
            : parsed.paperType === 'sem2_subjective'
              ? `${parsed.year} Semester 2 (Subjective)`
              : `${parsed.year} ICSE Board Paper`;

      const upsertPayload = {
        subject_id: subjectId,
        year: parsed.year,
        paper_type: parsed.paperType,
        title,
        [parsed.column]: storagePath,
      };
      if (parsed.column === 'marking_scheme_path') upsertPayload.has_marking_scheme = true;
      if (parsed.column === 'solved_pdf_path') upsertPayload.has_solutions = true;

      const { error: dbErr } = await supabase
        .from('papers')
        .upsert(upsertPayload, { onConflict: 'subject_id,year,paper_type' });

      if (dbErr) {
        console.error(`Uploaded ${storagePath}, but DB link failed: ${dbErr.message}`);
        continue;
      }

      uploadedCount += 1;
      console.log(`Linked ${storagePath} -> ${subjectSlug} ${parsed.year} (${parsed.paperType})`);
    }
  }

  console.log(`Done! Uploaded and linked ${uploadedCount} PDFs.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
