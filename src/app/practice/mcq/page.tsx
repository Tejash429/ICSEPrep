import { McqSprintClient } from '@/components/practice/mcq-sprint-client';
import { getAllMcqQuestions } from '@/lib/queries/practice';
import { getSubjectsWithCounts } from '@/lib/queries/subjects';

export default async function McqSprintPage() {
  const [subjects, mcqs] = await Promise.all([
    getSubjectsWithCounts(),
    getAllMcqQuestions(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-6 space-y-1.5 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Section A MCQ Sprint
        </h1>
        <p className="mx-auto max-w-xl text-sm text-muted-foreground sm:text-base">
          15-question timed drills with instant explanations and chapter accuracy tracking.
        </p>
      </div>

      <McqSprintClient subjects={subjects} mcqs={mcqs} />
    </div>
  );
}
