import { PrintButton } from '@/components/practice/print-button';
import { RichContent } from '@/components/questions/rich-content';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const CHEAT_SHEETS = {
  computer: {
    title: 'Computer Applications (Java)',
    sections: [
      {
        heading: 'Essential String & Math Library Methods',
        body: `- \`char charAt(int index)\` — returns character at \`index\`
- \`int indexOf(char ch)\` / \`lastIndexOf(char ch)\` — returns index or \`-1\`
- \`String substring(int start, int end)\` — \`start\` inclusive, \`end\` exclusive
- \`int compareTo(String s)\` — lexicographical difference (\`0\` if equal)
- \`boolean equalsIgnoreCase(String s)\` — case-insensitive equality
- \`double Math.pow(double a, double b)\`, \`double Math.sqrt(double a)\`, \`double Math.cbrt(double a)\`
- \`long Math.round(double a)\`, \`double Math.ceil(double a)\`, \`double Math.floor(double a)\``,
      },
      {
        heading: 'Bubble Sort & Binary Search Templates',
        body: `\`\`\`java
// Bubble Sort (Ascending)
for (int i = 0; i < n - 1; i++) {
    for (int j = 0; j < n - 1 - i; j++) {
        if (arr[j] > arr[j + 1]) {
            int t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
        }
    }
}

// Binary Search (Sorted Ascending Array)
int low = 0, high = n - 1, pos = -1;
while (low <= high) {
    int mid = (low + high) / 2;
    if (arr[mid] == key) { pos = mid; break; }
    else if (arr[mid] < key) low = mid + 1;
    else high = mid - 1;
}
\`\`\``,
      },
    ],
  },
  chemistry: {
    title: 'Chemistry Quick Reference',
    sections: [
      {
        heading: 'Cation Identification (NaOH & NH4OH Precipitates)',
        body: `- **$\\text{Ca}^{2+}$:** White ppt with $\\text{NaOH}$ (insoluble in excess); no ppt with $\\text{NH}_4\\text{OH}$.
- **$\\text{Fe}^{2+}$:** Dirty green ppt (insoluble in excess of both).
- **$\\text{Fe}^{3+}$:** Reddish-brown ppt (insoluble in excess of both).
- **$\\text{Cu}^{2+}$:** Pale blue ppt with $\\text{NaOH}$; deep inky-blue solution in excess $\\text{NH}_4\\text{OH}$.
- **$\\text{Zn}^{2+}$:** Gelatinous white ppt (soluble in excess of BOTH $\\text{NaOH}$ and $\\text{NH}_4\\text{OH}$).
- **$\\text{Pb}^{2+}$:** Chalky white ppt (soluble in excess $\\text{NaOH}$, insoluble in excess $\\text{NH}_4\\text{OH}$).`,
      },
      {
        heading: 'Common Gas Identification Tests',
        body: `- **$\\text{H}_2$:** Burns with a pale blue flame and a **pop** sound.
- **$\\text{CO}_2$:** Turns lime water milky; no effect on acidified $\\text{KMnO}_4$.
- **$\\text{SO}_2$:** Suffocating smell; turns acidified $\\text{K}_2\\text{Cr}_2\\text{O}_7$ from **orange to green**.
- **$\\text{NH}_3$:** Pungent smell; turns moist red litmus blue; dense white fumes with conc. $\\text{HCl}$.
- **$\\text{Cl}_2$:** Greenish-yellow gas; turns moist starch-iodide paper **blue-black**.`,
      },
    ],
  },
  physics: {
    title: 'Physics Formulas & Sign Conventions',
    sections: [
      {
        heading: 'Core Formulas',
        body: `- **Torque / Moment:** $\\tau = F \\times \\perp d$ (SI unit: $\\text{N m}$)
- **Work & Power:** $W = F s \\cos\\theta$, $P = \\frac{W}{t} = F \\cdot v$
- **Snell’s Law:** $\\mu = \\frac{\\sin i}{\\sin r} = \\frac{c}{v} = \\frac{1}{\\sin i_c}$
- **Lens Formula & Power:** $\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}$, $m = \\frac{v}{u}$, $P = \\frac{1}{f\\text{ (in m)}}$
- **Calorimetry:** $Q = m c \\Delta T$, $Q = m L$
- **Electricity:** $V = IR$, $P = VI = I^2R = \\frac{V^2}{R}$, $H = I^2Rt$`,
      },
      {
        heading: 'Lens Sign Conventions (Cartesian)',
        body: `- Object distance $u$ is **always negative**.
- Focal length $f$: **Positive** for Convex lens, **Negative** for Concave lens.
- Real & inverted image: $v$ is **positive**, magnification $m$ is **negative**.
- Virtual & erect image: $v$ is **negative**, magnification $m$ is **positive**.`,
      },
    ],
  },
  maths: {
    title: 'Mathematics Formula Vault',
    sections: [
      {
        heading: 'Commercial Maths & Algebra',
        body: `- **Banking (RD):** $I = P \\cdot \\frac{n(n+1)}{2 \\times 12} \\cdot \\frac{r}{100}$
- **Maturity Value:** $MV = P \\cdot n + I$ ($n$ in **months**)
- **Quadratic Formula:** $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ ($D = b^2 - 4ac$)
- **AP:** $T_n = a + (n-1)d$, $S_n = \\frac{n}{2}[2a + (n-1)d]$
- **GP:** $T_n = ar^{n-1}$, $S_n = \\frac{a(r^n - 1)}{r - 1}$`,
      },
      {
        heading: 'Trigonometry & Mensuration',
        body: `- **Identities:** $\\sin^2\\theta + \\cos^2\\theta = 1$, $1 + \\tan^2\\theta = \\sec^2\\theta$, $1 + \\cot^2\\theta = \\csc^2\\theta$
- **Cylinder:** $V = \\pi r^2 h$, $\\text{CSA} = 2\\pi r h$, $\\text{TSA} = 2\\pi r(r + h)$
- **Cone:** $V = \\frac{1}{3}\\pi r^2 h$, $\\text{CSA} = \\pi r l$ where $l = \\sqrt{r^2 + h^2}$
- **Sphere:** $V = \\frac{4}{3}\\pi r^3$, $\\text{SA} = 4\\pi r^2$`,
      },
    ],
  },
};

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
            Night-before revision sheets covering Java library methods, Chemistry tests, Physics
            sign conventions, and Maths formulas.
          </p>
        </div>
        <PrintButton label="Print Active Sheet" />
      </div>

      <Tabs defaultValue="computer">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 p-1 sm:grid-cols-4 print:hidden">
          <TabsTrigger value="computer" className="min-h-11">
            Computer
          </TabsTrigger>
          <TabsTrigger value="chemistry" className="min-h-11">
            Chemistry
          </TabsTrigger>
          <TabsTrigger value="physics" className="min-h-11">
            Physics
          </TabsTrigger>
          <TabsTrigger value="maths" className="min-h-11">
            Maths
          </TabsTrigger>
        </TabsList>

        {Object.entries(CHEAT_SHEETS).map(([key, sheet]) => (
          <TabsContent key={key} value={key} className="mt-6 space-y-4">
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
