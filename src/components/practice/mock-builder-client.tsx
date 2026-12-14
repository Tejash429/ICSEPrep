'use client';

import { useMemo, useState } from 'react';
import { Printer, Sparkles } from 'lucide-react';
import { RichContent } from '@/components/questions/rich-content';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { QuestionWithContext } from '@/lib/data/default-questions';
import type { SubjectWithCounts, Unit } from '@/types/database';

interface MockBuilderClientProps {
  subjects: SubjectWithCounts[];
  unitsBySubject: Record<string, Unit[]>;
  allQuestions: QuestionWithContext[];
}

export function MockBuilderClient({
  subjects,
  unitsBySubject,
  allQuestions,
}: MockBuilderClientProps) {
  const activeSubjects = useMemo(() => subjects.filter((s) => s.is_active), [subjects]);
  const [subjectSlug, setSubjectSlug] = useState<string>(
    activeSubjects[0]?.slug ?? 'mathematics'
  );
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [targetMarks, setTargetMarks] = useState<'20' | '40'>('20');
  const [generatedQuestions, setGeneratedQuestions] = useState<QuestionWithContext[] | null>(
    null
  );

  const units = useMemo(() => unitsBySubject[subjectSlug] ?? [], [unitsBySubject, subjectSlug]);
  const currentSubject = activeSubjects.find((s) => s.slug === subjectSlug);

  function handleSubjectChange(nextSlug: string | null) {
    if (!nextSlug) return;
    setSubjectSlug(nextSlug);
    setSelectedUnits([]);
    setGeneratedQuestions(null);
  }

  function toggleUnit(slug: string) {
    setSelectedUnits((prev) => {
      if (prev.includes(slug)) return prev.filter((u) => u !== slug);
      if (prev.length >= 5) return prev;
      return [...prev, slug];
    });
  }

  function generatePaper() {
    const subjectQuestions = allQuestions.filter((q) => q.subject_slug === subjectSlug);
    const filtered =
      selectedUnits.length > 0
        ? subjectQuestions.filter((q) => q.unit_slug && selectedUnits.includes(q.unit_slug))
        : subjectQuestions;

    const maxMarks = Number(targetMarks);
    const picked: QuestionWithContext[] = [];
    let runningMarks = 0;

    for (const q of filtered) {
      if (runningMarks + q.marks <= maxMarks || picked.length === 0) {
        picked.push(q);
        runningMarks += q.marks;
      }
      if (runningMarks >= maxMarks) break;
    }

    setGeneratedQuestions(picked);
  }

  const totalAssignedMarks =
    generatedQuestions?.reduce((sum, q) => sum + q.marks, 0) ?? 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Configurator Panel */}
      <Card className="h-fit print:hidden">
        <CardHeader>
          <CardTitle className="text-lg">Test Configurator</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Subject
            </label>
            <Select value={subjectSlug} onValueChange={handleSubjectChange}>
              <SelectTrigger className="min-h-11 w-full">
                <SelectValue>{currentSubject?.name ?? 'Select Subject'}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {activeSubjects.map((s) => (
                  <SelectItem key={s.id} value={s.slug}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Paper Length
            </label>
            <Select
              value={targetMarks}
              onValueChange={(v) => setTargetMarks((v as '20' | '40') ?? '20')}
            >
              <SelectTrigger className="min-h-11 w-full">
                <SelectValue>
                  {targetMarks === '20' ? '20 Marks • 30 Minutes' : '40 Marks • 1 Hour'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="20">20 Marks • 30 Minutes</SelectItem>
                <SelectItem value="40">40 Marks • 1 Hour</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Select Chapters (up to 5)
              </label>
              <span className="font-mono text-xs text-muted-foreground">
                {selectedUnits.length}/5
              </span>
            </div>
            <div className="space-y-2 rounded-lg border border-border p-3">
              {units.map((unit) => (
                <label
                  key={unit.id}
                  className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm leading-snug"
                >
                  <Checkbox
                    checked={selectedUnits.includes(unit.slug)}
                    onCheckedChange={() => toggleUnit(unit.slug)}
                  />
                  <span>{unit.name}</span>
                </label>
              ))}
            </div>
          </div>

          <Button onClick={generatePaper} className="min-h-12 w-full gap-2 text-base">
            <Sparkles className="size-4" />
            Generate Mock Test
          </Button>
        </CardContent>
      </Card>

      {/* Printable Preview */}
      <div className="lg:col-span-2">
        {!generatedQuestions ? (
          <Card className="border-dashed print:hidden">
            <CardContent className="py-16 text-center">
              <p className="text-base font-semibold text-foreground">
                Ready to generate your test
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Pick a subject and chapters on the left, then click Generate Mock Test.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4 scroll-mt-20">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <p className="text-sm text-muted-foreground">
                Compiled{' '}
                <span className="font-semibold text-foreground">
                  {generatedQuestions.length}
                </span>{' '}
                {generatedQuestions.length === 1 ? 'question' : 'questions'} ({totalAssignedMarks}{' '}
                {totalAssignedMarks === 1 ? 'Mark' : 'Marks'} total)
              </p>
              <Button
                variant="outline"
                onClick={() => window.print()}
                className="min-h-11 gap-2"
              >
                <Printer className="size-4" />
                Print / Save as PDF
              </Button>
            </div>

            <Tabs defaultValue="paper">
              <TabsList className="grid w-full max-w-sm grid-cols-2 print:hidden">
                <TabsTrigger value="paper" className="min-h-10">
                  Question Paper
                </TabsTrigger>
                <TabsTrigger value="answers" className="min-h-10">
                  Answer Key
                </TabsTrigger>
              </TabsList>

              <TabsContent value="paper" className="mt-4">
                <Card className="print:border-0 print:shadow-none">
                  <CardHeader className="border-b border-border text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      ICSEPrep Custom Practice Test
                    </p>
                    <CardTitle className="text-xl">
                      Class 10 {currentSubject?.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Max Marks: {totalAssignedMarks} • Time:{' '}
                      {targetMarks === '20' ? '30 Minutes' : '1 Hour'}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    {generatedQuestions.map((q, idx) => (
                      <div key={q.id} className="space-y-2 border-b border-border/60 pb-5 last:border-b-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-foreground">
                            Question {idx + 1}{' '}
                            <span className="font-normal text-muted-foreground">
                              ({q.paper_year} {q.question_number})
                            </span>
                          </span>
                          <Badge variant="outline" className="font-mono text-xs">
                            [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
                          </Badge>
                        </div>
                        <RichContent content={q.question_markdown} />
                        {q.mcq_options.length > 0 && (
                          <div className="grid grid-cols-1 gap-1.5 pl-2 sm:grid-cols-2">
                            {q.mcq_options.map((opt) => (
                              <div key={opt.id} className="flex items-start gap-2 text-sm">
                                <span className="font-mono font-semibold">({opt.label})</span>
                                <RichContent content={opt.option_text} className="text-sm" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="answers" className="mt-4">
                <Card className="print:border-0 print:shadow-none">
                  <CardHeader className="border-b border-border">
                    <CardTitle className="text-lg">
                      Official Answer Key &amp; Marking Breakdown
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    {generatedQuestions.map((q, idx) => (
                      <div key={q.id} className="space-y-2 border-b border-border/60 pb-5 last:border-b-0">
                        <p className="font-mono text-sm font-bold text-primary">
                          Answer {idx + 1} ({q.paper_year} {q.question_number})
                        </p>
                        {q.solution_markdown && <RichContent content={q.solution_markdown} />}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}
