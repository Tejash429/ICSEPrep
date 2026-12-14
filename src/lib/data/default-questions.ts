import type { McqOption, Question } from '@/types/database';

export interface QuestionWithContext extends Question {
  unit_name: string | null;
  unit_slug: string | null;
  paper_year: number;
  paper_type: string;
  paper_title: string;
  subject_slug: string;
  subject_name: string;
  subject_short_code: string;
  mcq_options: McqOption[];
}

const NOW = '2026-01-01T00:00:00.000Z';

export const DEFAULT_SAMPLE_QUESTIONS: QuestionWithContext[] = [
  {
    id: 'sample-q-math-1',
    paper_id: 'subj-maths-paper-1',
    unit_id: 'subj-maths-unit-1',
    question_number: 'Q2(a)',
    section: 'A',
    question_type: 'numerical',
    marks: 4,
    question_markdown:
      'Rohan deposits ₹1,200 per month in a **Recurring Deposit** account for 2 years. If he receives ₹31,200 at the time of maturity, find the rate of interest per annum.',
    diagram_path: null,
    solution_markdown:
      'Given $P = 1200$, $n = 2 \\times 12 = 24$ months, Maturity Value $MV = 31200$.\n\n$$MV = P \\cdot n + P \\cdot \\frac{n(n+1)}{2 \\times 12} \\cdot \\frac{r}{100}$$\n\n$$31200 = 28800 + 300r \\implies r = 8\\% \\text{ p.a.}$$',
    marking_breakdown: [
      { step: 'Correct formula & n = 24 months substitution', marks: 1 },
      { step: 'Interest calculation (I = 2400)', marks: 1 },
      { step: 'Algebraic simplification', marks: 1 },
      { step: 'Final rate r = 8% p.a. with unit', marks: 1 },
    ],
    examiner_trap_note:
      'Students often substitute n = 2 years instead of 24 months in the Recurring Deposit formula.',
    is_out_of_syllabus: false,
    topic_tags: ['Recurring Deposit', 'Banking', 'Interest'],
    created_at: NOW,
    unit_name: 'Banking (Recurring Deposit)',
    unit_slug: 'banking',
    paper_year: 2025,
    paper_type: 'board',
    paper_title: '2025 ICSE Board Paper',
    subject_slug: 'mathematics',
    subject_name: 'Mathematics',
    subject_short_code: 'MATH',
    mcq_options: [],
  },
  {
    id: 'sample-q-math-2',
    paper_id: 'subj-maths-paper-1',
    unit_id: 'subj-maths-unit-4',
    question_number: 'Q1(iii)',
    section: 'A',
    question_type: 'mcq',
    marks: 1,
    question_markdown:
      'If $\\sec\\theta + \\tan\\theta = p$, then $\\sec\\theta - \\tan\\theta$ is equal to:',
    diagram_path: null,
    solution_markdown:
      'Using $\\sec^2\\theta - \\tan^2\\theta = 1$, we factor $(\\sec\\theta + \\tan\\theta)(\\sec\\theta - \\tan\\theta) = 1$, so $\\sec\\theta - \\tan\\theta = \\frac{1}{p}$.',
    marking_breakdown: [{ step: 'Correct option (B) 1/p', marks: 1 }],
    examiner_trap_note:
      'Do not confuse $\\sec^2\\theta - \\tan^2\\theta = 1$ with $\\tan^2\\theta - \\sec^2\\theta = 1$.',
    is_out_of_syllabus: false,
    topic_tags: ['Trigonometry', 'Identities'],
    created_at: NOW,
    unit_name: 'Trigonometry (Identities & Heights)',
    unit_slug: 'trigonometry',
    paper_year: 2025,
    paper_type: 'board',
    paper_title: '2025 ICSE Board Paper',
    subject_slug: 'mathematics',
    subject_name: 'Mathematics',
    subject_short_code: 'MATH',
    mcq_options: [
      { id: 'opt-1', question_id: 'sample-q-math-2', label: 'A', option_text: '$p^2$', is_correct: false, explanation: 'Squaring does not yield the conjugate.' },
      { id: 'opt-2', question_id: 'sample-q-math-2', label: 'B', option_text: '$\\frac{1}{p}$', is_correct: true, explanation: 'Product of conjugates equals 1.' },
      { id: 'opt-3', question_id: 'sample-q-math-2', label: 'C', option_text: '$-p$', is_correct: false, explanation: 'Reciprocal, not additive inverse.' },
      { id: 'opt-4', question_id: 'sample-q-math-2', label: 'D', option_text: '$1 - p$', is_correct: false, explanation: 'Invalid algebraic identity.' },
    ],
  },
  {
    id: 'sample-q-phy-1',
    paper_id: 'subj-physics-paper-1',
    unit_id: 'subj-physics-unit-1',
    question_number: 'Q1(ii)',
    section: 'A',
    question_type: 'mcq',
    marks: 1,
    question_markdown:
      'A convex lens forms a real, inverted, and magnified image of an object when the object is placed:',
    diagram_path: null,
    solution_markdown:
      'Placing the object between $F_1$ and $2F_1$ produces a real, inverted, and magnified image beyond $2F_2$.',
    marking_breakdown: [{ step: 'Correct option (C)', marks: 1 }],
    examiner_trap_note:
      'Between F and O produces a virtual, erect, magnified image—read "real" carefully!',
    is_out_of_syllabus: false,
    topic_tags: ['Convex Lens', 'Refraction', 'Ray Diagram'],
    created_at: NOW,
    unit_name: 'Light (Refraction, Lenses & Spectrum)',
    unit_slug: 'light-refraction-lenses',
    paper_year: 2025,
    paper_type: 'board',
    paper_title: '2025 ICSE Board Paper',
    subject_slug: 'physics',
    subject_name: 'Physics',
    subject_short_code: 'PHY',
    mcq_options: [
      { id: 'opt-p1', question_id: 'sample-q-phy-1', label: 'A', option_text: 'At $2F_1$', is_correct: false, explanation: 'Same size image.' },
      { id: 'opt-p2', question_id: 'sample-q-phy-1', label: 'B', option_text: 'Between $F_1$ and $O$', is_correct: false, explanation: 'Virtual and erect image.' },
      { id: 'opt-p3', question_id: 'sample-q-phy-1', label: 'C', option_text: 'Between $F_1$ and $2F_1$', is_correct: true, explanation: 'Real, inverted, and magnified.' },
      { id: 'opt-p4', question_id: 'sample-q-phy-1', label: 'D', option_text: 'Beyond $2F_1$', is_correct: false, explanation: 'Diminished image.' },
    ],
  },
  {
    id: 'sample-q-chem-1',
    paper_id: 'subj-chemistry-paper-2',
    unit_id: 'subj-chemistry-unit-3',
    question_number: 'Q4(b)',
    section: 'B',
    question_type: 'short',
    marks: 3,
    question_markdown:
      'During the **electrolysis** of aqueous copper(II) sulphate solution using copper electrodes:\n1. Write the ionic equation at the anode.\n2. State one observation at the anode.\n3. Why does the blue colour of the solution remain unchanged?',
    diagram_path: null,
    solution_markdown:
      '1. **Anode reaction:** $\\text{Cu} - 2e^- \\rightarrow \\text{Cu}^{2+}$\n2. **Observation:** The copper anode diminishes in mass (dissolves).\n3. **Reason:** For every $\\text{Cu}^{2+}$ ion discharged at the cathode, a $\\text{Cu}^{2+}$ ion enters the solution from the copper anode.',
    marking_breakdown: [
      { step: 'Balanced ionic equation at anode', marks: 1 },
      { step: 'Correct observation (anode dissolves)', marks: 1 },
      { step: 'Conservation of Cu2+ ion concentration', marks: 1 },
    ],
    examiner_trap_note:
      'Using inert platinum electrodes instead of active copper electrodes changes the anode product to Oxygen gas and fades the blue colour.',
    is_out_of_syllabus: false,
    topic_tags: ['Electrolysis', 'Copper Sulphate', 'Active Electrodes'],
    created_at: NOW,
    unit_name: 'Electrolysis',
    unit_slug: 'electrolysis',
    paper_year: 2024,
    paper_type: 'board',
    paper_title: '2024 ICSE Board Paper',
    subject_slug: 'chemistry',
    subject_name: 'Chemistry',
    subject_short_code: 'CHEM',
    mcq_options: [],
  },
  {
    id: 'sample-q-comp-1',
    paper_id: 'subj-comp-app-paper-1',
    unit_id: 'subj-comp-app-unit-2',
    question_number: 'Q5',
    section: 'B',
    question_type: 'program',
    marks: 15,
    question_markdown:
      'Write a Java program to accept 10 integers in a single-dimensional array, sort them in ascending order using **Bubble Sort**, and display the sorted array.',
    diagram_path: null,
    solution_markdown:
      '```java\nimport java.util.Scanner;\n\npublic class BubbleSortDemo {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int[] arr = new int[10];\n\n        System.out.println("Enter 10 integers:");\n        for (int i = 0; i < arr.length; i++) {\n            arr[i] = sc.nextInt();\n        }\n\n        for (int i = 0; i < arr.length - 1; i++) {\n            for (int j = 0; j < arr.length - 1 - i; j++) {\n                if (arr[j] > arr[j + 1]) {\n                    int temp = arr[j];\n                    arr[j] = arr[j + 1];\n                    arr[j + 1] = temp;\n                }\n            }\n        }\n\n        System.out.println("Sorted array:");\n        for (int i = 0; i < arr.length; i++) {\n            System.out.print(arr[i] + " ");\n        }\n    }\n}\n```',
    marking_breakdown: [
      { step: 'Class, Scanner & array input loop', marks: 3 },
      { step: 'Outer & inner Bubble Sort loop bounds', marks: 4 },
      { step: 'Correct adjacent comparison & swap logic', marks: 4 },
      { step: 'Displaying sorted array', marks: 2 },
      { step: 'Variable Description Table & comments', marks: 2 },
    ],
    examiner_trap_note:
      'CISCE examiners deduct 2 marks if the Variable Description Table (Name | Data Type | Purpose) is omitted, or if Selection Sort is written instead of Bubble Sort.',
    is_out_of_syllabus: false,
    topic_tags: ['Bubble Sort', 'Arrays', 'Java', 'Sorting'],
    created_at: NOW,
    unit_name: 'Arrays (Single & Double Dimensional)',
    unit_slug: 'arrays',
    paper_year: 2025,
    paper_type: 'board',
    paper_title: '2025 ICSE Board Paper',
    subject_slug: 'computer-applications',
    subject_name: 'Computer Applications',
    subject_short_code: 'COMP',
    mcq_options: [],
  },
];
