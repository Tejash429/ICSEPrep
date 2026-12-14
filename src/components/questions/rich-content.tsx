'use client';

import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '@/lib/utils';

interface RichContentProps {
  content: string;
  className?: string;
}

/**
 * Normalizes markdown + LaTeX strings coming from DB/seed data:
 * 1. Unescapes literal `\n` outside math blocks.
 * 2. Collapses double-escaped LaTeX commands (`\\sec`, `\\theta`, `\\%`) inside math.
 * 3. Preserves single-newline line breaks outside fenced code and `$$...$$` blocks.
 */
function normalizeRichContent(raw: string): string {
  // Split by fenced code blocks first so code formatting stays untouched
  const codeSegments = raw.split(/(```[\s\S]*?```)/g);

  return codeSegments
    .map((segment) => {
      if (segment.startsWith('```') && segment.endsWith('```')) {
        return segment.replace(/\\n/g, '\n');
      }

      // Split by display math ($$...$$) and inline math ($...$)
      const mathSegments = segment.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);

      const normalized = mathSegments
        .map((part) => {
          if (part.startsWith('$') && part.endsWith('$')) {
            // Fix double-escaped LaTeX commands (e.g. \\sec, \\theta, \\frac, \\%)
            // while preserving matrix row breaks (`\\ ` or `a\\b`).
            let math = part.replace(/\\\\([a-zA-Z]{2,}|%)/g, '\\$1');
            // Render inline fractions at display size (\dfrac) so numerators/denominators
            // don't collide with the fraction bar, while keeping mixed numbers (e.g. 1\frac{1}{3}) compact.
            if (!part.startsWith('$$')) {
              math = math.replace(/(^|[^\d\\])\\frac(?=\{)/g, '$1\\dfrac');
            }
            return math;
          }
          return part
            .replace(/\\n/g, '\n')
            .replace(/([A-Za-z0-9.+-]+)?\^\s*\\circ/g, (_, prefix) => `$${prefix ?? ''}^\\circ$`)
            .replace(
              /\\(?:d?frac|sqrt(?:\[[^\]]+\])?)\{[^{}]*\}(?:\{[^{}]*\})?/g,
              (match) => `$${match.replace(/^\\frac(?=\{)/, '\\dfrac')}$`
            )
            .replace(
              /\\(?:theta|alpha|beta|gamma|delta|Delta|pi|sigma|omega|Omega|lambda|mu|phi|times|div|pm|mp|leq|geq|neq|approx|equiv|infty|angle|triangle|perp|parallel|therefore|because|cdot)\b/g,
              (match) => `$${match}$`
            );
        })
        .join('');

      // Re-split by $$...$$ so we don't add trailing spaces inside display math blocks
      return normalized
        .split(/(\$\$[\s\S]*?\$\$)/g)
        .map((part) => {
          if (part.startsWith('$$') && part.endsWith('$$')) {
            return part;
          }
          // Convert single newlines between non-empty lines into Markdown hard line breaks
          return part.replace(/([^\n])\n(?=[^\n])/g, '$1  \n');
        })
        .join('');
    })
    .join('');
}

export function RichContent({ content, className }: RichContentProps) {
  const normalizedContent = normalizeRichContent(content);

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
        {normalizedContent}
      </ReactMarkdown>
    </div>
  );
}
