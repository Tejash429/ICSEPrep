import { createPublicClient } from '@/lib/supabase/public';
import { hasSupabaseEnv } from '@/lib/queries/shared';
import {
  buildDefaultPapersForSubject,
  DEFAULT_SUBJECTS,
  DEFAULT_UNITS_BY_SLUG,
} from '@/lib/data/default-catalog';
import type { Paper, SubjectWithCounts, Unit } from '@/types/database';

export async function getSubjectsWithCounts(): Promise<SubjectWithCounts[]> {
  'use cache';
  if (!hasSupabaseEnv()) {
    return DEFAULT_SUBJECTS;
  }

  try {
    const supabase = createPublicClient();
    const { data: subjects, error } = await supabase
      .from('subjects')
      .select('*, papers(year)')
      .order('display_order', { ascending: true });

    if (error || !subjects || subjects.length === 0) {
      return DEFAULT_SUBJECTS;
    }

    return subjects.map((row) => {
      const paperList = Array.isArray(row.papers) ? row.papers : [];
      const activePaperCount = paperList.filter(
        (p: { year?: number }) => typeof p?.year === 'number' && p.year >= 2017
      ).length;
      return {
        ...row,
        paper_count: activePaperCount,
        question_count: 0,
      };
    });
  } catch {
    return DEFAULT_SUBJECTS;
  }
}

export async function getSubjectHubData(slug: string): Promise<{
  subject: SubjectWithCounts;
  papers: Paper[];
  units: Unit[];
} | null> {
  'use cache';
  const fallbackSubject = DEFAULT_SUBJECTS.find((s) => s.slug === slug);

  if (!hasSupabaseEnv()) {
    if (!fallbackSubject) return null;
    const rawUnits = DEFAULT_UNITS_BY_SLUG[slug] ?? [];
    const units: Unit[] = rawUnits.map((u, idx) => ({
      ...u,
      id: `${fallbackSubject.id}-unit-${idx}`,
      subject_id: fallbackSubject.id,
      created_at: fallbackSubject.created_at,
    }));
    return {
      subject: fallbackSubject,
      papers: buildDefaultPapersForSubject(fallbackSubject),
      units,
    };
  }

  try {
    const supabase = createPublicClient();
    const { data: subject, error } = await supabase
      .from('subjects')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !subject) {
      if (!fallbackSubject) return null;
      const rawUnits = DEFAULT_UNITS_BY_SLUG[slug] ?? [];
      return {
        subject: fallbackSubject,
        papers: buildDefaultPapersForSubject(fallbackSubject),
        units: rawUnits.map((u, idx) => ({
          ...u,
          id: `${fallbackSubject.id}-unit-${idx}`,
          subject_id: fallbackSubject.id,
          created_at: fallbackSubject.created_at,
        })),
      };
    }

    const [{ data: papers }, { data: units }] = await Promise.all([
      supabase
        .from('papers')
        .select('*')
        .eq('subject_id', subject.id)
        .gte('year', 2017)
        .order('year', { ascending: false }),
      supabase
        .from('units')
        .select('*')
        .eq('subject_id', subject.id)
        .order('order_index', { ascending: true }),
    ]);

    return {
      subject: {
        ...subject,
        paper_count: papers?.length ?? 0,
        question_count: 0,
      },
      papers: papers ?? [],
      units: units ?? [],
    };
  } catch {
    return null;
  }
}

export async function getPaperByYearSlug(
  subjectSlug: string,
  yearParam: string
): Promise<{
  subject: SubjectWithCounts;
  paper: Paper;
} | null> {
  const hub = await getSubjectHubData(subjectSlug);
  if (!hub) return null;

  // Support URLs like /papers/2025, /papers/2026-specimen, /papers/2022-sem1, /papers/2022-sem2
  const normalized = yearParam.toLowerCase();
  const matched = hub.papers.find((p) => {
    if (p.paper_type === 'specimen' && normalized === `${p.year}-specimen`) return true;
    if (p.paper_type === 'sem1_mcq' && normalized === `${p.year}-sem1`) return true;
    if (p.paper_type === 'sem2_subjective' && normalized === `${p.year}-sem2`) return true;
    return p.paper_type === 'board' && String(p.year) === normalized;
  });

  if (!matched) return null;

  return {
    subject: hub.subject,
    paper: matched,
  };
}
