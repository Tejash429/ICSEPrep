-- ICSEPrep Seed Data (Idempotent)
-- Run this in Supabase SQL Editor after 0001_initial_schema.sql

-- 1. Subjects (10 ICSE Class 10 Subjects)
insert into public.subjects (slug, name, short_code, description, syllabus_notes, is_active, display_order)
values
  ('mathematics', 'Mathematics', 'MATH', 'Commercial Maths, Algebra, Geometry, Trigonometry, Mensuration & Statistics.', 'Pre-2021 papers include Matrices multiplication edge cases and older Locus constructions removed in recent CISCE syllabi.', true, 1),
  ('physics', 'Physics', 'PHY', 'Force, Work & Energy, Light, Sound, Electricity, Magnetism & Modern Physics.', 'Check sign conventions for lenses and mirrors; Radioactivity decay equations follow current CISCE guidelines.', true, 2),
  ('chemistry', 'Chemistry', 'CHEM', 'Periodic Table, Chemical Bonding, Acids/Bases/Salts, Mole Concept & Organic Chemistry.', 'Focus on exact precipitate colors, balanced equations, and IUPAC nomenclature.', true, 3),
  ('computer-applications', 'Computer Applications', 'COMP', 'Java OOP, Class & Objects, Constructors, Arrays, String Handling & Library Methods.', 'Every 15-mark Section B program requires a Variable Description Table for full credit.', true, 4),
  ('biology', 'Biology', 'BIO', 'Cell Cycle, Genetics, Plant Physiology, Human Anatomy & Pollution.', null, true, 5),
  ('english-literature', 'English Literature', 'LIT', 'Drama (Julius Caesar), Treasure Chest Short Stories & Poems.', 'Current CISCE syllabus covers Julius Caesar (Acts III–V) and Treasure Chest.', true, 6),
  ('english-language', 'English Language', 'LANG', 'Composition, Formal/Informal Letters, Notice & Email, Comprehension & Grammar.', 'Organized by writing format & grammar skill rather than chapters.', true, 7),
  ('history-civics', 'History & Civics', 'HIST', 'Union Parliament, Executive, Judiciary, Indian National Movement & Contemporary World.', null, true, 8),
  ('geography', 'Geography', 'GEOG', 'Toposheet Interpretation, Map of India, Climate, Soils, Water, Transport & Waste.', 'Part I (30 marks) is compulsory: Topographical Map + Map of India.', true, 9),
  ('economics', 'Economics', 'ECON', 'Productive Mechanism, Theory of Demand & Supply, Banking, Inflation & Consumer Awareness.', null, true, 10)
on conflict (slug) do update set
  name = excluded.name,
  short_code = excluded.short_code,
  description = excluded.description,
  syllabus_notes = excluded.syllabus_notes,
  is_active = excluded.is_active,
  display_order = excluded.display_order;

