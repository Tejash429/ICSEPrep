import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { QuestionCard } from '@/components/questions/question-card';
import { GlobalSearchBar } from '@/components/subjects/global-search-bar';
import { Card, CardContent } from '@/components/ui/card';
import { searchQuestions } from '@/lib/queries/questions';

async function SearchResultsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = '' } = await searchParams;
  const query = q.trim();
  const results = query ? await searchQuestions(query) : [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Link>
      </div>

      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Search Past Board Questions
        </h1>
        <GlobalSearchBar />
      </div>

      <div className="mt-8 space-y-4">
        {!query ? (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Enter a concept such as <span className="font-medium text-foreground">Recurring Deposit</span>,{' '}
              <span className="font-medium text-foreground">Bubble Sort</span>, or{' '}
              <span className="font-medium text-foreground">Electrolysis</span>.
            </CardContent>
          </Card>
        ) : results.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center">
              <p className="text-base font-semibold text-foreground">
                No questions found for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a shorter keyword or browse by subject from the home page.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Found <span className="font-semibold text-foreground">{results.length}</span>{' '}
              {results.length === 1 ? 'question' : 'questions'} matching &ldquo;{query}&rdquo;
            </p>
            <div className="space-y-4">
              {results.map((q) => (
                <QuestionCard key={q.id} question={q} showSubjectBadge />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="h-10 w-64 animate-pulse rounded bg-secondary" />
          <div className="mt-6 h-64 animate-pulse rounded-lg bg-secondary/60" />
        </div>
      }
    >
      <SearchResultsContent searchParams={searchParams} />
    </Suspense>
  );
}
