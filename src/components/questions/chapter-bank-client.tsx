'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, RotateCcw } from 'lucide-react';
import { QuestionCard } from '@/components/questions/question-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useLocalProgress } from '@/lib/hooks/use-local-progress';
import type { QuestionWithContext } from '@/lib/data/default-questions';
import type { Unit } from '@/types/database';

interface ChapterBankClientProps {
  units: Unit[];
  questions: QuestionWithContext[];
  initialUnitSlug?: string;
}

const PAGE_SIZE = 15;

export function ChapterBankClient({
  units,
  questions,
  initialUnitSlug = 'all',
}: ChapterBankClientProps) {
  const [unitFilter, setUnitFilter] = useState<string>(initialUnitSlug);
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [marksFilter, setMarksFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [hideOutOfSyllabus, setHideOutOfSyllabus] = useState<boolean>(true);
  const [hideCompleted, setHideCompleted] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);

  const { progress, toggleQuestionBookmark, toggleQuestionCompleted } =
    useLocalProgress();

  const filtered = useMemo(() => {
    return questions.filter((q) => {
      if (unitFilter !== 'all' && q.unit_slug !== unitFilter) return false;
      if (sectionFilter !== 'all' && q.section !== sectionFilter) return false;
      if (marksFilter !== 'all' && String(q.marks) !== marksFilter) return false;
      if (yearFilter === 'recent' && q.paper_year < 2021) return false;
      if (yearFilter === 'older' && q.paper_year >= 2021) return false;
      if (hideOutOfSyllabus && q.is_out_of_syllabus) return false;
      if (hideCompleted && progress.completedQuestionIds.includes(q.id)) return false;
      return true;
    });
  }, [
    questions,
    unitFilter,
    sectionFilter,
    marksFilter,
    yearFilter,
    hideOutOfSyllabus,
    hideCompleted,
    progress.completedQuestionIds,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const paginatedQuestions = useMemo(
    () => filtered.slice(startIdx, startIdx + PAGE_SIZE),
    [filtered, startIdx]
  );

  function goToPage(nextPage: number) {
    setPage(Math.max(1, Math.min(totalPages, nextPage)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetFilters() {
    setUnitFilter('all');
    setSectionFilter('all');
    setMarksFilter('all');
    setYearFilter('all');
    setHideOutOfSyllabus(true);
    setHideCompleted(false);
    setPage(1);
  }

  const filterControls = (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Chapter / Unit
        </label>
        <Select
          value={unitFilter}
          onValueChange={(v) => {
            setUnitFilter(v ?? 'all');
            setPage(1);
          }}
        >
          <SelectTrigger className="min-h-11 w-full bg-card">
            <SelectValue>
              {unitFilter === 'all'
                ? 'All Chapters'
                : (units.find((u) => u.slug === unitFilter)?.name ?? 'All Chapters')}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Chapters</SelectItem>
            {units.map((u) => (
              <SelectItem key={u.id} value={u.slug}>
                {u.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Section
          </label>
          <Select
            value={sectionFilter}
            onValueChange={(v) => {
              setSectionFilter(v ?? 'all');
              setPage(1);
            }}
          >
            <SelectTrigger className="min-h-11 w-full bg-card">
              <SelectValue>
                {sectionFilter === 'all'
                  ? 'All Sections'
                  : sectionFilter === 'A'
                    ? 'Section A (Compulsory)'
                    : 'Section B (Long / Choice)'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sections</SelectItem>
              <SelectItem value="A">Section A (Compulsory)</SelectItem>
              <SelectItem value="B">Section B (Long / Choice)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Marks Weightage
          </label>
          <Select value={marksFilter} onValueChange={(v) => setMarksFilter(v ?? 'all')}>
            <SelectTrigger className="min-h-11 w-full bg-card">
              <SelectValue>
                {marksFilter === 'all'
                  ? 'Any Marks'
                  : `${marksFilter} ${marksFilter === '1' ? 'Mark' : 'Marks'}`}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Marks</SelectItem>
              <SelectItem value="1">1 Mark (MCQ / VSA)</SelectItem>
              <SelectItem value="2">2 Marks</SelectItem>
              <SelectItem value="3">3 Marks</SelectItem>
              <SelectItem value="4">4 Marks</SelectItem>
              <SelectItem value="15">15 Marks (Java Program)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Year Range
          </label>
          <Select value={yearFilter} onValueChange={(v) => setYearFilter(v ?? 'all')}>
            <SelectTrigger className="min-h-11 w-full bg-card">
              <SelectValue>
                {yearFilter === 'all'
                  ? '2017–2026 (All)'
                  : yearFilter === 'recent'
                    ? '2021–2026 (Recent)'
                    : '2017–2020 (Archive)'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">2017–2026 (All)</SelectItem>
              <SelectItem value="recent">2021–2026 (NEP / Recent)</SelectItem>
              <SelectItem value="older">2017–2020 (Archive)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2.5 pt-1">
        <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox
            checked={hideOutOfSyllabus}
            onCheckedChange={(checked) => setHideOutOfSyllabus(checked === true)}
          />
          <span>Hide out-of-syllabus questions</span>
        </label>

        <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
          <Checkbox
            checked={hideCompleted}
            onCheckedChange={(checked) => setHideCompleted(checked === true)}
          />
          <span>Hide completed questions</span>
        </label>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={resetFilters}
        className="min-h-11 w-full gap-2"
      >
        <RotateCcw className="size-4" />
        Reset Filters
      </Button>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
      {/* Desktop Sidebar Filters */}
      <aside className="hidden lg:block">
        <Card className="sticky top-20">
          <CardContent className="p-5">{filterControls}</CardContent>
        </Card>
      </aside>

      {/* Main Question Feed */}
      <div className="space-y-4 lg:col-span-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            {filtered.length === 0 ? (
              '0 questions'
            ) : (
              <>
                Showing{' '}
                <span className="font-semibold text-foreground">
                  {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, filtered.length)}
                </span>{' '}
                of <span className="font-semibold text-foreground">{filtered.length}</span>{' '}
                {filtered.length === 1 ? 'question' : 'questions'}
              </>
            )}
          </p>

          {/* Mobile Filter Drawer */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger
                render={
                  <Button variant="outline" className="min-h-11 gap-2">
                    <Filter className="size-4" />
                    Filters
                  </Button>
                }
              />
              <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto px-5 pb-8">
                <SheetHeader className="mb-4">
                  <SheetTitle>Filter Questions</SheetTitle>
                </SheetHeader>
                {filterControls}
                <div className="mt-4">
                  <SheetClose
                    render={
                      <Button className="min-h-11 w-full">
                        Show {filtered.length} {filtered.length === 1 ? 'Question' : 'Questions'}
                      </Button>
                    }
                  />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {filtered.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <p className="text-base font-semibold text-foreground">
                No questions match these filters
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try clearing a filter or run the PDF extraction pipeline to seed more questions for
                this chapter.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="space-y-4">
              {paginatedQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  isCompleted={progress.completedQuestionIds.includes(q.id)}
                  isBookmarked={progress.bookmarkedQuestionIds.includes(q.id)}
                  onToggleComplete={toggleQuestionCompleted}
                  onToggleBookmark={toggleQuestionBookmark}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => goToPage(currentPage - 1)}
                  className="min-h-10 gap-1"
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>

                <span className="text-sm font-medium text-muted-foreground">
                  Page <span className="font-semibold text-foreground">{currentPage}</span> of{' '}
                  <span className="font-semibold text-foreground">{totalPages}</span>
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => goToPage(currentPage + 1)}
                  className="min-h-10 gap-1"
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
