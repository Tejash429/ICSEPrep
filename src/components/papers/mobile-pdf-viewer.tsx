'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MobilePdfViewerProps {
  url: string;
  title: string;
}

export function MobilePdfViewer({ url, title }: MobilePdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: { destroy?: () => Promise<void> } | null = null;

    async function renderPdf() {
      const container = containerRef.current;
      if (!container) return;

      setLoading(true);
      setError(null);
      container.innerHTML = '';

      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        const task = pdfjsLib.getDocument({ url });
        loadingTask = task;
        const pdf = await task.promise;

        if (cancelled) return;
        setNumPages(pdf.numPages);

        const containerWidth = Math.max(container.clientWidth - 16, 260);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNum);
          if (cancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const scale = containerWidth / baseViewport.width;
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.className = 'mx-auto rounded border border-border bg-white shadow-xs';
          canvas.setAttribute('aria-label', `${title} page ${pageNum}`);

          const context = canvas.getContext('2d');
          if (!context) continue;

          context.setTransform(dpr, 0, 0, dpr, 0, 0);
          container.appendChild(canvas);

          await page.render({ canvas, canvasContext: context, viewport }).promise;
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to preview PDF inline.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    renderPdf();

    return () => {
      cancelled = true;
      loadingTask?.destroy?.().catch(() => {});
    };
  }, [url, title]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Inline preview could not load on this device.
        </p>
        <Button
          nativeButton={false}
          render={<a href={url} target="_blank" rel="noopener noreferrer" />}
          variant="outline"
          size="sm"
        >
          Open PDF
        </Button>
      </div>
    );
  }

  return (
    <div className="relative bg-muted/30">
      {loading && (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading PDF preview{numPages > 0 ? ` (${numPages} pages)` : ''}...</span>
        </div>
      )}
      <div
        ref={containerRef}
        className="max-h-[72vh] space-y-3 overflow-y-auto p-2"
      />
    </div>
  );
}
