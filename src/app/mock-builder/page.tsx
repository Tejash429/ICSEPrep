import { MockBuilderClient } from '@/components/practice/mock-builder-client';
import { Badge } from '@/components/ui/badge';
import { getAllQuestionsForPractice } from '@/lib/queries/practice';
import { getSubjectHubData, getSubjectsWithCounts } from '@/lib/queries/subjects';
import type { Unit } from '@/types/database';

export default async function MockBuilderPage() {
  const [subjects, allQuestions] = await Promise.all([
    getSubjectsWithCounts(),
    getAllQuestionsForPractice(),
  ]);

  const activeSubjects = subjects.filter((s) => s.is_active);
  const hubs = await Promise.all(activeSubjects.map((s) => getSubjectHubData(s.slug)));

  const unitsBySubject: Record<string, Unit[]> = {};
  for (const hub of hubs) {
    if (hub) {
      unitsBySubject[hub.subject.slug] = hub.units;
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 space-y-2 print:hidden">
        <Badge variant="secondary">Exam Simulation • Print-Ready PDF</Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Custom Mock Test Builder
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Select a subject, check up to 5 chapters, and export a printable Question Paper with a
          separate Answer Key.
        </p>
      </div>

      <MockBuilderClient
        subjects={subjects}
        unitsBySubject={unitsBySubject}
        allQuestions={allQuestions}
      />
    </div>
  );
}
