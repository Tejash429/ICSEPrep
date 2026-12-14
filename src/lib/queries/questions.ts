import { createPublicClient } from '@/lib/supabase/public';
import {
  DEFAULT_SAMPLE_QUESTIONS,
  type QuestionWithContext,
} from '@/lib/data/default-questions';
import {
  hasSupabaseEnv,
  mapJoinedQuestion,
  QUESTION_JOIN_SELECT,
  type RawJoinedQuestion,
} from '@/lib/queries/shared';

export async function getQuestionsForSubject(
  subjectSlug: string
): Promise<QuestionWithContext[]> {
  'use cache';
  const fallback = DEFAULT_SAMPLE_QUESTIONS.filter((q) => q.subject_slug === subjectSlug);

  if (!hasSupabaseEnv()) {
    return fallback;
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('questions')
      .select(QUESTION_JOIN_SELECT)
      .eq('papers.subjects.slug', subjectSlug)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return fallback;
    }

    return (data as unknown as RawJoinedQuestion[]).map(mapJoinedQuestion);
  } catch {
    return fallback;
  }
}

export async function searchQuestions(query: string): Promise<QuestionWithContext[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const lower = trimmed.toLowerCase();
  const fallback = DEFAULT_SAMPLE_QUESTIONS.filter(
    (q) =>
      q.question_markdown.toLowerCase().includes(lower) ||
      (q.unit_name?.toLowerCase().includes(lower) ?? false) ||
      q.topic_tags.some((t) => t.toLowerCase().includes(lower))
  );

  if (!hasSupabaseEnv()) {
    return fallback;
  }

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('questions')
      .select(QUESTION_JOIN_SELECT)
      .textSearch('search_tsv', trimmed, { type: 'websearch', config: 'english' })
      .limit(30);

    if (error || !data || data.length === 0) {
      return fallback;
    }

    return (data as unknown as RawJoinedQuestion[]).map(mapJoinedQuestion);
  } catch {
    return fallback;
  }
}
