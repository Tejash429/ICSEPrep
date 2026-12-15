'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { PrintButton } from '@/components/practice/print-button';
import { RichContent } from '@/components/questions/rich-content';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { CheatSheetSubject } from '@/lib/data/cheat-sheets';
import { cn } from '@/lib/utils';

interface CheatSheetsClientProps {
  sheets: CheatSheetSubject[];
}

export function CheatSheetsClient({ sheets }: CheatSheetsClientProps) {
  const [activeKey, setActiveKey] = useState(sheets[0]?.key ?? 'maths');
  const [query, setQuery] = useState('');

  const trimmedQuery = query.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0;

  const activeSheet = useMemo(
    () => sheets.find((s) => s.key === activeKey) ?? sheets[0],
    [sheets, activeKey]
  );

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    const matches: Array<{
      subjectKey: string;
      subjectLabel: string;
      heading: string;
      body: string;
    }> = [];

    for (const sheet of sheets) {
      for (const section of sheet.sections) {
        const haystack = `${sheet.title} ${section.heading} ${section.body}`.toLowerCase();
        if (haystack.includes(trimmedQuery)) {
          matches.push({
            subjectKey: sheet.key,
            subjectLabel: sheet.tabLabel,
            heading: section.heading,
            body: section.body,
          });
        }
      }
    }
    return matches;
  }, [sheets, isSearching, trimmedQuery]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Compact Header + Search + Print */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Last-Minute Cheat Sheets
            </h1>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {sheets.length} Subjects
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground sm:text-base">
            Formulas, reactions, formats, and high-yield ICSE rules on one screen.
          </p>
        </div>

        <div className="flex items-center gap-2.5 print:hidden">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find formula, writ, method..."
              aria-label="Search cheat sheets"
              className="h-10 bg-card pr-8 pl-9 text-sm"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <PrintButton label="Print" />
        </div>
      </div>

      {/* Subject Pills */}
      {!isSearching && (
        <div
          className="mb-5 flex flex-wrap gap-2 print:hidden"
          role="tablist"
          aria-label="Cheat sheet subjects"
        >
          {sheets.map((sheet) => {
            const isActive = sheet.key === activeSheet.key;
            return (
              <button
                key={sheet.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveKey(sheet.key)}
                className={cn(
                  'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                <span>{sheet.tabLabel}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.2 text-[11px] font-semibold',
                    isActive
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {sheet.sections.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search Results Mode */}
      {isSearching ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {searchResults.length} matching{' '}
              {searchResults.length === 1 ? 'section' : 'sections'} for &ldquo;{query.trim()}&rdquo;
            </span>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="font-medium text-primary hover:underline"
            >
              Back to {activeSheet.tabLabel}
            </button>
          </div>

          {searchResults.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No matching formulas or notes found. Try another keyword like &ldquo;Snell&rdquo;,
                &ldquo;NaOH&rdquo;, or &ldquo;substring&rdquo;.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {searchResults.map((item) => (
                <Card key={`${item.subjectKey}-${item.heading}`} className="flex flex-col overflow-hidden pt-0">
                  <CardHeader className="border-b border-border/60 bg-muted/30 pt-4 pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base font-semibold leading-snug">
                        {item.heading}
                      </CardTitle>
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        {item.subjectLabel}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <RichContent content={item.body} className="text-sm sm:text-[15px]" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Active Subject Sheet */
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {activeSheet.title}
            </h2>
            <span className="text-xs font-medium text-muted-foreground print:hidden">
              {activeSheet.sections.length} sections
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {activeSheet.sections.map((section, idx) => (
              <Card key={section.heading} className="flex flex-col overflow-hidden pt-0">
                <CardHeader className="border-b border-border/60 bg-muted/30 pt-4 pb-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/10 font-mono text-xs font-bold text-primary">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <CardTitle className="text-base font-semibold leading-snug">
                      {section.heading}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <RichContent content={section.body} className="text-sm sm:text-[15px]" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
