import { PrintButton } from '@/components/practice/print-button';
import { RichContent } from '@/components/questions/rich-content';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CHEAT_SHEETS } from '@/lib/data/cheat-sheets';

export default function CheatSheetsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge variant="secondary">High-Yield One-Page Summaries</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Last-Minute Cheat Sheets
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Night-before revision sheets covering every Class 10 ICSE subject — formulas, tests,
            formats, diagrams, and high-yield exam rules.
          </p>
        </div>
        <PrintButton label="Print Active Sheet" />
      </div>

      <Tabs defaultValue={CHEAT_SHEETS[0].key}>
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0 print:hidden">
          {CHEAT_SHEETS.map((sheet) => (
            <TabsTrigger
              key={sheet.key}
              value={sheet.key}
              className="min-h-9 flex-none rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground data-active:border-primary data-active:bg-primary data-active:text-primary-foreground dark:data-active:border-primary dark:data-active:bg-primary dark:data-active:text-primary-foreground"
            >
              {sheet.tabLabel}
            </TabsTrigger>
          ))}
        </TabsList>

        {CHEAT_SHEETS.map((sheet) => (
          <TabsContent key={sheet.key} value={sheet.key} className="mt-6 space-y-4">
            <h2 className="hidden text-xl font-bold print:block">{sheet.title}</h2>
            {sheet.sections.map((section) => (
              <Card key={section.heading}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-semibold">{section.heading}</CardTitle>
                </CardHeader>
                <CardContent>
                  <RichContent content={section.body} />
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
