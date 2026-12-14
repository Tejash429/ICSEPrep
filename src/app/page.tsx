import { GlobalSearchBar } from '@/components/subjects/global-search-bar';
import { SubjectCard } from '@/components/subjects/subject-card';
import { Badge } from '@/components/ui/badge';
import { getSubjectsWithCounts } from '@/lib/queries/subjects';

export default async function HomePage() {
  const subjects = await getSubjectsWithCounts();
  const activeSubjects = subjects.filter((s) => s.is_active);
  const upcomingSubjects = subjects.filter((s) => !s.is_active);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero + Global Search */}
      <section className="space-y-4">
        <div className="space-y-2.5">
          <Badge variant="secondary" className="font-medium">
            Class 10 ICSE • 2016–2026 Papers
          </Badge>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Active ICSE Revision, Zero Login Walls
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Clean CISCE PDFs, chapter-wise board questions, and official marking scheme insights.
          </p>
        </div>

        <GlobalSearchBar />
      </section>

      {/* Active Subject Grid */}
      <section className="mt-7 space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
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
