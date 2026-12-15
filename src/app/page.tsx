import { GlobalSearchBar } from '@/components/subjects/global-search-bar';
import { SubjectCard } from '@/components/subjects/subject-card';
import { Badge } from '@/components/ui/badge';
import { getSubjectsWithCounts } from '@/lib/queries/subjects';

export default async function HomePage() {
  const subjects = await getSubjectsWithCounts();
  const activeSubjects = subjects.filter((s) => s.is_active);
  const upcomingSubjects = subjects.filter((s) => !s.is_active);

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      {/* Compact Header + Global Search */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Class 10 ICSE
          </h1>
          <Badge variant="secondary" className="font-medium">
            2017–2026 Papers
          </Badge>
        </div>

        <GlobalSearchBar />
      </section>

      {/* Active Subject Grid */}
      <section className="mt-6 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Subjects
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {activeSubjects.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>

        {upcomingSubjects.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Coming Soon:
            </span>
            {upcomingSubjects.map((s) => (
              <Badge key={s.id} variant="outline" className="text-xs font-normal text-muted-foreground">
                {s.name}
              </Badge>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
