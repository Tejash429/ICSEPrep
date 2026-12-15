'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Loader2, Search, Trash2, X } from 'lucide-react';
import { QuestionCard } from '@/components/questions/question-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { DEFAULT_SAMPLE_QUESTIONS, type QuestionWithContext } from '@/lib/data/default-questions';
import { useLocalProgress } from '@/lib/hooks/use-local-progress';
import {
  hasSupabaseEnv,
  mapJoinedQuestion,
  QUESTION_JOIN_SELECT,
  type RawJoinedQuestion,
} from '@/lib/queries/shared';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 15;

export function BookmarksClient() {
  const { progress, toggleQuestionBookmark, toggleQuestionCompleted, clearBookmarks } =
    useLocalProgress();
  const bookmarkedIds = progress.bookmarkedQuestionIds;

  const [fetchedQuestions, setFetchedQuestions] = useState<QuestionWithContext[]>([]);
  const [loading, setLoading] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadBookmarked() {
      if (bookmarkedIds.length === 0) {
        setFetchedQuestions([]);
        setLoading(false);
        return;
      }

      const fallbackMatches = DEFAULT_SAMPLE_QUESTIONS.filter((q) =>
        bookmarkedIds.includes(q.id)
      );

      if (!hasSupabaseEnv()) {
        setFetchedQuestions(fallbackMatches);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('questions')
          .select(QUESTION_JOIN_SELECT)
          .in('id', bookmarkedIds);

        if (cancelled) return;

        if (error || !data) {
          setFetchedQuestions(fallbackMatches);
        } else {
          const mapped = (data as unknown as RawJoinedQuestion[]).map(mapJoinedQuestion);
          const mappedIds = new Set(mapped.map((q) => q.id));
          const combined = [
            ...mapped,
            ...fallbackMatches.filter((q) => !mappedIds.has(q.id)),
          ];
          setFetchedQuestions(combined);
        }
      } catch {
        if (!cancelled) {
          setFetchedQuestions(fallbackMatches);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBookmarked();
    return () => {
      cancelled = true;
    };
  }, [bookmarkedIds]);

  const orderedQuestions = useMemo(() => {
    const byId = new Map(fetchedQuestions.map((q) => [q.id, q]));
    return [...bookmarkedIds]
      .reverse()
      .map((id) => byId.get(id))
      .filter((q): q is QuestionWithContext => Boolean(q));
  }, [bookmarkedIds, fetchedQuestions]);

  const subjectTabs = useMemo(() => {
    const counts = new Map<string, { slug: string; name: string; count: number }>();
    for (const q of orderedQuestions) {
      const existing = counts.get(q.subject_slug);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(q.subject_slug, {
          slug: q.subject_slug,
          name: q.subject_name,
          count: 1,
        });
      }
    }
    return [...counts.values()];
  }, [orderedQuestions]);

  const activeFilter =
    subjectFilter === 'all' || subjectTabs.some((t) => t.slug === subjectFilter)
      ? subjectFilter
      : 'all';

  const visibleQuestions = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return orderedQuestions.filter((q) => {
      if (activeFilter !== 'all' && q.subject_slug !== activeFilter) return false;
      if (hideCompleted && progress.completedQuestionIds.includes(q.id)) return false;
      if (term) {
        const hay = `${q.subject_name} ${q.unit_name ?? ''} ${q.paper_year} ${q.question_number} ${q.question_markdown}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [orderedQuestions, activeFilter, hideCompleted, progress.completedQuestionIds, searchQuery]);

  const renderedQuestions = useMemo(
    () => visibleQuestions.slice(0, visibleCount),
    [visibleQuestions, visibleCount]
  );
  const hasMore = visibleCount < visibleQuestions.length;

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => c + PAGE_SIZE);
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Bookmarked Questions
            </h1>
            <Badge variant="secondary" className="font-mono">
              {bookmarkedIds.length}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground sm:text-base">
            Saved questions stored locally in your browser for quick revision.
          </p>
        </div>

        {bookmarkedIds.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    clearBookmarks();
                    setConfirmClear(false);
                  }}
                  className="min-h-10"
                >
                  Confirm Clear ({bookmarkedIds.length})
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-10"
                >
                  Cancel
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmClear(true)}
                className="min-h-10 gap-1.5 text-muted-foreground hover:border-destructive/40 hover:text-destructive"
              >
                <Trash2 className="size-4" />
                Clear All
              </Button>
            )}
          </div>
        )}
      </div>

      {bookmarkedIds.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
              <Bookmark className="size-6" />
            </span>
            <p className="mt-4 text-base font-semibold text-foreground">No bookmarks yet</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Tap &ldquo;Save&rdquo; on any question in a subject&rsquo;s Chapter Question Bank to
              keep it here for quick revision.
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/" />}
              className="mt-5 min-h-11"
            >
              Browse Subjects
            </Button>
          </CardContent>
        </Card>
      ) : loading && orderedQuestions.length === 0 ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading saved questions...</span>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Search + Hide Done */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved questions..."
                aria-label="Search bookmarked questions"
                className="h-10 bg-card pr-8 pl-9 text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-muted-foreground select-none">
              <Checkbox
                checked={hideCompleted}
                onCheckedChange={(checked) => setHideCompleted(Boolean(checked))}
              />
              <span>Hide completed</span>
            </label>
          </div>

          {/* Subject Pills */}
          {subjectTabs.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubjectFilter('all')}
                className={cn(
                  'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors',
                  activeFilter === 'all'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                All ({orderedQuestions.length})
              </button>
              {subjectTabs.map((tab) => (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => setSubjectFilter(tab.slug)}
                  className={cn(
                    'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors',
                    activeFilter === tab.slug
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  {tab.name} ({tab.count})
                </button>
              ))}
            </div>
          )}

          {visibleQuestions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No saved questions match your current filter.
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-4">
                {renderedQuestions.map((q) => (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    showSubjectBadge
                    isBookmarked
                    isCompleted={progress.completedQuestionIds.includes(q.id)}
                    onToggleBookmark={toggleQuestionBookmark}
                    onToggleComplete={toggleQuestionCompleted}
                  />
                ))}
              </div>

              {hasMore && (
                <div ref={loadMoreRef} className="flex justify-center pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="min-h-11"
                  >
                    Load More ({visibleQuestions.length - visibleCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
