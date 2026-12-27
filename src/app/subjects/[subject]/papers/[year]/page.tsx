import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ExternalLink, FileText } from 'lucide-react';
import { PaperReader } from '@/components/papers/paper-reader';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPaperTypeLabel } from '@/lib/papers';
import { getPaperByYearSlug } from '@/lib/queries/subjects';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; year: string }>;
}): Promise<Metadata> {
  const { subject: slug, year } = await params;
  const data = await getPaperByYearSlug(slug, year);
  if (!data) return { title: 'Paper Not Found' };

  return {
    title: `ICSE ${data.subject.name} ${data.paper.title} PDF & Marking Scheme`,
    description: `Read and download the ICSE Class 10 ${data.subject.name} ${data.paper.title} PDF and official CISCE marking scheme with zero login walls.`,
  };
}

async function PaperViewerContent({
  params,
}: {
  params: Promise<{ subject: string; year: string }>;
}) {
  const { subject: subjectSlug, year } = await params;
  const data = await getPaperByYearSlug(subjectSlug, year);

  if (!data) {
    notFound();
  }

  const { subject, paper } = data;
  const isComputerApplications = subject.slug === 'computer-applications';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/subjects/${subject.slug}`}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to {subject.name} Archive
        </Link>

        {isComputerApplications && (
          <Button
            nativeButton={false}
            render={
              <a
                href="/pdfs/icse-class-10-computer-theory.pdf"
                target="_blank"
                rel="noopener noreferrer"
              />
            }
            variant="outline"
            size="sm"
            className="min-h-10 gap-1.5"
          >
            <FileText className="size-4 text-primary" />
            Theory Notes PDF
            <ExternalLink className="size-3.5 text-muted-foreground" />
          </Button>
        )}
      </div>

      <div className="mb-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="font-mono text-xs">{subject.short_code}</Badge>
          <Badge variant="secondary">{getPaperTypeLabel(paper.paper_type)}</Badge>
          <span className="font-mono text-sm text-muted-foreground">{paper.year}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {subject.name} — {paper.title}
        </h1>
      </div>

      {paper.syllabus_warning && (
        <Alert className="mb-6 border-amber-200 bg-amber-50/70 text-amber-950">
          <AlertTriangle className="size-4 text-amber-700" />
          <AlertTitle className="font-semibold">Syllabus Alert</AlertTitle>
          <AlertDescription className="text-sm leading-relaxed text-amber-900">
            {paper.syllabus_warning}
          </AlertDescription>
        </Alert>
      )}

      <PaperReader subjectName={subject.name} paper={paper} />
    </div>
  );
}

export default function PaperViewerPage({
  params,
}: {
  params: Promise<{ subject: string; year: string }>;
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
      <PaperViewerContent params={params} />
    </Suspense>
  );
}
