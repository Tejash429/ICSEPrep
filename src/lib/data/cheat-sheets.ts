export interface CheatSheetSection {
  heading: string;
  body: string;
}

export interface CheatSheetSubject {
  key: string;
  tabLabel: string;
  title: string;
  sections: CheatSheetSection[];
}

export const CHEAT_SHEETS: CheatSheetSubject[] = [
  {
    key: 'maths',
    tabLabel: 'Maths',
    title: 'Mathematics Formula Vault',
    sections: [
      {
        heading: 'Commercial Maths (GST, Banking & Shares)',
        body: `- **GST:** $\\text{GST} = \\text{Rate} \\times \\text{Discounted Selling Price}$; Intra-state: $\\text{CGST} = \\text{SGST} = \\frac{1}{2}\\text{GST}$; Inter-state: $\\text{IGST} = \\text{GST}$.
- **Recurring Deposit (RD):** $I = P \\cdot \\frac{n(n+1)}{2 \\times 12} \\cdot \\frac{r}{100}$, $MV = P \\cdot n + I$ ($n$ is always in **months**).
- **Shares & Dividends:** $\\text{Annual Dividend} = n \\times \\text{Face Value} \\times \\frac{r}{100}$; $\\text{Return}\\% = \\frac{\\text{Dividend}}{\\text{Market Value}} \\times 100$.`,
      },
      {
        heading: 'Algebra, Matrices & Progressions',
        body: `- **Quadratic Formula:** $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$, Discriminant $D = b^2 - 4ac$ ($D > 0$: real & distinct; $D = 0$: real & equal; $D < 0$: no real roots).
- **Remainder & Factor Theorem:** Remainder when $f(x)$ is divided by $(x - a)$ is $f(a)$; $(x - a)$ is a factor iff $f(a) = 0$.
- **Componendo & Dividendo:** If $\\frac{a}{b} = \\frac{c}{d}$, then $\\frac{a+b}{a-b} = \\frac{c+d}{c-d}$.
- **AP:** $T_n = a + (n-1)d$, $S_n = \\frac{n}{2}[2a + (n-1)d] = \\frac{n}{2}(a + l)$.
- **GP:** $T_n = ar^{n-1}$, $S_n = \\frac{a(r^n - 1)}{r - 1}$ ($r > 1$) or $\\frac{a(1 - r^n)}{1 - r}$ ($r < 1$).
- **Matrices:** Multiplication $A_{m\\times n} \\times B_{n\\times p}$ is valid iff columns of $A$ = rows of $B$; $AB \\neq BA$ in general.`,
      },
      {
        heading: 'Coordinate Geometry & Circles',
        body: `- **Distance:** $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$; **Midpoint:** $\\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$.
- **Section Formula:** $\\left(\\frac{m_1 x_2 + m_2 x_1}{m_1 + m_2}, \\frac{m_1 y_2 + m_2 y_1}{m_1 + m_2}\\right)$; **Centroid:** $\\left(\\frac{x_1+x_2+x_3}{3}, \\frac{y_1+y_2+y_3}{3}\\right)$.
- **Line:** Slope $m = \\frac{y_2 - y_1}{x_2 - x_1} = \\tan\\theta$; $y - y_1 = m(x - x_1)$; Parallel: $m_1 = m_2$; Perpendicular: $m_1 m_2 = -1$.
- **Circle Theorems:** Angle at centre $= 2 \\times$ angle at circumference; angles in same segment are equal; angle in semicircle $= 90^\\circ$; opposite angles of cyclic quad sum to $180^\\circ$; tangent $\\perp$ radius; alternate segment theorem.`,
      },
      {
        heading: 'Trigonometry, Mensuration & Statistics',
        body: `- **Identities:** $\\sin^2\\theta + \\cos^2\\theta = 1$, $1 + \\tan^2\\theta = \\sec^2\\theta$, $1 + \\cot^2\\theta = \\csc^2\\theta$.
- **Cylinder:** $V = \\pi r^2 h$, $\\text{CSA} = 2\\pi r h$, $\\text{TSA} = 2\\pi r(r + h)$.
- **Cone:** $V = \\frac{1}{3}\\pi r^2 h$, $\\text{CSA} = \\pi r l$, $\\text{TSA} = \\pi r(r + l)$ where $l = \\sqrt{r^2 + h^2}$.
- **Sphere / Hemisphere:** $V_{\\text{sphere}} = \\frac{4}{3}\\pi r^3$, $\\text{SA} = 4\\pi r^2$; $V_{\\text{hemi}} = \\frac{2}{3}\\pi r^3$, $\\text{CSA} = 2\\pi r^2$, $\\text{TSA} = 3\\pi r^2$.
- **Mean:** Direct $\\frac{\\sum f_i x_i}{\\sum f_i}$; Step-deviation $A + \\frac{\\sum f_i u_i}{\\sum f_i} \\times i$ ($u_i = \\frac{x_i - A}{i}$).
- **Probability:** $P(E) = \\frac{n(E)}{n(S)}$, $0 \\le P(E) \\le 1$, $P(\\bar{E}) = 1 - P(E)$.`,
      },
    ],
  },
  {
    key: 'physics',
    tabLabel: 'Physics',
    title: 'Physics Formulas & Sign Conventions',
    sections: [
      {
        heading: 'Force, Work, Energy & Machines',
        body: `- **Moment of Force (Torque):** $\\tau = F \\times \\perp d$ (SI unit: $\\text{N m}$); **Equilibrium:** $\\sum \\text{Clockwise moments} = \\sum \\text{Anticlockwise moments}$.
- **Work, Power & Energy:** $W = F s \\cos\\theta$ ($\\text{J}$), $P = \\frac{W}{t} = F \\cdot v$ ($\\text{W}$), $1\\text{ HP} = 746\\text{ W}$, $1\\text{ kWh} = 3.6 \\times 10^6\\text{ J}$.
- **Mechanical Energy:** $KE = \\frac{1}{2}mv^2 = \\frac{p^2}{2m}$, $PE = mgh$.
- **Machines & Pulleys:** $\\text{MA} = \\frac{L}{E}$, $\\text{VR} = \\frac{d_E}{d_L}$, $\\eta = \\frac{\\text{MA}}{\\text{VR}} \\times 100\\%$; Block & Tackle with $n$ pulleys: $\\text{VR} = n$.`,
      },
      {
        heading: 'Light & Lens Sign Conventions',
        body: `- **Snell’s Law:** $\\mu = \\frac{\\sin i}{\\sin r} = \\frac{c}{v} = \\frac{1}{\\sin i_c}$; **Real/Apparent Depth:** $\\mu = \\frac{\\text{Real Depth}}{\\text{Apparent Depth}}$.
- **Lens Formula & Power:** $\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}$, $m = \\frac{v}{u} = \\frac{h_i}{h_o}$, $P = \\frac{1}{f\\text{ (in m)}}$ (Dioptre, $\\text{D}$).
- **Sign Conventions:** $u$ is **always negative**; $f$ is **positive** for Convex lens and **negative** for Concave lens; real & inverted image has $+v, -m$; virtual & erect image has $-v, +m$.
- **Prism:** $\\delta = (i_1 + i_2) - (r_1 + r_2)$, $A = r_1 + r_2$, at minimum deviation $i_1 = i_2$ and $r_1 = r_2 = \\frac{A}{2}$.`,
      },
      {
        heading: 'Sound, Electricity & Household Circuits',
        body: `- **Echo:** $d = \\frac{v \\cdot t}{2}$ (minimum distance in air $\\approx 17\\text{ m}$ for $t = 0.1\\text{ s}$ at $340\\text{ m/s}$).
- **Ohm’s Law & Circuits:** $V = IR$; Series: $R_s = R_1 + R_2$; Parallel: $\\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2}$.
- **EMF & Terminal Voltage:** $E = V + Ir = I(R + r)$; **Electrical Power & Heat:** $P = VI = I^2R = \\frac{V^2}{R}$, $H = I^2Rt$.
- **Household Wiring:** Live = **Brown** (old: Red), Neutral = **Light Blue** (old: Black), Earth = **Green / Yellow**. Fuse & switch are always connected on the **Live** wire.`,
      },
      {
        heading: 'Electromagnetism, Calorimetry & Radioactivity',
        body: `- **Calorimetry:** $Q = m c \\Delta T$, $Q = m L$ (Specific latent heat of ice $= 336\\text{ J/g}$ or $336000\\text{ J/kg}$; specific heat of water $= 4.2\\text{ J/g}^\\circ\\text{C}$).
- **Principle of Mixtures:** $\\text{Heat lost by hot body} = \\text{Heat gained by cold body}$.
- **Magnetic Rules:** Right-Hand Thumb Rule (field direction), Fleming’s **Left-Hand** Rule (Motor/Force), Fleming’s **Right-Hand** Rule (Generator/Induced current).
- **Radioactivity:** $\\alpha$ emission ($^4_2\\text{He}$): $A - 4,\\; Z - 2$; $\\beta^-$ emission ($^0_{-1}e$): $A$ unchanged, $Z + 1$; $\\gamma$ emission: $A$ and $Z$ unchanged.`,
      },
    ],
  },
  {
    key: 'chemistry',
    tabLabel: 'Chemistry',
    title: 'Chemistry Quick Reference',
    sections: [
      {
        heading: 'Periodic Trends & Chemical Bonding',
        body: `- **Across a Period (Left $\\rightarrow$ Right):** Atomic size **decreases**; Ionisation potential, Electron affinity, Electronegativity & Non-metallic character **increase**.
- **Down a Group (Top $\\rightarrow$ Bottom):** Atomic size & Metallic character **increase**; Ionisation potential, Electron affinity & Electronegativity **decrease**.
- **Bonding:** **Ionic** (electron transfer, high MP/BP, conducts in molten/aq state); **Covalent** (electron sharing, low MP/BP, non-conductor); **Coordinate** (shared pair from one atom, e.g. $\\text{NH}_4^+$, $\\text{H}_3\\text{O}^+$).`,
      },
      {
        heading: 'Cation Identification (NaOH & NH4OH Precipitates)',
        body: `- **$\\text{Ca}^{2+}$:** White ppt with $\\text{NaOH}$ (insoluble in excess); no ppt with $\\text{NH}_4\\text{OH}$.
- **$\\text{Fe}^{2+}$:** Dirty green ppt (insoluble in excess of both).
- **$\\text{Fe}^{3+}$:** Reddish-brown ppt (insoluble in excess of both).
- **$\\text{Cu}^{2+}$:** Pale blue ppt with $\\text{NaOH}$; deep **inky-blue solution** in excess $\\text{NH}_4\\text{OH}$.
- **$\\text{Zn}^{2+}$:** Gelatinous white ppt (**soluble in excess of BOTH** $\\text{NaOH}$ and $\\text{NH}_4\\text{OH}$).
- **$\\text{Pb}^{2+}$:** Chalky white ppt (soluble in excess $\\text{NaOH}$, insoluble in excess $\\text{NH}_4\\text{OH}$).`,
      },
      {
        heading: 'Common Gas Identification Tests',
        body: `- **$\\text{H}_2$:** Burns with a pale blue flame and a **pop** sound.
- **$\\text{CO}_2$:** Turns lime water milky; **no effect** on acidified $\\text{KMnO}_4$ or $\\text{K}_2\\text{Cr}_2\\text{O}_7$.
- **$\\text{SO}_2$:** Suffocating smell; turns acidified $\\text{K}_2\\text{Cr}_2\\text{O}_7$ from **orange to green** and decolourises $\\text{KMnO}_4$.
- **$\\text{NH}_3$:** Pungent smell; turns moist red litmus **blue**; gives **dense white fumes** with conc. $\\text{HCl}$.
- **$\\text{Cl}_2$:** Greenish-yellow gas; turns moist starch-iodide paper **blue-black**.
- **$\\text{H}_2\\text{S}$:** Rotten-egg smell; turns moist lead acetate paper **silvery-black**.`,
      },
      {
        heading: 'Mole Concept, Electrolysis, Metallurgy & Organic',
        body: `- **Mole Concept:** $n = \\frac{\\text{Mass}}{\\text{Molar Mass}} = \\frac{\\text{Volume at STP (L)}}{22.4} = \\frac{N}{6.022 \\times 10^{23}}$; $\\text{Molecular Mass} = 2 \\times \\text{Vapour Density}$.
- **Electrolysis:** **Anode** = Oxidation (anions lose $e^-$); **Cathode** = Reduction (cations gain $e^-$). Lower in electrochemical series discharges first at cathode.
- **Industrial Processes:** **Haber’s** ($\\text{NH}_3$, Fe catalyst, $450^\\circ\\text{C}$, $200\\text{ atm}$); **Ostwald’s** ($\\text{HNO}_3$, Pt catalyst, $800^\\circ\\text{C}$); **Contact** ($\\text{H}_2\\text{SO}_4$, $\\text{V}_2\\text{O}_5$ catalyst); **Hall-Héroult** (Alumina + Cryolite + Fluorspar).
- **Organic Chemistry:** Alkanes ($C_nH_{2n+2}$, substitution); Alkenes ($C_nH_{2n}$, addition, decolourises $\\text{Br}_2$ water); Alkynes ($C_nH_{2n-2}$, ammoniacal $\\text{CuCl}$ gives red ppt).`,
      },
    ],
  },
  {
    key: 'computer',
    tabLabel: 'Computer',
    title: 'Computer Applications (Java)',
    sections: [
      {
        heading: 'OOP Principles, Constructors & Data Types',
        body: `- **4 Pillars of OOP:** **Encapsulation** (wrapping data + methods), **Abstraction** (hiding implementation), **Inheritance** (reusing parent class), **Polymorphism** (method/constructor overloading).
- **Constructors:** Same name as class, no return type (not even \`void\`), called automatically on \`new\`. Types: Default (non-parameterized) and Parameterized.
- **Primitive Sizes:** \`byte\` (1B), \`short\` (2B), \`int\` (4B), \`long\` (8B), \`float\` (4B), \`double\` (8B), \`char\` (2B), \`boolean\`.`,
      },
      {
        heading: 'Essential String, Character & Math Methods',
        body: `- **String:** \`length()\`, \`charAt(i)\`, \`indexOf(ch)\`, \`lastIndexOf(ch)\`, \`substring(start, end)\` (\`end\` exclusive), \`equals()\`, \`equalsIgnoreCase()\`, \`compareTo()\` (0 if equal), \`trim()\`, \`replace(old, new)\`, \`toUpperCase()\`, \`toLowerCase()\`.
- **Character:** \`Character.isLetter(ch)\`, \`isDigit(ch)\`, \`isLetterOrDigit(ch)\`, \`isWhitespace(ch)\`, \`isUpperCase(ch)\`, \`toUpperCase(ch)\`.
- **Math:** \`Math.pow(a, b)\`, \`sqrt(a)\`, \`cbrt(a)\`, \`abs(a)\`, \`round(a)\`, \`ceil(a)\`, \`floor(a)\`, \`max(a, b)\`, \`min(a, b)\`, \`random()\` ($0.0 \\le r < 1.0$).`,
      },
      {
        heading: 'Sorting & Searching Templates',
        body: `\`\`\`java
// Bubble Sort (Ascending)
for (int i = 0; i < n - 1; i++) {
    for (int j = 0; j < n - 1 - i; j++) {
        if (arr[j] > arr[j + 1]) {
            int t = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = t;
        }
    }
}

// Selection Sort (Ascending)
for (int i = 0; i < n - 1; i++) {
    int minIdx = i;
    for (int j = i + 1; j < n; j++) {
        if (arr[j] < arr[minIdx]) minIdx = j;
    }
    int t = arr[i]; arr[i] = arr[minIdx]; arr[minIdx] = t;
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
      {
        heading: 'Section B 15-Mark Program Checklist',
        body: `- Always include \`import java.util.Scanner;\` and close/use \`sc.nextInt()\`, \`sc.nextDouble()\`, \`sc.nextLine()\`.
- Watch out for \`sc.nextLine()\` after \`sc.nextInt()\` — consume the leftover newline first.
- Write a **Variable Description Table** (Variable Name | Data Type | Purpose) after every Section B program for full 2–3 documentation marks.`,
      },
    ],
  },
  {
    key: 'biology',
    tabLabel: 'Biology',
    title: 'Biology High-Yield Revision',
    sections: [
      {
        heading: 'Cell Cycle, Mitosis vs Meiosis & Genetics',
        body: `- **Cell Cycle:** Interphase ($G_1 \\rightarrow S$ [DNA replication] $\\rightarrow G_2$) followed by M-phase (Karyokinesis + Cytokinesis).
- **Mitosis vs Meiosis:** Mitosis produces **2 identical diploid ($2n$)** cells (growth/repair); Meiosis produces **4 haploid ($n$)** gametes (crossing over in Pachytene gives variation).
- **Mendel’s Laws:** Dominance, Segregation, Independent Assortment. Monohybrid $F_2$ ratio: Phenotype **3:1**, Genotype **1:2:1**; Dihybrid $F_2$: **9:3:3:1**.
- **Sex-Linked Inheritance:** Haemophilia & Colour-blindness are X-linked recessive (criss-cross inheritance; males affected with one allele).`,
      },
      {
        heading: 'Plant Physiology (Absorption, Transpiration, Photosynthesis)',
        body: `- **Tonicity:** **Hypotonic** $\\rightarrow$ Endosmosis (Turgid); **Hypertonic** $\\rightarrow$ Exosmosis (Flaccid/Plasmolysed); **Isotonic** $\\rightarrow$ No net movement.
- **Transpiration:** Measured by **Ganong’s Potometer** (measures water uptake, not exact transpiration). Increases with wind, light, temp; decreases with high humidity.
- **Photosynthesis:** $6\\text{CO}_2 + 12\\text{H}_2\\text{O} \\xrightarrow{\\text{Light, Chlorophyll}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 + 6\\text{H}_2\\text{O}$. Light reaction (Grana) produces ATP, NADPH, $\\text{O}_2$ (photolysis); Dark reaction / Calvin cycle (Stroma) fixes $\\text{CO}_2$.
- **Plant Hormones:** **Auxins** (apical dominance, phototropism); **Gibberellins** (stem elongation); **Cytokinins** (cell division); **Ethylene** (fruit ripening); **ABA** (stress/stomatal closure).`,
      },
      {
        heading: 'Circulatory, Excretory & Nervous Systems',
        body: `- **Heart:** **Tricuspid** (RA $\\rightarrow$ RV), **Bicuspid/Mitral** (LA $\\rightarrow$ LV), **Semilunar** (ventricles $\\rightarrow$ arteries). Pacemaker = **SA Node**. Lub = AV valves close; Dub = Semilunar valves close.
- **Nephron (Urine Formation):** 1. **Ultrafiltration** (Glomerulus $\\rightarrow$ Bowman’s capsule); 2. **Selective Reabsorption** (PCT/Loop of Henle); 3. **Tubular Secretion** (DCT).
- **Brain:** **Cerebrum** (intelligence/memory), **Cerebellum** (balance/posture), **Medulla Oblongata** (involuntary heart/breathing).
- **Eye Defects:** **Myopia** (near-sighted, image in front of retina $\\rightarrow$ **Concave lens**); **Hypermetropia** (far-sighted, image behind retina $\\rightarrow$ **Convex lens**).`,
      },
      {
        heading: 'Endocrine Glands, Reproduction & Pollution',
        body: `- **Key Hormones & Disorders:** **GH** (Pituitary: Dwarfism/Gigantism); **Thyroxine** (Thyroid: Simple goitre, Cretinism, Myxoedema); **Insulin** ($\beta$-cells of Pancreas: Diabetes mellitus); **Adrenaline** (Fight-or-flight); **ADH** (Diabetes insipidus if deficient).
- **Reproduction:** Fertilisation occurs in **Oviduct (Fallopian tube)**; Implantation in **Uterus**; **Placenta** exchanges nutrients/$\text{O}_2$/wastes and acts as an endocrine gland.
- **Pollution:** **Greenhouse gases** ($\\text{CO}_2, \\text{CH}_4, \\text{CFCs}$); **Ozone depletion** (CFCs); **Acid rain** ($\\text{SO}_2, \\text{NO}_2$).`,
      },
    ],
  },
  {
    key: 'eng-lit',
    tabLabel: 'Eng. Literature',
    title: 'English Literature Revision Guide',
    sections: [
      {
        heading: 'Julius Caesar (Acts III–V) — Core Moments',
        body: `- **Act III, Scene 1 (Assassination):** Caesar ignores Artemidorus and the Soothsayer; *"Et tu, Brute!"* marks his betrayal. Antony requests to speak at Caesar’s funeral.
- **Act III, Scene 2 (Funeral Speeches):** Brutus appeals to **reason/prose** (*"not that I loved Caesar less, but that I loved Rome more"*); Antony uses **emotion/verse, irony, repetition** (*"Brutus is an honourable man"*), Caesar’s will, and his bloody mantle to incite mutiny.
- **Act IV (Triumvirate & Tent Scene):** Antony, Octavius & Lepidus proscribe enemies. Brutus & Cassius quarrel over corruption and Portia’s death, then reconcile; Caesar’s ghost warns Brutus (*"Thou shalt see me at Philippi"*).
- **Act V (Battle of Philippi):** Cassius dies on a misreport by Pindarus; Brutus dies honourably on his sword; Antony calls him *"the noblest Roman of them all"*.`,
      },
      {
        heading: 'Treasure Chest — Short Stories & Poems Strategy',
        body: `- **Short Stories:** Focus on **turning points**, **character contrasts**, **irony**, and **title justification** rather than retelling the plot.
- **Poems:** Identify **poetic devices** accurately — **Simile** (*like/as*), **Metaphor** (direct comparison), **Personification**, **Alliteration**, **Visual/Auditory Imagery**, **Enjambment**, and **Rhyme Scheme**.
- **Themes to Highlight:** Empathy, resilience, hubris vs humility, nature vs human ambition, and social commentary.`,
      },
      {
        heading: 'CISCE Answer-Writing Formula (RTC & 16-Mark)',
        body: `- **Reference to Context (3–4 marks):** Answer strictly what is asked in sub-parts; embed **short exact quotes** (2–5 words) from the text.
- **Long Answers (16 marks):** Follow **P.E.E.** — **Point** (clear claim), **Evidence** (quote/specific incident), **Explanation** (why it matters to character or theme).
- **Avoid:** Mere plot summary, anachronistic modern slang, and misattributing speeches.`,
      },
    ],
  },
  {
    key: 'eng-lang',
    tabLabel: 'Eng. Language',
    title: 'English Language Formats & Grammar',
    sections: [
      {
        heading: 'Composition (300–350 Words, 20 Marks)',
        body: `- **Types:** Narrative, Descriptive, Argumentative (take a clear **for** or **against** stance in paragraph 1), Short Story (must have plot, characters, climax, resolution), Picture Composition.
- **Structure:** Hook opening $\\rightarrow$ 2–3 focused body paragraphs with sensory/concrete details $\\rightarrow$ crisp conclusion.
- **Never:** Exceed 400 words or write a generic moral-essay for a picture prompt without linking directly to the image.`,
      },
      {
        heading: 'Formal & Informal Letter Formats (10 Marks)',
        body: `- **Formal Letter (Block Format, Left-Aligned):**
  1. Sender’s Address (2–3 lines)
  2. Date (e.g., *15th March, 2026*)
  3. Receiver’s Designation & Address
  4. Salutation (*Dear Sir / Dear Madam,*)
  5. Subject (concise, 1 line)
  6. Body (Opening purpose, Details, Action requested)
  7. Subscription (*Yours faithfully,* + Full Name)
- **Informal Letter:** Sender’s Address $\\rightarrow$ Date $\\rightarrow$ Salutation (*Dear [First Name],*) $\\rightarrow$ Warm Body $\\rightarrow$ *Yours lovingly / Yours affectionately,* + First Name only.`,
      },
      {
        heading: 'Notice & Email Writing (5 + 5 Marks)',
        body: `- **Notice:** Catchy Title (2–4 words) $\\rightarrow$ Event Name $\\rightarrow$ **Date** $\\rightarrow$ **Time** $\\rightarrow$ **Venue** $\\rightarrow$ Target Audience + Contact/Registration deadline (in a box).
- **Email:** **To:** valid email ID $\\rightarrow$ **Subject:** clear purpose $\\rightarrow$ **Salutation** (*Dear Sir/Madam,*) $\\rightarrow$ Opening + Details + Closing $\\rightarrow$ **Sign-off** (*Yours faithfully,* + Name & Designation).`,
      },
      {
        heading: 'High-Yield Grammar Transformations',
        body: `- **\`No sooner ... than\`:** Always use **\`than\`** (never \`when\`) + inverted verb (*No sooner **did** the bell ring **than**...* / *No sooner **had** he left **than**...*).
- **\`Hardly / Scarcely ... when\`:** Always pair with **\`when\`** (*Hardly had she arrived when...*).
- **\`Too ... to\` $\\leftrightarrow$ \`So ... that\`:** *He is too weak to walk* $\\leftrightarrow$ *He is so weak that he cannot walk*.
- **\`Unless\` $\\leftrightarrow$ \`If ... not\`:** Never use \`not\` inside an \`Unless\` clause (*Unless you work hard, you will fail*).
- **Prepositions:** *Complain **of** (illness) / **against** (person)*; *Agree **with** (person) / **to** (proposal)*; *Differ **from** (unlike) / **with** (disagree)*; *Prefer A **to** B*.`,
      },
    ],
  },
  {
    key: 'history',
    tabLabel: 'History & Civics',
    title: 'History & Civics Key Facts',
    sections: [
      {
        heading: 'Civics — Union Parliament & Executive',
        body: `- **Lok Sabha vs Rajya Sabha:** LS = max **550** (530 states + 20 UTs), term 5 yrs, min age **25**; RS = max **250** (238 elected + 12 nominated), permanent house (1/3rd retire every 2 yrs), min age **30**, Vice-President is ex-officio Chairman.
- **Special Powers:** **Money Bills** can be introduced *only* in Lok Sabha (RS can delay max **14 days**); **No-Confidence Motion** moves *only* in Lok Sabha.
- **President & PM:** President is elected by Electoral College (elected MPs + elected MLAs); Emergency powers: National (Art. 352), State/President’s Rule (Art. 356), Financial (Art. 360). PM is head of government and link between Cabinet and President.`,
      },
      {
        heading: 'Civics — Supreme Court & High Courts',
        body: `- **Jurisdiction:** **Original** (Centre-State / Inter-State disputes, Fundamental Rights); **Appellate** (Constitutional, Civil, Criminal); **Advisory** (Art. 143, President seeks opinion, not binding); **Judicial Review** (strike down unconstitutional laws).
- **5 Writs:** **Habeas Corpus** (produce detained body), **Mandamus** (command public official to perform duty), **Prohibition** (stop lower court exceeding jurisdiction), **Certiorari** (quash order/transfer case), **Quo Warranto** (challenge illegal holding of public office).`,
      },
      {
        heading: 'Indian National Movement (1857–1947)',
        body: `- **1857 Revolt:** Immediate cause = greased cartridges; Political = Doctrine of Lapse; Aftermath = Queen’s Proclamation (1858), Crown rule begins.
- **Early vs Assertive Nationalists:** Early (Dadabhai Naoroji, Gokhale — petitions, constitutional means); Assertive (Lal-Bal-Pal — Swadeshi, Boycott, National Education, Swaraj).
- **Gandhian Era:** **Non-Cooperation (1920)** (Khilafat, Rowlatt, Jallianwala Bagh; withdrawn after Chauri Chaura 1922); **Civil Disobedience (1930)** (Dandi March/Salt Satyagraha, Gandhi-Irwin Pact); **Quit India (1942)** (*"Do or Die"*).
- **Subhas Chandra Bose & Independence:** Forward Bloc (1939), **INA** (*"Delhi Chalo"*), Mountbatten Plan (1947) $\\rightarrow$ Indian Independence Act 1947.`,
      },
      {
        heading: 'Contemporary World (Wars, UN & NAM)',
        body: `- **WWI (1914–18):** Immediate cause = assassination of Archduke Franz Ferdinand at Sarajevo; ended with **Treaty of Versailles** (1919) & League of Nations.
- **WWII (1939–45):** Rise of Fascism (Mussolini) & Nazism (Hitler); immediate cause = invasion of Poland (1939); Cold War & **UN** (24 Oct 1945) followed.
- **UN Principal Organs:** **General Assembly**, **Security Council** (15 members: 5 permanent with veto — USA, UK, France, Russia, China), **ICJ** (The Hague, 15 judges). Agencies: **UNICEF** (children), **WHO** (health), **UNESCO** (education/culture).
- **NAM:** Founders = **Nehru, Nasser, Tito** (Bandung 1955, Belgrade 1961); Panchsheel principles.`,
      },
    ],
  },
  {
    key: 'geography',
    tabLabel: 'Geography',
    title: 'Geography & Map/Toposheet Guide',
    sections: [
      {
        heading: 'Toposheet Interpretation (Part I — Compulsory)',
        body: `- **Grid References:** Always **Eastings first, Northings second** (4-figure = square; 6-figure = exact point).
- **Scale & Distance:** $1:50,000$ means $2\\text{ cm} = 1\\text{ km}$. Measure curved road/river with thread, then convert using scale.
- **Drainage Patterns:** **Dendritic** (tree-like, uniform rock); **Trellis** (rectangular, alternating hard/soft rock); **Radial** (flowing outward from conical hill).
- **Settlements & Contours:** **Nucleated** (clustered near water/roads), **Dispersed** (hilly/forest), **Linear** (along roads/rivers). Closely spaced contours = **steep slope**; widely spaced = **gentle slope**.`,
      },
      {
        heading: 'Climate, Soils & Natural Vegetation of India',
        body: `- **Climate:** **SW Monsoon** (June–Sept, Arabian Sea & Bay of Bengal branches); **Retreating Monsoon** (Oct–Nov, October Heat, Coromandel coast rain); **Western Disturbances** (winter rain in Punjab/Haryana, good for Rabi/Wheat); **Kalbaisakhi** (Bengal/Assam), **Mango Showers** (Kerala/Karnataka).
- **Soils:** **Alluvial** (Indo-Gangetic plain, fertile, potash-rich); **Black/Regur** (Deccan trap, moisture-retentive, cotton); **Red** (iron oxide, porous); **Laterite** (leaching in heavy rain, acidic, tea/coffee/cashew).
- **Vegetation:** **Tropical Evergreen** (>200 cm rain, mahogany/rosewood); **Tropical Deciduous/Monsoon** (100–200 cm, teak/sal — most widespread); **Thorn/Desert** (<50 cm, babool/kikar); **Littoral/Mangrove** (Sundari in Ganga delta).`,
      },
      {
        heading: 'Water, Minerals, Agriculture & Industries',
        body: `- **Water Conservation:** Rainwater harvesting (Johads, Kunds, Rooftop harvesting); Tank irrigation (South India), Canal & Tubewell irrigation (Northern Plains).
- **Minerals:** **Iron Ore** (Singhbhum, Mayurbhanj, Bailadila); **Coal** (Jharia, Raniganj); **Petroleum** (Mumbai High, Digboi).
- **Crops:** **Kharif** (June–Oct: Rice, Cotton, Jute); **Rabi** (Oct–March: Wheat, Mustard, Gram); **Zaid** (Summer: Watermelon, Cucumber).
- **Industries & Waste:** **TISCO** (Jamshedpur), **Bhilai/Rourkela**; **Waste Management:** 3Rs (Reduce, Reuse, Recycle), Segregation, Composting, Sanitary Landfill vs Incineration.`,
      },
    ],
  },
  {
    key: 'economics',
    tabLabel: 'Economics',
    title: 'Economics Key Concepts & Formulas',
    sections: [
      {
        heading: 'Factors of Production',
        body: `- **Land:** Free gift of nature, fixed supply, immobile, passive factor.
- **Labour:** Human effort (mental/physical), perishable (cannot be stored), mobile, active factor. Division of labour increases efficiency.
- **Capital:** Produced means of production; **Capital Formation** depends on savings, mobilization of savings, and investment.
- **Entrepreneur:** Risk-bearer, innovator, organizer; reward = **Profit** (residual income, can be negative).`,
      },
      {
        heading: 'Theory of Demand, Supply & Elasticity',
        body: `- **Law of Demand:** Ceteris paribus, price $\\uparrow \\implies$ quantity demanded $\\downarrow$ (inverse relationship). Exceptions: **Giffen goods**, **Veblen/Prestige goods**, expectations of future price rise, necessities.
- **Price Elasticity of Demand:** $E_d = \\frac{\\%\\text{ change in Quantity Demanded}}{\\%\\text{ change in Price}} = \\frac{\\Delta Q}{\\Delta P} \\cdot \\frac{P}{Q}$.
  - $E_d > 1$: Elastic (luxuries); $E_d < 1$: Inelastic (necessities); $E_d = 1$: Unitary; $E_d = \\infty$: Perfectly elastic; $E_d = 0$: Perfectly inelastic.
- **Law of Supply:** Price $\\uparrow \\implies$ quantity supplied $\\uparrow$ (direct relationship).`,
      },
      {
        heading: 'Money, Banking & Public Finance',
        body: `- **Functions of Money:** Primary (Medium of exchange, Measure of value); Secondary (Store of value, Standard of deferred payments).
- **Commercial Banks vs Central Bank (RBI):** Commercial banks accept deposits & create credit; **RBI** issues currency, acts as Banker’s Bank & Lender of Last Resort, and controls credit via **Repo Rate, CRR, SLR, Open Market Operations**.
- **Public Finance:** **Direct Tax** (burden cannot be shifted — Income Tax); **Indirect Tax** (burden shifted — **GST**). **Fiscal Deficit** = Total Expenditure $-$ Total Receipts (excluding borrowings).`,
      },
      {
        heading: 'Inflation & Consumer Awareness',
        body: `- **Inflation:** **Demand-pull** (too much money chasing too few goods) vs **Cost-push** (rising wages/raw material costs). Hurts fixed-income earners/creditors; benefits debtors/producers in short run.
- **Consumer Rights (COPRA):** Right to Safety, Right to be Informed, Right to Choose, Right to be Heard, Right to Seek Redressal, Right to Consumer Education.
- **Quality Marks:** **ISI** (industrial/electrical goods), **AGMARK** (agricultural products), **FSSAI** (food safety), **HALLMARK** (precious metals), **ECO-MARK** (eco-friendly products).`,
      },
    ],
  },
];
