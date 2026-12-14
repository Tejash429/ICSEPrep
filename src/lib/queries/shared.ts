import type { QuestionWithContext } from '@/lib/data/default-questions';
import type { MarkingBreakdownStep, McqOption } from '@/types/database';

export function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export interface RawJoinedQuestion {
  id: string;
  paper_id: string;
  unit_id: string | null;
  question_number: string;
  section: 'A' | 'B';
  question_type: 'mcq' | 'short' | 'numerical' | 'program' | 'diagram' | 'essay';
  marks: number;
  question_markdown: string;
  diagram_path: string | null;
  solution_markdown: string | null;
  marking_breakdown: MarkingBreakdownStep[] | null;
  examiner_trap_note: string | null;
  is_out_of_syllabus: boolean;
  topic_tags: string[] | null;
  created_at: string;
  units: { slug: string; name: string } | null;
  papers: {
    year: number;
    paper_type: string;
    title: string;
    subjects: { slug: string; name: string; short_code: string } | null;
  } | null;
  mcq_options: McqOption[] | null;
}

export const QUESTION_JOIN_SELECT = `
  *,
  units(slug, name),
  papers!inner(
    year,
    paper_type,
    title,
    subjects!inner(slug, name, short_code)
  ),
  mcq_options(*)
`;

export function mapJoinedQuestion(row: RawJoinedQuestion): QuestionWithContext {
  return {
    id: row.id,
    paper_id: row.paper_id,
    unit_id: row.unit_id,
    question_number: row.question_number,
    section: row.section,
    question_type: row.question_type,
    marks: row.marks,
    question_markdown: row.question_markdown,
    diagram_path: row.diagram_path,
    solution_markdown: row.solution_markdown,
    marking_breakdown: Array.isArray(row.marking_breakdown) ? row.marking_breakdown : [],
    examiner_trap_note: row.examiner_trap_note,
    is_out_of_syllabus: row.is_out_of_syllabus,
    topic_tags: Array.isArray(row.topic_tags) ? row.topic_tags : [],
    created_at: row.created_at,
    unit_name: row.units?.name ?? null,
    unit_slug: row.units?.slug ?? null,
    paper_year: row.papers?.year ?? 2025,
    paper_type: row.papers?.paper_type ?? 'board',
    paper_title: row.papers?.title ?? '',
    subject_slug: row.papers?.subjects?.slug ?? '',
    subject_name: row.papers?.subjects?.name ?? '',
    subject_short_code: row.papers?.subjects?.short_code ?? '',
    mcq_options: Array.isArray(row.mcq_options) ? row.mcq_options : [],
  };
}
