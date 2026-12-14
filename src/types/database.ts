export type PaperType = 'board' | 'specimen' | 'sem1_mcq' | 'sem2_subjective';
export type UnitType = 'chapter' | 'skill' | 'section';
export type QuestionSection = 'A' | 'B';
export type QuestionType = 'mcq' | 'short' | 'numerical' | 'program' | 'diagram' | 'essay';
export type McqLabel = 'A' | 'B' | 'C' | 'D';

export interface Subject {
  id: string;
  slug: string;
  name: string;
  short_code: string;
  description: string | null;
  syllabus_notes: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface Unit {
  id: string;
  subject_id: string;
  slug: string;
  name: string;
  unit_type: UnitType;
  order_index: number;
  weightage_min: number | null;
  weightage_max: number | null;
  is_removed_from_syllabus: boolean;
  syllabus_note: string | null;
  created_at: string;
}

export interface Paper {
  id: string;
  subject_id: string;
  year: number;
  paper_type: PaperType;
  title: string;
  question_pdf_path: string | null;
  marking_scheme_path: string | null;
  solved_pdf_path: string | null;
  has_marking_scheme: boolean;
  has_solutions: boolean;
  syllabus_warning: string | null;
  created_at: string;
}

export interface MarkingBreakdownStep {
  step: string;
  marks: number;
}

export interface Question {
  id: string;
  paper_id: string;
  unit_id: string | null;
  question_number: string;
  section: QuestionSection;
  question_type: QuestionType;
  marks: number;
  question_markdown: string;
  diagram_path: string | null;
  solution_markdown: string | null;
  marking_breakdown: MarkingBreakdownStep[];
  examiner_trap_note: string | null;
  is_out_of_syllabus: boolean;
  topic_tags: string[];
  created_at: string;
}

export interface McqOption {
  id: string;
  question_id: string;
  label: McqLabel;
  option_text: string;
  is_correct: boolean;
  explanation: string | null;
}

export interface SubjectWithCounts extends Subject {
  paper_count: number;
  question_count: number;
}
