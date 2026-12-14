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

export async function getAllMcqQuestions(): Promise<QuestionWithContext[]> {
  'use cache';
  const fallback = DEFAULT_SAMPLE_QUESTIONS.filter(
    (q) => q.question_type === 'mcq' && q.mcq_options.length > 0
  );

  if (!hasSupabaseEnv()) return fallback;

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('questions')
      .select(QUESTION_JOIN_SELECT)
      .eq('question_type', 'mcq')
      .eq('is_out_of_syllabus', false)
      .limit(200);

    if (error || !data || data.length === 0) return fallback;
    return (data as unknown as RawJoinedQuestion[])
      .map(mapJoinedQuestion)
      .filter((q) => q.mcq_options.length > 0);
  } catch {
    return fallback;
  }
}

export async function getAllQuestionsForPractice(): Promise<QuestionWithContext[]> {
  'use cache';
  if (!hasSupabaseEnv()) return DEFAULT_SAMPLE_QUESTIONS;

  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from('questions')
      .select(QUESTION_JOIN_SELECT)
      .eq('is_out_of_syllabus', false)
      .limit(300);

    if (error || !data || data.length === 0) return DEFAULT_SAMPLE_QUESTIONS;
    return (data as unknown as RawJoinedQuestion[]).map(mapJoinedQuestion);
  } catch {
    return DEFAULT_SAMPLE_QUESTIONS;
  }
}
