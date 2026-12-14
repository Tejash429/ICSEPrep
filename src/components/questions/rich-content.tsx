'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '@/lib/utils';

interface RichContentProps {
  content: string;
  className?: string;
}

export function RichContent({ content, className }: RichContentProps) {
  return (
    <div
      className={cn(
        'max-w-3xl space-y-3 text-base leading-relaxed text-foreground sm:text-[17px]',
        className
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-5">{children}</ol>,
          ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-5">{children}</ul>,
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-lg border border-border bg-slate-950 p-4 font-mono text-[14px] leading-relaxed text-slate-50 sm:text-[15px]">
              {children}
            </pre>
          ),
          code: ({ className: codeClass, children }) => {
            const isBlock = Boolean(codeClass);
            if (isBlock) {
              return <code className="font-mono">{children}</code>;
            }
            return (
              <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.9em] text-foreground">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
