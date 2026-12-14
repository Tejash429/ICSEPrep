/**
 * Resumable bulk extraction + Supabase seeding pipeline.
 * Loops through pdfs/<subject-slug>/<year>.pdf (skipping -marking/-solved PDFs),
 * runs extract-paper.mjs if data/seed/<subject>/<year>.json doesn't exist yet,
 * and upserts the questions into Supabase via seed-from-json.mjs.
 *
 * Usage:
 *   $env:GEMINI_API_KEY="..."
 *   $env:NEXT_PUBLIC_SUPABASE_URL="https://fvkqifgbwqizbaemyexe.supabase.co"
 *   $env:SUPABASE_SERVICE_ROLE_KEY="..."
 *
 *   # Run for one subject first (recommended):
 *   node scripts/bulk-extract-and-seed.mjs --subject mathematics
 *
 *   # Or run across all subjects in ./pdfs:
 *   node scripts/bulk-extract-and-seed.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const args = process.argv.slice(2);
const subjectFlagIdx = args.indexOf('--subject');
const onlySubject = subjectFlagIdx !== -1 ? args[subjectFlagIdx + 1] : null;
const rootDir = './pdfs';

if (!process.env.GEMINI_API_KEY) {
  console.error('Missing GEMINI_API_KEY environment variable.');
  process.exit(1);
}
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

function parsePaperFile(filename) {
  const base = filename.replace(/\.pdf$/i, '').toLowerCase();
  // Skip marking/solved PDFs as standalone extraction targets; only match main question papers
  const match = base.match(/^(\d{4})(?:-(specimen|sem1|sem2))?$/);
  if (!match) return null;

  const year = Number(match[1]);
  const typeToken = match[2];
  const paperType =
    typeToken === 'specimen'
      ? 'specimen'
      : typeToken === 'sem1'
        ? 'sem1_mcq'
        : typeToken === 'sem2'
          ? 'sem2_subjective'
          : 'board';

  return { year, paperType, base };
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  const subjectDirs = entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((name) => !onlySubject || name === onlySubject);

  if (subjectDirs.length === 0) {
    console.error(
      onlySubject
        ? `Subject folder not found: ${path.join(rootDir, onlySubject)}`
        : `No subject folders found in ${rootDir}`
    );
    process.exit(1);
  }

  console.log('[Sync] Syncing syllabus units for all 10 ICSE subjects...');
  const { stdout: syncOut, stderr: syncErr } = await execFileAsync(
    process.execPath,
    ['scripts/sync-all-units.mjs'],
    { env: process.env }
  );
  if (syncOut) process.stdout.write(syncOut);
  if (syncErr) process.stderr.write(syncErr);

  for (const subjectSlug of subjectDirs) {
    const dirPath = path.join(rootDir, subjectSlug);
    const files = (await fs.readdir(dirPath)).sort();

    for (const file of files) {
      if (!file.toLowerCase().endsWith('.pdf')) continue;
      const parsed = parsePaperFile(file);
      if (!parsed) continue;

      const pdfPath = path.join(dirPath, file);
      const markingPath = path.join(dirPath, `${parsed.base}-marking.pdf`);
      const hasMarking = await fileExists(markingPath);
      const jsonPath = path.join('data', 'seed', subjectSlug, `${parsed.year}.json`);

      if (!(await fileExists(jsonPath))) {
        console.log(`\n[Extract] ${subjectSlug} ${parsed.year} (${parsed.paperType})...`);
        const extractArgs = ['scripts/extract-paper.mjs', subjectSlug, String(parsed.year), pdfPath];
        if (hasMarking) extractArgs.push(markingPath);

        const { stdout, stderr } = await execFileAsync(process.execPath, extractArgs, {
          env: process.env,
        });
        if (stdout) process.stdout.write(stdout);
        if (stderr) process.stderr.write(stderr);
      } else {
        console.log(`\n[Skip Extract] ${jsonPath} already exists.`);
      }

      console.log(`[Seed] Upserting ${jsonPath} into Supabase...`);
      const { stdout: seedOut, stderr: seedErr } = await execFileAsync(
        process.execPath,
        ['scripts/seed-from-json.mjs', jsonPath, parsed.paperType],
        { env: process.env }
      );
      if (seedOut) process.stdout.write(seedOut);
      if (seedErr) process.stderr.write(seedErr);
    }
  }

  console.log('\nBulk extraction and seeding complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