-- 2. Units / Chapters for Core Subjects
with s as (select id, slug from public.subjects)
insert into public.units (subject_id, slug, name, unit_type, order_index, weightage_min, weightage_max, is_removed_from_syllabus)
values
  -- Mathematics (22 chapters aligned with CISCE Class X / Selina Concise syllabus)
  ((select id from s where slug = 'mathematics'), 'gst', 'Goods and Services Tax (GST)', 'chapter', 1, 4, 6, false),
  ((select id from s where slug = 'mathematics'), 'banking', 'Banking (Recurring Deposit Accounts)', 'chapter', 2, 3, 4, false),
  ((select id from s where slug = 'mathematics'), 'shares-dividends', 'Shares and Dividends', 'chapter', 3, 4, 6, false),
  ((select id from s where slug = 'mathematics'), 'linear-inequations', 'Linear Inequations', 'chapter', 4, 3, 4, false),
  ((select id from s where slug = 'mathematics'), 'quadratic-equations', 'Quadratic Equations', 'chapter', 5, 6, 8, false),
  ((select id from s where slug = 'mathematics'), 'ratio-proportion', 'Ratio and Proportion', 'chapter', 6, 4, 6, false),
  ((select id from s where slug = 'mathematics'), 'factorisation', 'Remainder and Factor Theorems', 'chapter', 7, 3, 4, false),
  ((select id from s where slug = 'mathematics'), 'matrices', 'Matrices', 'chapter', 8, 4, 6, false),
  ((select id from s where slug = 'mathematics'), 'ap-gp', 'Arithmetic and Geometric Progressions (AP & GP)', 'chapter', 9, 6, 8, false),
  ((select id from s where slug = 'mathematics'), 'reflection', 'Coordinate Geometry: Reflection', 'chapter', 10, 3, 4, false),
  ((select id from s where slug = 'mathematics'), 'section-midpoint-formula', 'Section and Mid-Point Formula', 'chapter', 11, 3, 4, false),
  ((select id from s where slug = 'mathematics'), 'equation-of-line', 'Equation of a Straight Line', 'chapter', 12, 4, 6, false),
  ((select id from s where slug = 'mathematics'), 'similarity', 'Similarity (Triangles & Size Transformation)', 'chapter', 13, 6, 8, false),
  ((select id from s where slug = 'mathematics'), 'loci', 'Loci (Locus and its Constructions)', 'chapter', 14, 3, 4, false),
  ((select id from s where slug = 'mathematics'), 'circles', 'Circles (Angle & Cyclic Properties)', 'chapter', 15, 6, 8, false),
  ((select id from s where slug = 'mathematics'), 'tangents-chords', 'Tangents and Intersecting Chords', 'chapter', 16, 4, 6, false),
  ((select id from s where slug = 'mathematics'), 'constructions', 'Constructions (Tangents, Circumcircle & Incircle)', 'chapter', 17, 3, 4, false),
  ((select id from s where slug = 'mathematics'), 'mensuration', 'Mensuration (Cylinder, Cone and Sphere)', 'chapter', 18, 8, 10, false),
  ((select id from s where slug = 'mathematics'), 'trigonometry', 'Trigonometrical Identities & Tables', 'chapter', 19, 6, 8, false),
  ((select id from s where slug = 'mathematics'), 'heights-distances', 'Heights and Distances', 'chapter', 20, 4, 6, false),
  ((select id from s where slug = 'mathematics'), 'statistics', 'Measures of Central Tendency (Mean, Median, Mode, Ogive)', 'chapter', 21, 8, 10, false),
  ((select id from s where slug = 'mathematics'), 'probability', 'Probability', 'chapter', 22, 3, 4, false),

  -- Physics
  ((select id from s where slug = 'physics'), 'force-work-power', 'Force, Work, Energy & Power', 'chapter', 1, 12, 15, false),
  ((select id from s where slug = 'physics'), 'light-refraction-lenses', 'Light (Refraction, Lenses & Spectrum)', 'chapter', 2, 14, 18, false),
  ((select id from s where slug = 'physics'), 'sound', 'Sound', 'chapter', 3, 6, 8, false),
  ((select id from s where slug = 'physics'), 'electricity-magnetism', 'Current Electricity & Electromagnetism', 'chapter', 4, 16, 20, false),
  ((select id from s where slug = 'physics'), 'calorimetry', 'Calorimetry', 'chapter', 5, 8, 10, false),
  ((select id from s where slug = 'physics'), 'radioactivity', 'Radioactivity', 'chapter', 6, 6, 8, false),

  -- Chemistry
  ((select id from s where slug = 'chemistry'), 'periodic-table-bonding', 'Periodic Properties & Chemical Bonding', 'chapter', 1, 10, 12, false),
  ((select id from s where slug = 'chemistry'), 'acids-bases-salts', 'Acids, Bases, Salts & Analytical Chemistry', 'chapter', 2, 12, 15, false),
  ((select id from s where slug = 'chemistry'), 'mole-concept', 'Mole Concept & Stoichiometry', 'chapter', 3, 8, 10, false),
  ((select id from s where slug = 'chemistry'), 'electrolysis', 'Electrolysis', 'chapter', 4, 8, 10, false),
  ((select id from s where slug = 'chemistry'), 'study-of-compounds', 'Study of Compounds (HCl, NH3, HNO3, H2SO4)', 'chapter', 5, 16, 20, false),
  ((select id from s where slug = 'chemistry'), 'organic-chemistry', 'Organic Chemistry', 'chapter', 6, 10, 14, false),

  -- Computer Applications
  ((select id from s where slug = 'computer-applications'), 'oop-class-constructors', 'OOP Concepts, Class & Constructors', 'chapter', 1, 18, 22, false),
  ((select id from s where slug = 'computer-applications'), 'user-defined-methods', 'User-Defined Methods & Overloading', 'chapter', 2, 15, 18, false),
  ((select id from s where slug = 'computer-applications'), 'arrays', 'Arrays (Single & Double Dimensional)', 'chapter', 3, 20, 25, false),
  ((select id from s where slug = 'computer-applications'), 'string-handling', 'String Handling & Library Classes', 'chapter', 4, 20, 25, false),
  ((select id from s where slug = 'computer-applications'), 'encapsulation-iteration', 'Loops, Conditionals & Encapsulation', 'chapter', 5, 12, 15, false),

  -- Biology
  ((select id from s where slug = 'biology'), 'cell-cycle-genetics', 'Cell Cycle, Cell Division & Genetics', 'chapter', 1, 12, 15, false),
  ((select id from s where slug = 'biology'), 'plant-physiology', 'Plant Physiology (Absorption, Transpiration, Photosynthesis)', 'chapter', 2, 18, 22, false),
  ((select id from s where slug = 'biology'), 'human-anatomy', 'Human Anatomy & Physiology (Circulatory, Excretory, Nervous)', 'chapter', 3, 30, 35, false),
  ((select id from s where slug = 'biology'), 'endocrine-reproductive', 'Endocrine & Reproductive Systems', 'chapter', 4, 12, 15, false),
  ((select id from s where slug = 'biology'), 'population-pollution', 'Human Evolution, Population & Pollution', 'chapter', 5, 8, 10, false),

  -- English Literature
  ((select id from s where slug = 'english-literature'), 'julius-caesar', 'Drama: Julius Caesar (Acts III–V)', 'section', 1, 32, 36, false),
  ((select id from s where slug = 'english-literature'), 'treasure-chest-prose', 'Treasure Chest: Short Stories', 'section', 2, 22, 26, false),
  ((select id from s where slug = 'english-literature'), 'treasure-chest-poetry', 'Treasure Chest: Poems', 'section', 3, 22, 26, false),

  -- English Language
  ((select id from s where slug = 'english-language'), 'composition', 'Composition (Essay Writing)', 'skill', 1, 20, 20, false),
  ((select id from s where slug = 'english-language'), 'letter-writing', 'Formal & Informal Letters', 'skill', 2, 10, 10, false),
  ((select id from s where slug = 'english-language'), 'notice-email', 'Notice & Email Writing', 'skill', 3, 10, 10, false),
  ((select id from s where slug = 'english-language'), 'comprehension', 'Unseen Comprehension & Precis', 'skill', 4, 20, 20, false),
  ((select id from s where slug = 'english-language'), 'functional-grammar', 'Functional Grammar (Tenses, Prepositions, Transformation)', 'skill', 5, 20, 20, false),

  -- History & Civics
  ((select id from s where slug = 'history-civics'), 'union-parliament-executive', 'Civics: Union Parliament & Executive', 'chapter', 1, 18, 22, false),
  ((select id from s where slug = 'history-civics'), 'judiciary', 'Civics: Supreme Court & High Courts', 'chapter', 2, 8, 10, false),
  ((select id from s where slug = 'history-civics'), 'indian-national-movement', 'Indian National Movement (1857–1947)', 'chapter', 3, 28, 32, false),
  ((select id from s where slug = 'history-civics'), 'contemporary-world', 'Contemporary World (World Wars, UN & NAM)', 'chapter', 4, 18, 22, false),

  -- Geography
  ((select id from s where slug = 'geography'), 'toposheet', 'Topographical Map Interpretation', 'skill', 1, 10, 10, false),
  ((select id from s where slug = 'geography'), 'map-of-india', 'Map of India', 'skill', 2, 10, 10, false),
  ((select id from s where slug = 'geography'), 'climate-soils-vegetation', 'Climate, Soils & Natural Vegetation', 'chapter', 3, 20, 30, false),
  ((select id from s where slug = 'geography'), 'water-minerals-agriculture', 'Water Resources, Minerals & Agriculture', 'chapter', 4, 20, 30, false),
  ((select id from s where slug = 'geography'), 'industries-transport-waste', 'Manufacturing Industries, Transport & Waste Management', 'chapter', 5, 20, 30, false),

  -- Economics
  ((select id from s where slug = 'economics'), 'productive-mechanism', 'The Productive Mechanism (Factors of Production)', 'chapter', 1, 14, 18, false),
  ((select id from s where slug = 'economics'), 'demand-supply', 'Theory of Demand & Supply', 'chapter', 2, 18, 22, false),
  ((select id from s where slug = 'economics'), 'market-banking', 'Market Forms & Banking in India', 'chapter', 3, 18, 22, false),
  ((select id from s where slug = 'economics'), 'public-finance-inflation', 'Public Finance & Inflation', 'chapter', 4, 16, 20, false),
  ((select id from s where slug = 'economics'), 'consumer-awareness', 'Consumer Awareness', 'chapter', 5, 8, 12, false)
