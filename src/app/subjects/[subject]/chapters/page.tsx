import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ChapterBankClient } from '@/components/questions/chapter-bank-client';
import { Badge } from '@/components/ui/badge';
import { getQuestionsForSubject } from '@/lib/queries/questions';
import { getSubjectHubData } from '@/lib/queries/subjects';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject: slug } = await params;
  const hub = await getSubjectHubData(slug);
  if (!hub) return { title: 'Chapter Question Bank' };

  return {
    title: `ICSE Class 10 ${hub.subject.name} Chapter-Wise Question Bank`,
    description: `Filter past CISCE ${hub.subject.name} board questions by chapter, marks weightage, and year with official marking schemes.`,
  };
}

async function ChapterBankContent({
  params,
  searchParams,
}: {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ unit?: string }>;
}) {
  const [{ subject: subjectSlug }, { unit }] = await Promise.all([params, searchParams]);
  const [hub, questions] = await Promise.all([
    getSubjectHubData(subjectSlug),
    getQuestionsForSubject(subjectSlug),
  ]);

  if (!hub) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Link
          href={`/subjects/${hub.subject.slug}`}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to {hub.subject.name} Hub
        </Link>
      </div>

      <div className="mb-8 space-y-2">
        <div className="flex items-center gap-2">
          <Badge className="font-mono text-xs">{hub.subject.short_code}</Badge>
          <span className="text-sm text-muted-foreground">Chapter-Wise Question Bank</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {hub.subject.name} — Board Questions by Chapter
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Filter past CISCE questions by chapter, marks weightage, section, and syllabus
          relevance. Expand any card for step-by-step marking schemes and examiner traps.
        </p>
      </div>

      <ChapterBankClient
        units={hub.units}
        questions={questions}
        initialUnitSlug={unit ?? 'all'}
      />
    </div>
  );
}

export default function ChapterBankPage({
  params,
  searchParams,
}: {
  params: Promise<{ subject: string }>;
  searchParams: Promise<{ unit?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="h-8 w-64 animate-pulse rounded bg-secondary" />
          <div className="mt-6 h-96 animate-pulse rounded-lg bg-secondary/60" />
        </div>
      }
    >
      <ChapterBankContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
