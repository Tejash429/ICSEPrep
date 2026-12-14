'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PrintButton({ label = 'Print / Save PDF' }: { label?: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => window.print()}
      className="min-h-11 gap-2 print:hidden"
    >
      <Printer className="size-4" />
      {label}
    </Button>
  );
}
