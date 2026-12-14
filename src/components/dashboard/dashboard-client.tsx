'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowRight, Bookmark, CheckCircle2, Target } from 'lucide-react';
import { QuestionCard } from '@/components/questions/question-card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocalProgress } from '@/lib/hooks/use-local-progress';
import type { QuestionWithContext } from '@/lib/data/default-questions';

interface DashboardClientProps {
  allQuestions: QuestionWithContext[];
}

export function DashboardClient({ allQuestions }: DashboardClientProps) {
  const { progress, toggleQuestionBookmark, toggleQuestionCompleted } =
    useLocalProgress();

  const bookmarkedQuestions = useMemo(
    () => allQuestions.filter((q) => progress.bookmarkedQuestionIds.includes(q.id)),
    [allQuestions, progress.bookmarkedQuestionIds]
  );

  const chapterStats = useMemo(() => {
    const map: Record<string, { total: number; correct: number }> = {};
    for (const attempt of progress.mcqAttempts) {
      const key = `${attempt.subjectSlug.toUpperCase()} — ${attempt.unitName}`;
      if (!map[key]) map[key] = { total: 0, correct: 0 };
      map[key].total += 1;
      if (attempt.isCorrect) map[key].correct += 1;
    }
    return Object.entries(map).map(([label, stats]) => ({
      label,
      ...stats,
      accuracy: Math.round((stats.correct / Math.max(stats.total, 1)) * 100),
    }));
  }, [progress.mcqAttempts]);

  const totalMcqs = progress.mcqAttempts.length;
  const totalCorrect = progress.mcqAttempts.filter((a) => a.isCorrect).length;
  const overallAccuracy =
    totalMcqs > 0 ? Math.round((totalCorrect / totalMcqs) * 100) : null;

  return (
    <div className="space-y-8">
      <Alert>
        <AlertTitle className="font-semibold">Local-First Progress Active</AlertTitle>
        <AlertDescription className="text-sm text-muted-foreground">
          Your completed questions, bookmarks, and MCQ accuracy are saved automatically in your
          browser—no account required.
        </AlertDescription>
      </Alert>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed Questions
            </CardTitle>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{progress.completedQuestionIds.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Bookmarked Questions
            </CardTitle>
            <Bookmark className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{progress.bookmarkedQuestionIds.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              MCQ Sprint Accuracy
            </CardTitle>
            <Target className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {overallAccuracy !== null ? `${overallAccuracy}%` : '—'}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {totalMcqs} {totalMcqs === 1 ? 'attempt' : 'attempts'} logged
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chapter Accuracy / Weak Areas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Chapter Accuracy</h2>
          <Button
            nativeButton={false}
            render={<Link href="/practice/mcq" />}
            variant="outline"
            size="sm"
            className="min-h-11 gap-1.5"
          >
            Practice MCQs
            <ArrowRight className="size-4" />
          </Button>
        </div>

        {chapterStats.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Complete a Section A MCQ Sprint to see your strong and weak chapters here.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {chapterStats.map((item) => (
              <Card key={item.label}>
                <CardContent className="flex items-center justify-between p-4">
                  <span className="text-sm font-medium">{item.label}</span>
                  <Badge
                    variant={item.accuracy < 60 ? 'destructive' : 'secondary'}
                    className="font-mono"
                  >
                    {item.accuracy}% ({item.correct}/{item.total})
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarked Difficult Questions */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Saved Questions for Final Revision</h2>
        {bookmarkedQuestions.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Bookmark tricky questions from any Chapter Question Bank to keep them pinned here.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bookmarkedQuestions.map((q) => (
              <QuestionCard
                key={q.id}
                question={q}
                showSubjectBadge
                isCompleted={progress.completedQuestionIds.includes(q.id)}
                isBookmarked
                onToggleComplete={toggleQuestionCompleted}
                onToggleBookmark={toggleQuestionBookmark}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
