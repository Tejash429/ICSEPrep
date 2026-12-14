import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { SubjectWithCounts } from '@/types/database';

interface SubjectCardProps {
  subject: SubjectWithCounts;
}

export function SubjectCard({ subject }: SubjectCardProps) {
  return (
    <Card className="flex h-full flex-col justify-between transition-colors hover:border-primary/40">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <Badge className="font-mono text-xs">{subject.short_code}</Badge>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <FileText className="size-3.5" />
            {subject.paper_count} papers
          </span>
        </div>
        <CardTitle className="mt-2 text-lg font-semibold leading-snug">
          {subject.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="pb-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {subject.description}
        </p>
      </CardContent>

      <Link
        href={`/subjects/${subject.slug}`}
        data-slot="card-footer"
        className="group/btn flex items-center justify-between rounded-b-xl border-t bg-muted/50 px-(--card-spacing) py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
      >
        <span>Browse Papers &amp; Chapters</span>
        <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-0.5" />
      </Link>
    </Card>
  );
}
