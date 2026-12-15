import { CheatSheetsClient } from '@/components/cheat-sheets/cheat-sheets-client';
import { CHEAT_SHEETS } from '@/lib/data/cheat-sheets';

export default function CheatSheetsPage() {
  return <CheatSheetsClient sheets={CHEAT_SHEETS} />;
}
