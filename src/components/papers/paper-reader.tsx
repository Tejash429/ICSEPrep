'use client';

import { Download, FileCheck2, FileText } from 'lucide-react';
import { MobilePdfViewer } from '@/components/papers/mobile-pdf-viewer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getPaperDownloadUrl, getPublicAssetUrl } from '@/lib/storage';
import type { Paper } from '@/types/database';

interface PaperReaderProps {
  subjectName: string;
  paper: Paper;
}

function PdfPane({
  title,
  pdfUrl,
  emptyMessage,
  mobileCanvas = false,
}: {
  title: string;
  pdfUrl: string | null;
  emptyMessage: string;
  mobileCanvas?: boolean;
}) {
  if (!pdfUrl) {
    return (
      <Card className="flex min-h-[420px] flex-col items-center justify-center border-dashed text-center">
        <CardContent className="max-w-md py-10">
          <FileText className="mx-auto size-10 text-muted-foreground/60" />
          <p className="mt-3 text-base font-semibold text-foreground">{title} Not Uploaded Yet</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border bg-secondary/40 py-3">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
        <Button
          nativeButton={false}
          render={<a href={pdfUrl} target="_blank" rel="noopener noreferrer" />}
          variant="outline"
          size="sm"
          className="min-h-9"
        >
          Open Fullscreen
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {mobileCanvas ? (
          <MobilePdfViewer url={pdfUrl} title={title} />
        ) : (
          <iframe
            src={`${pdfUrl}#toolbar=1&navpanes=0`}
            title={title}
            className="h-[72vh] w-full bg-muted/30"
          />
        )}
      </CardContent>
    </Card>
  );
}

export function PaperReader({ subjectName, paper }: PaperReaderProps) {
  const questionViewUrl = getPublicAssetUrl('papers-pdfs', paper.question_pdf_path);
  const markingViewUrl = getPublicAssetUrl('papers-pdfs', paper.marking_scheme_path);

  const questionDownloadUrl = getPaperDownloadUrl(
    paper.question_pdf_path,
    `${subjectName}-${paper.year}-Question-Paper.pdf`
  );
  const markingDownloadUrl = getPaperDownloadUrl(
    paper.marking_scheme_path,
    `${subjectName}-${paper.year}-Marking-Scheme.pdf`
  );
  const solvedDownloadUrl = getPaperDownloadUrl(
    paper.solved_pdf_path,
    `${subjectName}-${paper.year}-Solved.pdf`
  );

  return (
    <div className="space-y-6">
      {/* Zero-friction Direct Download Strip */}
      <div className="flex flex-wrap gap-3">
        {questionDownloadUrl ? (
          <Button
            nativeButton={false}
            render={<a href={questionDownloadUrl} download />}
            className="min-h-11 gap-2"
          >
            <Download className="size-4" />
            Download Question Paper
          </Button>
        ) : (
          <Button disabled className="min-h-11 gap-2">
            <Download className="size-4" />
            Question PDF Pending
          </Button>
        )}

        {markingDownloadUrl ? (
          <Button
            nativeButton={false}
            render={<a href={markingDownloadUrl} download />}
            variant="outline"
            className="min-h-11 gap-2"
          >
            <FileCheck2 className="size-4" />
            Official Marking Scheme
          </Button>
        ) : (
          <Button variant="outline" disabled className="min-h-11 gap-2">
            <FileCheck2 className="size-4" />
            Marking Scheme {paper.has_marking_scheme ? 'Pending' : 'Unavailable'}
          </Button>
        )}

        {solvedDownloadUrl && (
          <Button
            nativeButton={false}
            render={<a href={solvedDownloadUrl} download />}
            variant="secondary"
            className="min-h-11 gap-2"
          >
            <Download className="size-4" />
            Combined Solved PDF
          </Button>
        )}
      </div>

      {/* Mobile: Tabbed toggle | Desktop: Side-by-side Split Screen */}
      <div className="lg:hidden">
        <Tabs defaultValue="question">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="question" className="min-h-10">
              Question Paper
            </TabsTrigger>
            <TabsTrigger value="marking" className="min-h-10">
              Answer Key / Marking
            </TabsTrigger>
          </TabsList>
          <TabsContent value="question" className="mt-4">
            <PdfPane
              title="Question Paper"
              pdfUrl={questionViewUrl}
              emptyMessage="Upload this PDF to the papers-pdfs bucket in Supabase Storage and set question_pdf_path to preview and download instantly."
              mobileCanvas
            />
          </TabsContent>
          <TabsContent value="marking" className="mt-4">
            <PdfPane
              title="Official Marking Scheme"
              pdfUrl={markingViewUrl}
              emptyMessage="Upload the CISCE Marking Scheme / Pupil Performance PDF and link marking_scheme_path to view side-by-side."
              mobileCanvas
            />
          </TabsContent>
        </Tabs>
      </div>

      <div className="hidden gap-6 lg:grid lg:grid-cols-2">
        <PdfPane
          title="Question Paper"
          pdfUrl={questionViewUrl}
          emptyMessage="Upload this PDF to the papers-pdfs bucket in Supabase Storage and set question_pdf_path to preview and download instantly."
        />
        <PdfPane
          title="Official Marking Scheme & Solutions"
          pdfUrl={markingViewUrl}
          emptyMessage="Upload the CISCE Marking Scheme / Pupil Performance PDF and link marking_scheme_path to view side-by-side."
        />
      </div>
    </div>
  );
}
