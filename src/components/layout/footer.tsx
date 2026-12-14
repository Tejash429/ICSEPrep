export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-medium text-foreground">
          ICSEPrep <span className="font-normal text-muted-foreground">• Class 10 Revision</span>
        </p>
        <p>Educational resource for ICSE students. Not affiliated with CISCE.</p>
      </div>
    </footer>
  );
}
