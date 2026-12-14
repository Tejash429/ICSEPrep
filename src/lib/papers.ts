import type { Paper } from '@/types/database';

export function getPaperRouteSlug(paper: Pick<Paper, 'year' | 'paper_type'>): string {
  switch (paper.paper_type) {
    case 'specimen':
      return `${paper.year}-specimen`;
    case 'sem1_mcq':
      return `${paper.year}-sem1`;
    case 'sem2_subjective':
      return `${paper.year}-sem2`;
    default:
      return String(paper.year);
  }
}

export function getPaperTypeLabel(paperType: Paper['paper_type']): string {
  switch (paperType) {
    case 'specimen':
      return 'Specimen';
    case 'sem1_mcq':
      return 'Sem 1 MCQ';
    case 'sem2_subjective':
      return 'Sem 2';
    default:
      return 'Board Paper';
  }
}
