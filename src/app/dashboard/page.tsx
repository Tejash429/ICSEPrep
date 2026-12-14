import { DashboardClient } from '@/components/dashboard/dashboard-client';
import { Badge } from '@/components/ui/badge';
import { getAllQuestionsForPractice } from '@/lib/queries/practice';

export default async function DashboardPage() {
  const allQuestions = await getAllQuestionsForPractice();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 space-y-2">
        <Badge variant="secondary">Revision Tracker</Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Your Revision Progress
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Track completed board questions, revisit bookmarked problems, and spot weak chapters
          from your MCQ sprints.
        </p>
      </div>

      <DashboardClient allQuestions={allQuestions} />
    </div>
  );
}