on conflict (subject_id, slug) do update set
  name = excluded.name,
  unit_type = excluded.unit_type,
  order_index = excluded.order_index,
  weightage_min = excluded.weightage_min,
  weightage_max = excluded.weightage_max;

-- 3. Papers (2016–2026 + Specimen + 2022 Sem 1/2) for the 4 active subjects
with active_subjects as (
  select id from public.subjects where is_active = true
),
paper_templates (year, paper_type, title, has_marking_scheme, has_solutions, syllabus_warning) as (
  values
    (2027, 'specimen', '2027 Official Specimen Paper', true, true, null),
    (2026, 'board', '2026 ICSE Board Paper', true, true, null),
    (2025, 'board', '2025 ICSE Board Paper', true, true, null),
    (2024, 'board', '2024 ICSE Board Paper', true, true, null),
    (2023, 'board', '2023 ICSE Board Paper', true, true, null),
    (2020, 'board', '2020 ICSE Board Paper', true, true, 'Pre-2021 syllabus: check out-of-syllabus tags.'),
    (2019, 'board', '2019 ICSE Board Paper', true, false, 'Pre-2021 syllabus: check out-of-syllabus tags.'),
    (2018, 'board', '2018 ICSE Board Paper', true, false, 'Pre-2021 syllabus: check out-of-syllabus tags.'),
    (2017, 'board', '2017 ICSE Board Paper', false, false, 'Pre-2021 syllabus: check out-of-syllabus tags.'),
    (2016, 'board', '2016 ICSE Board Paper', false, false, 'Pre-2021 syllabus: check out-of-syllabus tags.')
)
insert into public.papers (subject_id, year, paper_type, title, has_marking_scheme, has_solutions, syllabus_warning)
select s.id, t.year, t.paper_type, t.title, t.has_marking_scheme, t.has_solutions, t.syllabus_warning
from active_subjects s
cross join paper_templates t
on conflict (subject_id, year, paper_type) do nothing;

