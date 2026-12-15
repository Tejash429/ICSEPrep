'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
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
          // Process line by line so GFM table blocks stay intact without trailing `  `
          // and always have a blank line before/after when adjacent to prose.
          const lines = part.split('\n');
          const out: string[] = [];
          const isTableLine = (line: string) => /^\s*\|.*\|\s*$/.test(line);

          for (let i = 0; i < lines.length; i++) {
            const cur = lines[i];
            const next = lines[i + 1];
            const curIsTable = isTableLine(cur);
            const nextIsTable = next !== undefined && isTableLine(next);

            if (cur !== '' && next !== undefined && next !== '') {
              if (!curIsTable && nextIsTable) {
                out.push(cur, '');
              } else if (curIsTable && !nextIsTable) {
                out.push(cur, '');
              } else if (!curIsTable && !nextIsTable) {
                out.push(`${cur}  `);
              } else {
                out.push(cur);
              }
            } else {
              out.push(cur);
            }
          }
          return out.join('\n');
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
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-5">{children}</ol>,
          ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-5">{children}</ul>,
          table: ({ children }) => (
            <div className="my-3 w-full overflow-x-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-muted/70 text-foreground">{children}</thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-border bg-card">{children}</tbody>
          ),
          tr: ({ children }) => (
            <tr className="transition-colors hover:bg-muted/30">{children}</tr>
          ),
          th: ({ children }) => (
            <th className="border-b border-border px-3.5 py-2.5 font-semibold whitespace-nowrap">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2 text-foreground/90">{children}</td>
          ),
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
