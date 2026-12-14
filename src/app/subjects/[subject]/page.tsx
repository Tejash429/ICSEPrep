import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, FileText } from 'lucide-react';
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
    title: `ICSE Class 10 ${data.subject.name} Past Papers (2016–2026) & Chapter Weightage`,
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All Subjects
        </Link>
      </div>

      {/* Subject Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <Badge className="font-mono text-xs">{subject.short_code}</Badge>
            <span className="text-sm text-muted-foreground">{papers.length} papers archived</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            ICSE Class 10 {subject.name}
          </h1>
          {subject.description && (
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
              {subject.description}
            </p>
          )}
        </div>

        <Button
          nativeButton={false}
          render={<Link href={`/subjects/${subject.slug}/chapters`} />}
          className="min-h-11 gap-2 self-start sm:self-auto"
        >
          Chapter Question Bank
          <ArrowRight className="size-4" />
        </Button>
      </div>

      {/* Syllabus Alert Banner */}
      {subject.syllabus_notes && (
        <Alert className="mt-6 border-amber-200 bg-amber-50/70 text-amber-950">
          <AlertTriangle className="size-4 text-amber-700" />
          <AlertTitle className="font-semibold">CISCE Syllabus Note</AlertTitle>
          <AlertDescription className="text-sm leading-relaxed text-amber-900">
            {subject.syllabus_notes}
          </AlertDescription>
        </Alert>
      )}

      {/* Year Archive & Chapter Weightage Tabs */}
      <Tabs defaultValue="archive" className="mt-8">
        <TabsList className="grid h-auto w-full max-w-md grid-cols-2 p-1">
          <TabsTrigger value="archive" className="min-h-11">
            Year Archive ({papers.length})
          </TabsTrigger>
          <TabsTrigger value="chapters" className="min-h-11">
            Chapter Weightage ({units.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="archive" className="mt-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {papers.map((paper) => {
              const paperSlug = getPaperRouteSlug(paper);
              return (
                <Card key={paper.id} className="flex flex-col justify-between">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={paper.paper_type === 'specimen' ? 'default' : 'secondary'}>
                        {getPaperTypeLabel(paper.paper_type)}
                      </Badge>
                      <span className="font-mono text-sm font-semibold text-muted-foreground">
                        {paper.year}
                      </span>
                    </div>
                    <CardTitle className="mt-2 text-base font-semibold">{paper.title}</CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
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

                    <Button
                      nativeButton={false}
                      render={<Link href={`/subjects/${subject.slug}/papers/${paperSlug}`} />}
                      variant="secondary"
                      className="min-h-11 w-full justify-between"
                    >
                      <span>Read &amp; Download PDF</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="chapters" className="mt-6">
          {units.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Chapter weightage index will be populated in Milestone 2.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {units.map((unit) => (
                <Card key={unit.id}>
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-foreground">{unit.name}</h3>
                        {unit.is_removed_from_syllabus && (
                          <Badge variant="destructive" className="text-xs">
                            Removed from Syllabus
                          </Badge>
                        )}
                      </div>
                      {unit.weightage_min !== null && unit.weightage_max !== null && (
                        <p className="text-sm text-muted-foreground">
                          Historical weightage: ~{unit.weightage_min}–{unit.weightage_max} marks/year
                        </p>
                      )}
                    </div>

                    <Button
                      nativeButton={false}
                      render={<Link href={`/subjects/${subject.slug}/chapters?unit=${unit.slug}`} />}
                      variant="outline"
                      className="min-h-11 shrink-0 gap-2"
                    >
                      Practice Questions
                      <ArrowRight className="size-4" />
                    </Button>
                  </CardContent>
                </Card>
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