-- Remove 2026 specimen (superseded by 2027 specimen) and 2021/2022 (no papers available)
delete from public.papers
where (year = 2026 and paper_type = 'specimen')
   or year in (2021, 2022);

-- 4. Sample Structured Questions (so Chapter Bank, Global Search & MCQ Sprint work immediately)
do $seed$
declare
  p_math_2025 uuid;
  p_phy_2025 uuid;
  p_chem_2024 uuid;
  p_comp_2025 uuid;
  u_banking uuid;
  u_trig uuid;
  u_light uuid;
  u_elec uuid;
  u_electrolysis uuid;
  u_arrays uuid;
  q_id uuid;
begin
  select p.id into p_math_2025 from public.papers p join public.subjects s on s.id = p.subject_id where s.slug = 'mathematics' and p.year = 2025 and p.paper_type = 'board';
  select p.id into p_phy_2025 from public.papers p join public.subjects s on s.id = p.subject_id where s.slug = 'physics' and p.year = 2025 and p.paper_type = 'board';
  select p.id into p_chem_2024 from public.papers p join public.subjects s on s.id = p.subject_id where s.slug = 'chemistry' and p.year = 2024 and p.paper_type = 'board';
  select p.id into p_comp_2025 from public.papers p join public.subjects s on s.id = p.subject_id where s.slug = 'computer-applications' and p.year = 2025 and p.paper_type = 'board';

  select u.id into u_banking from public.units u join public.subjects s on s.id = u.subject_id where s.slug = 'mathematics' and u.slug = 'banking';
  select u.id into u_trig from public.units u join public.subjects s on s.id = u.subject_id where s.slug = 'mathematics' and u.slug = 'trigonometry';
  select u.id into u_light from public.units u join public.subjects s on s.id = u.subject_id where s.slug = 'physics' and u.slug = 'light-refraction-lenses';
  select u.id into u_elec from public.units u join public.subjects s on s.id = u.subject_id where s.slug = 'physics' and u.slug = 'electricity-magnetism';
  select u.id into u_electrolysis from public.units u join public.subjects s on s.id = u.subject_id where s.slug = 'chemistry' and u.slug = 'electrolysis';
  select u.id into u_arrays from public.units u join public.subjects s on s.id = u.subject_id where s.slug = 'computer-applications' and u.slug = 'arrays';

  -- Sample 1: Maths Banking
  if not exists (select 1 from public.questions where paper_id = p_math_2025 and question_number = 'Q2(a)') then
    insert into public.questions (paper_id, unit_id, question_number, section, question_type, marks, question_markdown, solution_markdown, marking_breakdown, examiner_trap_note, topic_tags)
    values (
      p_math_2025, u_banking, 'Q2(a)', 'A', 'numerical', 4,
      'Rohan deposits ₹1,200 per month in a **Recurring Deposit** account for 2 years. If he receives ₹31,200 at the time of maturity, find the rate of interest per annum.',
      'Given $P = 1200$, $n = 2 \\times 12 = 24$ months, Maturity Value $MV = 31200$.\n\n$$MV = P \\cdot n + P \\cdot \\frac{n(n+1)}{2 \\times 12} \\cdot \\frac{r}{100}$$\n\n$$31200 = 28800 + 1200 \\cdot \\frac{24 \\times 25}{24} \\cdot \\frac{r}{100} = 28800 + 300r$$\n\n$$300r = 2400 \\implies r = 8\\% \\text{ p.a.}$$',
      '[{"step":"Correct formula & n = 24 months substitution","marks":1},{"step":"Interest calculation (I = 2400)","marks":1},{"step":"Algebraic simplification","marks":1},{"step":"Final rate r = 8% p.a. with unit","marks":1}]'::jsonb,
      'Students often substitute n = 2 years instead of 24 months in the Recurring Deposit formula.',
      array['Recurring Deposit', 'Banking', 'Interest']
    );
  end if;

  -- Sample 2: Maths Trigonometry MCQ
  if not exists (select 1 from public.questions where paper_id = p_math_2025 and question_number = 'Q1(iii)') then
    insert into public.questions (paper_id, unit_id, question_number, section, question_type, marks, question_markdown, solution_markdown, marking_breakdown, examiner_trap_note, topic_tags)
    values (
      p_math_2025, u_trig, 'Q1(iii)', 'A', 'mcq', 1,
      'If $\\sec\\theta + \\tan\\theta = p$, then $\\sec\\theta - \\tan\\theta$ is equal to:',
      'Using the identity $\\sec^2\\theta - \\tan^2\\theta = 1$, we factor $(\\sec\\theta + \\tan\\theta)(\\sec\\theta - \\tan\\theta) = 1$, so $\\sec\\theta - \\tan\\theta = \\frac{1}{p}$.',
      '[{"step":"Correct option (B) 1/p","marks":1}]'::jsonb,
      'Do not confuse $\\sec^2\\theta - \\tan^2\\theta = 1$ with $\\tan^2\\theta - \\sec^2\\theta = 1$.',
      array['Trigonometry', 'Identities']
    ) returning id into q_id;

    insert into public.mcq_options (question_id, label, option_text, is_correct, explanation) values
      (q_id, 'A', '$p^2$', false, 'Squaring gives $\\sec^2\\theta + \\tan^2\\theta + 2\\sec\\theta\\tan\\theta$, not the difference.'),
      (q_id, 'B', '$\\frac{1}{p}$', true, 'Since $\\sec^2\\theta - \\tan^2\\theta = 1$, $(\\sec\\theta + \\tan\\theta)(\\sec\\theta - \\tan\\theta) = 1$.'),
      (q_id, 'C', '$-p$', false, 'Reciprocal, not additive inverse.'),
      (q_id, 'D', '$1 - p$', false, 'Algebraic difference is not valid here.');
  end if;

  -- Sample 3: Physics Light MCQ
  if not exists (select 1 from public.questions where paper_id = p_phy_2025 and question_number = 'Q1(ii)') then
    insert into public.questions (paper_id, unit_id, question_number, section, question_type, marks, question_markdown, solution_markdown, marking_breakdown, examiner_trap_note, topic_tags)
    values (
      p_phy_2025, u_light, 'Q1(ii)', 'A', 'mcq', 1,
      'A convex lens forms a real, inverted, and magnified image of an object when the object is placed:',
      'For a convex lens, placing the object between $F_1$ and $2F_1$ produces a real, inverted, and magnified image beyond $2F_2$.',
      '[{"step":"Correct option (C)","marks":1}]'::jsonb,
      'Between F and O produces a virtual, erect, magnified image—read "real" carefully!',
      array['Convex Lens', 'Refraction', 'Ray Diagram']
    ) returning id into q_id;

    insert into public.mcq_options (question_id, label, option_text, is_correct, explanation) values
      (q_id, 'A', 'At $2F_1$', false, 'At $2F_1$, the image is real and inverted but of the same size.'),
      (q_id, 'B', 'Between $F_1$ and optical centre $O$', false, 'This forms a virtual and erect image.'),
      (q_id, 'C', 'Between $F_1$ and $2F_1$', true, 'Produces a real, inverted, and magnified image beyond $2F_2$.'),
      (q_id, 'D', 'Beyond $2F_1$', false, 'Produces a real, inverted, diminished image.');
  end if;

  -- Sample 4: Chemistry Electrolysis
  if not exists (select 1 from public.questions where paper_id = p_chem_2024 and question_number = 'Q4(b)') then
    insert into public.questions (paper_id, unit_id, question_number, section, question_type, marks, question_markdown, solution_markdown, marking_breakdown, examiner_trap_note, topic_tags)
    values (
      p_chem_2024, u_electrolysis, 'Q4(b)', 'B', 'short', 3,
      'During the **electrolysis** of aqueous copper(II) sulphate solution using copper electrodes:\n1. Write the ionic equation at the anode.\n2. State one observation at the anode.\n3. Why does the blue colour of the solution remain unchanged?',
      '1. **Anode reaction:** $\\text{Cu} - 2e^- \\rightarrow \\text{Cu}^{2+}$\n2. **Observation:** The copper anode diminishes in mass (dissolves).\n3. **Reason:** For every $\\text{Cu}^{2+}$ ion discharged at the cathode, a $\\text{Cu}^{2+}$ ion enters the solution from the copper anode, keeping concentration constant.',
      '[{"step":"Balanced ionic equation at anode","marks":1},{"step":"Correct observation (anode dissolves/loses mass)","marks":1},{"step":"Conservation of Cu2+ ion concentration","marks":1}]'::jsonb,
      'Using inert platinum electrodes instead of active copper electrodes completely changes the anode product to Oxygen gas and fades the blue colour.',
      array['Electrolysis', 'Copper Sulphate', 'Active Electrodes']
    );
  end if;

  -- Sample 5: Computer Applications Bubble Sort Program
  if not exists (select 1 from public.questions where paper_id = p_comp_2025 and question_number = 'Q5') then
    insert into public.questions (paper_id, unit_id, question_number, section, question_type, marks, question_markdown, solution_markdown, marking_breakdown, examiner_trap_note, topic_tags)
    values (
      p_comp_2025, u_arrays, 'Q5', 'B', 'program', 15,
      'Write a Java program to accept 10 integers in a single-dimensional array, sort them in ascending order using **Bubble Sort**, and display the sorted array.',
      '```java\nimport java.util.Scanner;\n\npublic class BubbleSortDemo {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int[] arr = new int[10];\n\n        System.out.println("Enter 10 integers:");\n        for (int i = 0; i < arr.length; i++) {\n            arr[i] = sc.nextInt();\n        }\n\n        for (int i = 0; i < arr.length - 1; i++) {\n            for (int j = 0; j < arr.length - 1 - i; j++) {\n                if (arr[j] > arr[j + 1]) {\n                    int temp = arr[j];\n                    arr[j] = arr[j + 1];\n                    arr[j + 1] = temp;\n                }\n            }\n        }\n\n        System.out.println("Sorted array:");\n        for (int i = 0; i < arr.length; i++) {\n            System.out.print(arr[i] + " ");\n        }\n    }\n}\n```',
      '[{"step":"Class, Scanner & array input loop","marks":3},{"step":"Outer & inner Bubble Sort loop bounds","marks":4},{"step":"Correct adjacent comparison & swap logic","marks":4},{"step":"Displaying sorted array","marks":2},{"step":"Variable Description Table & comments","marks":2}]'::jsonb,
      'CISCE examiners deduct 2 marks if the Variable Description Table (Name | Data Type | Purpose) is omitted, or if Selection Sort is written instead of Bubble Sort.',
      array['Bubble Sort', 'Arrays', 'Java', 'Sorting']
    );
  end if;
end $seed$;
