'use client';

import { AlertTriangle, Bookmark, CheckCircle2 } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { RichContent } from '@/components/questions/rich-content';
import { getPublicAssetUrl } from '@/lib/storage';
import type { QuestionWithContext } from '@/lib/data/default-questions';
import { cn } from '@/lib/utils';

interface QuestionCardProps {
  question: QuestionWithContext;
  isCompleted?: boolean;
  isBookmarked?: boolean;
  onToggleComplete?: (id: string) => void;
  onToggleBookmark?: (id: string) => void;
  showSubjectBadge?: boolean;
}

export function QuestionCard({
  question,
  isCompleted = false,
  isBookmarked = false,
  onToggleComplete,
  onToggleBookmark,
  showSubjectBadge = false,
}: QuestionCardProps) {
  const diagramUrl = getPublicAssetUrl('question-diagrams', question.diagram_path);

  return (
    <Card className={cn(isCompleted && 'border-emerald-200 bg-emerald-50/20')}>
      <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {showSubjectBadge && question.subject_name && (
            <Badge className="font-mono text-xs">{question.subject_short_code}</Badge>
          )}
          <Badge variant="secondary" className="font-mono text-xs">
            {question.paper_year} • {question.question_number}
          </Badge>
          <Badge variant="outline" className="text-xs">
            Section {question.section}
          </Badge>
          <Badge variant="outline" className="font-mono text-xs">
            {question.marks} {question.marks === 1 ? 'Mark' : 'Marks'}
          </Badge>
          {question.unit_name && (
            <Badge variant="secondary" className="text-xs font-normal">
              {question.unit_name}
            </Badge>
          )}
          {question.is_out_of_syllabus && (
            <Badge variant="destructive" className="text-xs">
              Out of Syllabus
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {onToggleBookmark && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onToggleBookmark(question.id)}
              className={cn(
                'min-h-11 gap-1.5 transition-colors',
                isBookmarked &&
                  'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 hover:text-amber-900'
              )}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
            >
              <Bookmark className={cn('size-4', isBookmarked && 'fill-current')} />
              <span className="sr-only sm:not-sr-only">
                {isBookmarked ? 'Saved' : 'Save'}
              </span>
            </Button>
          )}
          {onToggleComplete && (
            <Button
              type="button"
              variant={isCompleted ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => onToggleComplete(question.id)}
              className="min-h-11 gap-1.5"
              aria-label={isCompleted ? 'Mark incomplete' : 'Mark completed'}
            >
              <CheckCircle2
                className={cn('size-4', isCompleted && 'text-emerald-600')}
              />
              <span>{isCompleted ? 'Done' : 'Mark Done'}</span>
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <RichContent content={question.question_markdown} />

        {diagramUrl && (
          <div className="overflow-hidden rounded-lg border border-border bg-card p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={diagramUrl}
              alt={`Diagram for ${question.question_number}`}
              loading="lazy"
              decoding="async"
              className="mx-auto max-h-72 w-auto object-contain"
            />
          </div>
        )}

        {question.mcq_options.length > 0 && (
          <div className="grid max-w-2xl grid-cols-1 gap-1.5 border-l-2 border-border pl-3.5 sm:grid-cols-2">
            {question.mcq_options.map((opt) => (
              <div key={opt.id} className="flex items-start gap-2 py-1 text-sm text-muted-foreground">
                <span className="font-mono font-semibold text-foreground">({opt.label})</span>
                <RichContent content={opt.option_text} className="text-sm sm:text-sm" />
              </div>
            ))}
          </div>
        )}

        {(question.solution_markdown ||
          question.marking_breakdown.length > 0 ||
          question.examiner_trap_note) && (
          <Accordion className="rounded-lg border border-border px-4">
            <AccordionItem value="solution" className="border-b-0">
              <AccordionTrigger className="min-h-11 py-3 text-sm font-semibold hover:no-underline">
                View Marking Scheme, Examiner Trap &amp; Solution
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pb-4 pt-1">
                {question.examiner_trap_note && (
                  <Alert className="border-amber-200 bg-amber-50/70 text-amber-950">
                    <AlertTriangle className="size-4 text-amber-700" />
                    <AlertTitle className="text-sm font-semibold">
                      CISCE Examiner Trap
                    </AlertTitle>
                    <AlertDescription className="text-sm leading-relaxed text-amber-900">
                      {question.examiner_trap_note}
                    </AlertDescription>
                  </Alert>
                )}

                {question.marking_breakdown.length > 0 && (
                  <div className="space-y-2 rounded-lg bg-secondary/50 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Step-by-Step Marks Allocation
                    </p>
                    <ul className="space-y-1.5 text-sm">
                      {question.marking_breakdown.map((item, idx) => (
                        <li key={idx} className="flex items-center justify-between gap-4">
                          <span>{item.step}</span>
                          <Badge variant="outline" className="shrink-0 font-mono text-xs">
                            {item.marks}M
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {question.solution_markdown && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Worked Solution
                    </p>
                    <RichContent content={question.solution_markdown} />
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </CardContent>
    </Card>
  );
}
