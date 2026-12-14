import Link from 'next/link';
import { ClipboardCheck, FileSpreadsheet, Sparkles, Timer } from 'lucide-react';
import { GlobalSearchBar } from '@/components/subjects/global-search-bar';
import { SubjectCard } from '@/components/subjects/subject-card';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getSubjectsWithCounts } from '@/lib/queries/subjects';

const QUICK_LAUNCH_ITEMS = [
  {
    href: '/subjects/mathematics/papers/2026-specimen',
    title: '2026 Specimen Papers',
    description: 'Latest CISCE sample papers',
    icon: Sparkles,
  },
  {
    href: '/practice/mcq',
    title: 'Section A MCQ Sprint',
    description: '15-question timed drills',
    icon: Timer,
  },
  {
    href: '/mock-builder',
    title: 'Custom Mock Builder',
    description: 'Chapter-wise printable tests',
    icon: ClipboardCheck,
  },
  {
    href: '/cheat-sheets',
    title: 'Cheat Sheets',
    description: 'Formulas, Java & Chem tests',
    icon: FileSpreadsheet,
  },
];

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

      {/* Quick-Launch Strip */}
      <section className="mt-6" aria-label="Quick launch study modes">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {QUICK_LAUNCH_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="group block">
                <Card className="h-full py-0 transition-colors group-hover:ring-primary/40 group-hover:bg-accent/30">
                  <CardContent className="flex flex-col items-start gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary sm:size-10">
                      <Icon className="size-4 sm:size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs leading-snug font-semibold text-foreground sm:text-sm">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground sm:mt-0 sm:text-xs">
                        {item.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Active Subject Grid */}
      <section className="mt-9 space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Subjects
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
