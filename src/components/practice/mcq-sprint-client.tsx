'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Square, Timer, XCircle } from 'lucide-react';
import { RichContent } from '@/components/questions/rich-content';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useLocalProgress, type McqAttemptRecord } from '@/lib/hooks/use-local-progress';
import type { QuestionWithContext } from '@/lib/data/default-questions';
import type { SubjectWithCounts } from '@/types/database';
import { cn } from '@/lib/utils';

interface McqSprintClientProps {
  subjects: SubjectWithCounts[];
  mcqs: QuestionWithContext[];
}

export function McqSprintClient({ subjects, mcqs }: McqSprintClientProps) {
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, { label: string; isCorrect: boolean }>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [finished, setFinished] = useState(false);

  const { recordMcqAttempts } = useLocalProgress();

  const pool = useMemo(() => {
    const filtered =
      subjectFilter === 'all'
        ? mcqs
        : mcqs.filter((q) => q.subject_slug === subjectFilter);
    return filtered.slice(0, 15);
  }, [mcqs, subjectFilter]);

  useEffect(() => {
    if (!started || finished) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, finished]);

  function formatTime(total: number) {
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function startDrill() {
    setStarted(true);
    setFinished(false);
    setCurrentIdx(0);
    setSelectedLabel(null);
    setAnswers({});
    setElapsedSeconds(0);
  }

  const currentQuestion = pool[currentIdx];

  function handleSelectOption(label: string, isCorrect: boolean) {
    if (selectedLabel !== null || !currentQuestion) return;
    setSelectedLabel(label);
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: { label, isCorrect },
    }));
  }

  function handleNext() {
    if (currentIdx + 1 < pool.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedLabel(null);
    } else {
      const records: McqAttemptRecord[] = pool.map((q) => ({
        questionId: q.id,
        subjectSlug: q.subject_slug,
        unitName: q.unit_name ?? 'General',
        isCorrect: Boolean(answers[q.id]?.isCorrect),
        timestamp: new Date().toISOString(),
      }));
      recordMcqAttempts(records);
      setFinished(true);
    }
  }

  if (!started) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle className="text-xl">Configure Your Section A Sprint</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Select Subject</label>
            <Select value={subjectFilter} onValueChange={(v) => setSubjectFilter(v ?? 'all')}>
              <SelectTrigger className="min-h-11 w-full">
                <SelectValue>
                  {subjectFilter === 'all'
                    ? 'All Active Subjects (Mixed Sprint)'
                    : (subjects.find((s) => s.slug === subjectFilter)?.name ?? 'All Active Subjects')}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Active Subjects (Mixed Sprint)</SelectItem>
                {subjects
                  .filter((s) => s.is_active)
                  .map((s) => (
                    <SelectItem key={s.id} value={s.slug}>
                      {s.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg bg-secondary/60 p-4 text-sm text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">{pool.length}</span>{' '}
              {pool.length === 1 ? 'MCQ' : 'MCQs'} ready (up to 15 per drill).
            </p>
          </div>

          <Button
            type="button"
            onClick={startDrill}
            disabled={pool.length === 0}
            className="min-h-12 w-full gap-2 text-base font-medium"
          >
            Start Timed Sprint
            <ArrowRight className="size-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (finished) {
    const correctCount = Object.values(answers).filter((a) => a.isCorrect).length;
    const byChapter = pool.reduce<Record<string, { total: number; correct: number }>>(
      (acc, q) => {
        const key = `${q.subject_short_code}: ${q.unit_name ?? 'General'}`;
        if (!acc[key]) acc[key] = { total: 0, correct: 0 };
        acc[key].total += 1;
        if (answers[q.id]?.isCorrect) acc[key].correct += 1;
        return acc;
      },
      {}
    );

    return (
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Sprint Complete</CardTitle>
            <Badge variant="secondary" className="font-mono">
              {formatTime(elapsedSeconds)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg bg-accent p-5 text-center">
            <p className="text-3xl font-bold text-primary">
              {correctCount} / {pool.length}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Overall Accuracy ({Math.round((correctCount / Math.max(pool.length, 1)) * 100)}%)
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Chapter-Wise Breakdown
            </h3>
            {Object.entries(byChapter).map(([chapter, stats]) => (
              <div
                key={chapter}
                className="flex items-center justify-between rounded-lg border border-border px-4 py-3 text-sm"
              >
                <span className="font-medium text-foreground">{chapter}</span>
                <Badge variant="outline" className="font-mono">
                  {stats.correct}/{stats.total}
                </Badge>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button onClick={startDrill} className="min-h-11 flex-1 gap-2">
              <RotateCcw className="size-4" />
              Retry Sprint
            </Button>
            <Button
              variant="outline"
              onClick={() => setStarted(false)}
              className="min-h-11 flex-1"
            >
              Change Subject
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Progress & Timer */}
      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2">
          <Badge className="font-mono">{currentQuestion.subject_short_code}</Badge>
          <span className="text-sm font-semibold text-foreground">
            Question {currentIdx + 1} of {pool.length}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono text-sm font-semibold text-primary">
            <Timer className="size-4" />
            {formatTime(elapsedSeconds)}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFinished(true)}
            className="gap-1.5 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
          >
            <Square className="size-3.5 fill-current" />
            End
          </Button>
        </div>
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs">
              {currentQuestion.paper_year} • {currentQuestion.question_number}
            </Badge>
            {currentQuestion.unit_name && (
              <Badge variant="outline" className="text-xs">
                {currentQuestion.unit_name}
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <RichContent content={currentQuestion.question_markdown} />

          <div className="space-y-2.5">
            {currentQuestion.mcq_options.map((opt) => {
              const isPicked = selectedLabel === opt.label;
              const isRevealed = selectedLabel !== null;
              const showCorrect = isRevealed && opt.is_correct;
              const showWrong = isPicked && !opt.is_correct;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isRevealed}
                  onClick={() => handleSelectOption(opt.label, opt.is_correct)}
                  className={cn(
                    'flex min-h-12 w-full items-start justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
                    !isRevealed && 'border-border bg-card hover:border-primary hover:bg-accent/40',
                    showCorrect && 'border-emerald-500 bg-emerald-50 text-emerald-950',
                    showWrong && 'border-red-400 bg-red-50 text-red-950',
                    isRevealed && !showCorrect && !showWrong && 'border-border opacity-60'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-sm font-bold text-primary">
                      ({opt.label})
                    </span>
                    <RichContent
                      content={opt.option_text}
                      className="text-sm sm:text-base"
                    />
                  </div>
                  {showCorrect && <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />}
                  {showWrong && <XCircle className="mt-0.5 size-5 shrink-0 text-red-600" />}
                </button>
              );
            })}
          </div>

          {selectedLabel !== null && (
            <div className="space-y-3 pt-2">
              {currentQuestion.solution_markdown && (
                <Alert>
                  <AlertTitle className="font-semibold">Step-by-Step Explanation</AlertTitle>
                  <AlertDescription className="mt-2">
                    <RichContent
                      content={currentQuestion.solution_markdown}
                      className="text-sm sm:text-base"
                    />
                  </AlertDescription>
                </Alert>
              )}

              <Button onClick={handleNext} className="min-h-12 w-full gap-2 text-base">
                {currentIdx + 1 < pool.length ? 'Next Question' : 'View Accuracy Breakdown'}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
