import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPaperRouteSlug, getPaperTypeLabel } from '@/lib/papers';
import { getSubjectHubData } from '@/lib/queries/subjects';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject: slug } = await params;
  const data = await getSubjectHubData(slug);
  if (!data) return { title: 'Subject Not Found' };

  return {
    title: `ICSE Class 10 ${data.subject.name} Past Papers (2017–2026) & Chapter Weightage`,
    description: `Download free ICSE Class 10 ${data.subject.name} board & specimen PDFs, view chapter-wise marks weightage, and practice tagged questions.`,
  };
}

async function SubjectHubContent({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: subjectSlug } = await params;
  const data = await getSubjectHubData(subjectSlug);

  if (!data) {
    notFound();
  }

  const { subject, papers, units } = data;
  const isComputerApplications = subject.slug === 'computer-applications';
  const theoryPdfUrl = '/pdfs/icse-class-10-computer-theory.pdf';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-3">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All Subjects
        </Link>
      </div>

      {/* Subject Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="font-mono text-xs">{subject.short_code}</Badge>
            <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
              {papers.length} papers
            </Badge>
            {units.length > 0 && (
              <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                {units.length} chapters
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            ICSE Class 10 {subject.name}
          </h1>
          {subject.description && (
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {subject.description}
            </p>
          )}
        </div>

        <Button
          nativeButton={false}
          render={<Link href={`/subjects/${subject.slug}/chapters`} />}
          className="min-h-11 shrink-0 gap-2 self-start sm:self-auto"
        >
          <BookOpen className="size-4" />
          Chapter Question Bank
          <ArrowRight className="size-4" />
        </Button>
      </div>

      {/* Syllabus Alert Banner */}
      {subject.syllabus_notes && (
        <Alert className="mt-5 border-amber-200 bg-amber-50/70 text-amber-950">
          <AlertTriangle className="size-4 text-amber-700" />
          <AlertTitle className="font-semibold">CISCE Syllabus Note</AlertTitle>
          <AlertDescription className="text-sm leading-relaxed text-amber-900">
            {subject.syllabus_notes}
          </AlertDescription>
        </Alert>
      )}

      {/* Featured Theory Notes PDF Banner for Computer Applications */}
      {isComputerApplications && (
        <Card className="mt-5 border-primary/25 bg-primary/5 py-0">
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="size-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold text-foreground sm:text-base">
                    Complete Theory &amp; Revision Handbook (PDF)
                  </h2>
                  <Badge variant="secondary" className="text-xs font-medium">
                    14 Pages · Exam Ready
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  All ICSE Class 10 Java definitions, OOP concepts, Math/Character/String method tables,
                  16 &ldquo;Differentiate Between&rdquo; pairs, ASCII codes &amp; VDT format.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <Button
                nativeButton={false}
                render={
                  <a href={theoryPdfUrl} target="_blank" rel="noopener noreferrer" />
                }
                size="sm"
                className="min-h-10 gap-1.5"
              >
                <ExternalLink className="size-4" />
                Open Theory PDF
              </Button>
              <Button
                nativeButton={false}
                render={
                  <a href={theoryPdfUrl} download="ICSE-Class-10-Computer-Theory.pdf" />
                }
                variant="outline"
                size="sm"
                className="min-h-10 gap-1.5"
              >
                <Download className="size-4" />
                Download
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Year Archive & Chapter Weightage Tabs */}
      <Tabs defaultValue="archive" className="mt-6">
        <TabsList className="grid h-auto w-full grid-cols-2 p-1 sm:max-w-md">
          <TabsTrigger value="archive" className="min-h-10">
            Year Archive ({papers.length})
          </TabsTrigger>
          <TabsTrigger value="chapters" className="min-h-10">
            Chapter Weightage ({units.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="archive" className="mt-5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {papers.map((paper) => {
              const paperSlug = getPaperRouteSlug(paper);
              const hasBadges = paper.has_marking_scheme || paper.has_solutions;
              return (
                <Link
                  key={paper.id}
                  href={`/subjects/${subject.slug}/papers/${paperSlug}`}
                  className="group block h-full"
                >
                  <Card className="flex h-full flex-col justify-between transition-colors group-hover:ring-primary/40">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={paper.paper_type === 'specimen' ? 'default' : 'secondary'}>
                          {getPaperTypeLabel(paper.paper_type)}
                        </Badge>
                        <span className="font-mono text-sm font-semibold text-muted-foreground">
                          {paper.year}
                        </span>
                      </div>
                      <CardTitle className="mt-2 text-base font-semibold leading-snug">
                        {paper.title}
                      </CardTitle>
                    </CardHeader>

                    {hasBadges && (
                      <CardContent className="pt-0 pb-3">
                        <div className="flex flex-wrap gap-1.5">
                          {paper.has_marking_scheme && (
                            <Badge variant="outline" className="gap-1 text-xs font-normal">
                              <CheckCircle2 className="size-3 text-emerald-600" />
                              Marking Scheme
                            </Badge>
                          )}
                          {paper.has_solutions && (
                            <Badge variant="outline" className="gap-1 text-xs font-normal">
                              <FileText className="size-3 text-primary" />
                              Solutions
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    )}

                    <div
                      data-slot="card-footer"
                      className="flex items-center justify-between rounded-b-xl border-t bg-muted/50 px-(--card-spacing) py-2.5 text-sm font-medium text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                      <span>Open Paper &amp; PDF</span>
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="chapters" className="mt-5">
          {units.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Chapter weightage index will be populated soon.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {units.map((unit) => (
                <Link
                  key={unit.id}
                  href={`/subjects/${subject.slug}/chapters?unit=${unit.slug}`}
                  className="group block"
                >
                  <Card className="py-0 transition-colors group-hover:ring-primary/40 group-hover:bg-accent/20">
                    <CardContent className="flex items-center justify-between gap-4 p-4">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-foreground sm:text-base">
                            {unit.name}
                          </h3>
                          {unit.is_removed_from_syllabus && (
                            <Badge variant="destructive" className="text-xs">
                              Removed from Syllabus
                            </Badge>
                          )}
                        </div>
                        {unit.weightage_min !== null && unit.weightage_max !== null && (
                          <p className="text-xs text-muted-foreground sm:text-sm">
                            ~{unit.weightage_min}–{unit.weightage_max} marks/year
                          </p>
                        )}
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary">
                        <span className="hidden sm:inline">Practice</span>
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function SubjectHubPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="h-8 w-48 animate-pulse rounded bg-secondary" />
          <div className="mt-6 h-64 animate-pulse rounded-lg bg-secondary/60" />
        </div>
      }
    >
      <SubjectHubContent params={params} />
    </Suspense>
  );
}
