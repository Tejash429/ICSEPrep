/**
 * Syncs proper CISCE Class 10 syllabus units for ALL 10 subjects into Supabase
 * and removes any legacy grouped unit slugs safely.
 */
import { pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const UNITS_BY_SUBJECT = {
  mathematics: [
    { slug: 'gst', name: 'Goods and Services Tax (GST)', unit_type: 'chapter', order_index: 1, weightage_min: 4, weightage_max: 6 },
    { slug: 'banking', name: 'Banking (Recurring Deposit Accounts)', unit_type: 'chapter', order_index: 2, weightage_min: 3, weightage_max: 4 },
    { slug: 'shares-dividends', name: 'Shares and Dividends', unit_type: 'chapter', order_index: 3, weightage_min: 4, weightage_max: 6 },
    { slug: 'linear-inequations', name: 'Linear Inequations', unit_type: 'chapter', order_index: 4, weightage_min: 3, weightage_max: 4 },
    { slug: 'quadratic-equations', name: 'Quadratic Equations', unit_type: 'chapter', order_index: 5, weightage_min: 6, weightage_max: 8 },
    { slug: 'ratio-proportion', name: 'Ratio and Proportion', unit_type: 'chapter', order_index: 6, weightage_min: 4, weightage_max: 6 },
    { slug: 'factorisation', name: 'Remainder and Factor Theorems', unit_type: 'chapter', order_index: 7, weightage_min: 3, weightage_max: 4 },
    { slug: 'matrices', name: 'Matrices', unit_type: 'chapter', order_index: 8, weightage_min: 4, weightage_max: 6 },
    { slug: 'ap-gp', name: 'Arithmetic and Geometric Progressions (AP & GP)', unit_type: 'chapter', order_index: 9, weightage_min: 6, weightage_max: 8 },
    { slug: 'reflection', name: 'Coordinate Geometry: Reflection', unit_type: 'chapter', order_index: 10, weightage_min: 3, weightage_max: 4 },
    { slug: 'section-midpoint-formula', name: 'Section and Mid-Point Formula', unit_type: 'chapter', order_index: 11, weightage_min: 3, weightage_max: 4 },
    { slug: 'equation-of-line', name: 'Equation of a Straight Line', unit_type: 'chapter', order_index: 12, weightage_min: 4, weightage_max: 6 },
    { slug: 'similarity', name: 'Similarity (Triangles & Size Transformation)', unit_type: 'chapter', order_index: 13, weightage_min: 6, weightage_max: 8 },
    { slug: 'loci', name: 'Loci (Locus and its Constructions)', unit_type: 'chapter', order_index: 14, weightage_min: 3, weightage_max: 4 },
    { slug: 'circles', name: 'Circles (Angle & Cyclic Properties)', unit_type: 'chapter', order_index: 15, weightage_min: 6, weightage_max: 8 },
    { slug: 'tangents-chords', name: 'Tangents and Intersecting Chords', unit_type: 'chapter', order_index: 16, weightage_min: 4, weightage_max: 6 },
    { slug: 'constructions', name: 'Constructions (Tangents, Circumcircle & Incircle)', unit_type: 'chapter', order_index: 17, weightage_min: 3, weightage_max: 4 },
    { slug: 'mensuration', name: 'Mensuration (Cylinder, Cone and Sphere)', unit_type: 'chapter', order_index: 18, weightage_min: 8, weightage_max: 10 },
    { slug: 'trigonometry', name: 'Trigonometrical Identities & Tables', unit_type: 'chapter', order_index: 19, weightage_min: 6, weightage_max: 8 },
    { slug: 'heights-distances', name: 'Heights and Distances', unit_type: 'chapter', order_index: 20, weightage_min: 4, weightage_max: 6 },
    { slug: 'statistics', name: 'Measures of Central Tendency (Mean, Median, Mode, Ogive)', unit_type: 'chapter', order_index: 21, weightage_min: 8, weightage_max: 10 },
    { slug: 'probability', name: 'Probability', unit_type: 'chapter', order_index: 22, weightage_min: 3, weightage_max: 4 },
  ],
  physics: [
    { slug: 'force', name: 'Force (Moment, Equilibrium & Circular Motion)', unit_type: 'chapter', order_index: 1, weightage_min: 6, weightage_max: 8 },
    { slug: 'work-energy-power', name: 'Work, Energy and Power', unit_type: 'chapter', order_index: 2, weightage_min: 6, weightage_max: 8 },
    { slug: 'machines', name: 'Machines (Levers & Pulleys)', unit_type: 'chapter', order_index: 3, weightage_min: 4, weightage_max: 6 },
    { slug: 'refraction-plane-surfaces', name: 'Refraction of Light at Plane Surfaces', unit_type: 'chapter', order_index: 4, weightage_min: 6, weightage_max: 8 },
    { slug: 'refraction-lenses', name: 'Refraction Through a Lens', unit_type: 'chapter', order_index: 5, weightage_min: 6, weightage_max: 8 },
    { slug: 'spectrum', name: 'Spectrum', unit_type: 'chapter', order_index: 6, weightage_min: 4, weightage_max: 6 },
    { slug: 'sound', name: 'Sound (Echoes & Resonance)', unit_type: 'chapter', order_index: 7, weightage_min: 6, weightage_max: 8 },
    { slug: 'current-electricity', name: 'Current Electricity', unit_type: 'chapter', order_index: 8, weightage_min: 8, weightage_max: 10 },
    { slug: 'household-circuits', name: 'Household Circuits', unit_type: 'chapter', order_index: 9, weightage_min: 4, weightage_max: 6 },
    { slug: 'electromagnetism', name: 'Electromagnetism', unit_type: 'chapter', order_index: 10, weightage_min: 6, weightage_max: 8 },
    { slug: 'calorimetry', name: 'Calorimetry', unit_type: 'chapter', order_index: 11, weightage_min: 8, weightage_max: 10 },
    { slug: 'radioactivity', name: 'Radioactivity', unit_type: 'chapter', order_index: 12, weightage_min: 6, weightage_max: 8 },
  ],
  chemistry: [
    { slug: 'periodic-table', name: 'Periodic Table & Periodic Properties', unit_type: 'chapter', order_index: 1, weightage_min: 6, weightage_max: 8 },
    { slug: 'chemical-bonding', name: 'Chemical Bonding', unit_type: 'chapter', order_index: 2, weightage_min: 6, weightage_max: 8 },
    { slug: 'acids-bases-salts', name: 'Acids, Bases and Salts', unit_type: 'chapter', order_index: 3, weightage_min: 8, weightage_max: 10 },
    { slug: 'analytical-chemistry', name: 'Analytical Chemistry (NaOH & NH4OH Tests)', unit_type: 'chapter', order_index: 4, weightage_min: 4, weightage_max: 6 },
    { slug: 'mole-concept-stoichiometry', name: 'Mole Concept and Stoichiometry', unit_type: 'chapter', order_index: 5, weightage_min: 8, weightage_max: 10 },
    { slug: 'electrolysis', name: 'Electrolysis', unit_type: 'chapter', order_index: 6, weightage_min: 8, weightage_max: 10 },
    { slug: 'metallurgy', name: 'Metallurgy', unit_type: 'chapter', order_index: 7, weightage_min: 6, weightage_max: 8 },
    { slug: 'study-of-compounds-hcl', name: 'Study of Compounds: Hydrogen Chloride (HCl)', unit_type: 'chapter', order_index: 8, weightage_min: 4, weightage_max: 6 },
    { slug: 'study-of-compounds-nh3', name: 'Study of Compounds: Ammonia (NH3)', unit_type: 'chapter', order_index: 9, weightage_min: 4, weightage_max: 6 },
    { slug: 'study-of-compounds-hno3', name: 'Study of Compounds: Nitric Acid (HNO3)', unit_type: 'chapter', order_index: 10, weightage_min: 4, weightage_max: 6 },
    { slug: 'study-of-compounds-h2so4', name: 'Study of Compounds: Sulphuric Acid (H2SO4)', unit_type: 'chapter', order_index: 11, weightage_min: 4, weightage_max: 6 },
    { slug: 'organic-chemistry', name: 'Organic Chemistry', unit_type: 'chapter', order_index: 12, weightage_min: 10, weightage_max: 14 },
  ],
  'computer-applications': [
    { slug: 'revision-class-ix', name: 'Revision of Class IX Syllabus (OOP & Control Flow)', unit_type: 'chapter', order_index: 1, weightage_min: 10, weightage_max: 14 },
    { slug: 'class-as-basis-of-computation', name: 'Class as the Basis of All Computation', unit_type: 'chapter', order_index: 2, weightage_min: 6, weightage_max: 10 },
    { slug: 'user-defined-methods', name: 'User-Defined Methods & Overloading', unit_type: 'chapter', order_index: 3, weightage_min: 12, weightage_max: 16 },
    { slug: 'constructors', name: 'Constructors', unit_type: 'chapter', order_index: 4, weightage_min: 8, weightage_max: 12 },
    { slug: 'library-classes', name: 'Library Classes (Wrapper, Math & Character)', unit_type: 'chapter', order_index: 5, weightage_min: 8, weightage_max: 12 },
    { slug: 'encapsulation', name: 'Encapsulation & Access Specifiers', unit_type: 'chapter', order_index: 6, weightage_min: 4, weightage_max: 6 },
    { slug: 'arrays', name: 'Arrays (1D & 2D, Sorting & Searching)', unit_type: 'chapter', order_index: 7, weightage_min: 18, weightage_max: 24 },
    { slug: 'string-handling', name: 'String Handling', unit_type: 'chapter', order_index: 8, weightage_min: 18, weightage_max: 24 },
    { slug: 'iterative-nested-loops', name: 'Nested Loops & Number / Pattern Programs', unit_type: 'chapter', order_index: 9, weightage_min: 8, weightage_max: 12 },
  ],
  biology: [
    { slug: 'cell-cycle-division', name: 'Cell Cycle, Cell Division & Chromosomes', unit_type: 'chapter', order_index: 1, weightage_min: 6, weightage_max: 8 },
    { slug: 'genetics', name: 'Genetics', unit_type: 'chapter', order_index: 2, weightage_min: 6, weightage_max: 8 },
    { slug: 'absorption-by-roots', name: 'Absorption by Roots', unit_type: 'chapter', order_index: 3, weightage_min: 6, weightage_max: 8 },
    { slug: 'transpiration', name: 'Transpiration', unit_type: 'chapter', order_index: 4, weightage_min: 5, weightage_max: 7 },
    { slug: 'photosynthesis', name: 'Photosynthesis', unit_type: 'chapter', order_index: 5, weightage_min: 6, weightage_max: 8 },
    { slug: 'chemical-coordination-plants', name: 'Chemical Coordination in Plants', unit_type: 'chapter', order_index: 6, weightage_min: 4, weightage_max: 6 },
    { slug: 'circulatory-system', name: 'The Circulatory System', unit_type: 'chapter', order_index: 7, weightage_min: 8, weightage_max: 10 },
    { slug: 'excretory-system', name: 'The Excretory System', unit_type: 'chapter', order_index: 8, weightage_min: 6, weightage_max: 8 },
    { slug: 'nervous-system', name: 'The Nervous System & Sense Organs', unit_type: 'chapter', order_index: 9, weightage_min: 10, weightage_max: 12 },
    { slug: 'endocrine-system', name: 'The Endocrine System', unit_type: 'chapter', order_index: 10, weightage_min: 6, weightage_max: 8 },
    { slug: 'reproductive-system', name: 'The Reproductive System', unit_type: 'chapter', order_index: 11, weightage_min: 6, weightage_max: 8 },
    { slug: 'population-pollution-evolution', name: 'Human Evolution, Population & Pollution', unit_type: 'chapter', order_index: 12, weightage_min: 8, weightage_max: 10 },
  ],
  'english-literature': [
    { slug: 'julius-caesar-act-3', name: 'Drama: Julius Caesar (Act III)', unit_type: 'section', order_index: 1, weightage_min: 16, weightage_max: 20 },
    { slug: 'julius-caesar-act-4', name: 'Drama: Julius Caesar (Act IV)', unit_type: 'section', order_index: 2, weightage_min: 10, weightage_max: 14 },
    { slug: 'julius-caesar-act-5', name: 'Drama: Julius Caesar (Act V)', unit_type: 'section', order_index: 3, weightage_min: 10, weightage_max: 14 },
    { slug: 'treasure-chest-prose', name: 'Treasure Chest: Short Stories', unit_type: 'section', order_index: 4, weightage_min: 22, weightage_max: 26 },
    { slug: 'treasure-chest-poetry', name: 'Treasure Chest: Poems', unit_type: 'section', order_index: 5, weightage_min: 22, weightage_max: 26 },
  ],
  'english-language': [
    { slug: 'composition', name: 'Composition (Essay Writing)', unit_type: 'skill', order_index: 1, weightage_min: 20, weightage_max: 20 },
    { slug: 'letter-writing', name: 'Formal & Informal Letters', unit_type: 'skill', order_index: 2, weightage_min: 10, weightage_max: 10 },
    { slug: 'notice-email', name: 'Notice & Email Writing', unit_type: 'skill', order_index: 3, weightage_min: 10, weightage_max: 10 },
    { slug: 'comprehension', name: 'Unseen Comprehension & Summary Writing', unit_type: 'skill', order_index: 4, weightage_min: 20, weightage_max: 20 },
    { slug: 'functional-grammar', name: 'Functional Grammar', unit_type: 'skill', order_index: 5, weightage_min: 20, weightage_max: 20 },
  ],
  'history-civics': [
    { slug: 'union-parliament', name: 'Civics: The Union Parliament', unit_type: 'chapter', order_index: 1, weightage_min: 8, weightage_max: 10 },
    { slug: 'union-executive', name: 'Civics: The Union Executive', unit_type: 'chapter', order_index: 2, weightage_min: 8, weightage_max: 10 },
    { slug: 'judiciary', name: 'Civics: The Judiciary', unit_type: 'chapter', order_index: 3, weightage_min: 8, weightage_max: 10 },
    { slug: 'first-war-of-independence', name: 'History: First War of Independence (1857) & Nationalism', unit_type: 'chapter', order_index: 4, weightage_min: 8, weightage_max: 10 },
    { slug: 'national-movement-early-assertive', name: 'History: Early & Assertive Nationalists', unit_type: 'chapter', order_index: 5, weightage_min: 8, weightage_max: 10 },
    { slug: 'gandhian-era', name: 'History: Mahatma Gandhi & National Movement (1915–1947)', unit_type: 'chapter', order_index: 6, weightage_min: 12, weightage_max: 16 },
    { slug: 'world-wars-dictatorships', name: 'Contemporary World: World Wars & Dictatorships', unit_type: 'chapter', order_index: 7, weightage_min: 10, weightage_max: 14 },
    { slug: 'united-nations', name: 'Contemporary World: United Nations & Agencies', unit_type: 'chapter', order_index: 8, weightage_min: 6, weightage_max: 8 },
    { slug: 'non-aligned-movement', name: 'Contemporary World: Non-Aligned Movement (NAM)', unit_type: 'chapter', order_index: 9, weightage_min: 4, weightage_max: 6 },
  ],
  geography: [
    { slug: 'toposheet', name: 'Topographical Map Interpretation', unit_type: 'skill', order_index: 1, weightage_min: 10, weightage_max: 10 },
    { slug: 'map-of-india', name: 'Map of India', unit_type: 'skill', order_index: 2, weightage_min: 10, weightage_max: 10 },
    { slug: 'climate-of-india', name: 'Climate of India', unit_type: 'chapter', order_index: 3, weightage_min: 10, weightage_max: 12 },
    { slug: 'soil-resources', name: 'Soil Resources', unit_type: 'chapter', order_index: 4, weightage_min: 8, weightage_max: 10 },
    { slug: 'natural-vegetation', name: 'Natural Vegetation', unit_type: 'chapter', order_index: 5, weightage_min: 8, weightage_max: 10 },
    { slug: 'water-resources', name: 'Water Resources', unit_type: 'chapter', order_index: 6, weightage_min: 8, weightage_max: 10 },
    { slug: 'mineral-energy-resources', name: 'Mineral and Energy Resources', unit_type: 'chapter', order_index: 7, weightage_min: 8, weightage_max: 10 },
    { slug: 'agriculture', name: 'Agriculture', unit_type: 'chapter', order_index: 8, weightage_min: 10, weightage_max: 12 },
    { slug: 'manufacturing-industries', name: 'Manufacturing Industries', unit_type: 'chapter', order_index: 9, weightage_min: 8, weightage_max: 10 },
    { slug: 'transport', name: 'Transport', unit_type: 'chapter', order_index: 10, weightage_min: 6, weightage_max: 8 },
    { slug: 'waste-management', name: 'Waste Management', unit_type: 'chapter', order_index: 11, weightage_min: 6, weightage_max: 8 },
  ],
  economics: [
    { slug: 'productive-mechanism', name: 'The Productive Mechanism', unit_type: 'chapter', order_index: 1, weightage_min: 10, weightage_max: 14 },
    { slug: 'theory-of-demand', name: 'Theory of Demand & Elasticity', unit_type: 'chapter', order_index: 2, weightage_min: 10, weightage_max: 14 },
    { slug: 'theory-of-supply', name: 'Theory of Supply & Elasticity', unit_type: 'chapter', order_index: 3, weightage_min: 8, weightage_max: 12 },
    { slug: 'market-forms', name: 'Market Forms', unit_type: 'chapter', order_index: 4, weightage_min: 8, weightage_max: 10 },
    { slug: 'banking-in-india', name: 'Banking in India (Commercial & RBI)', unit_type: 'chapter', order_index: 5, weightage_min: 10, weightage_max: 12 },
    { slug: 'public-finance', name: 'Public Finance', unit_type: 'chapter', order_index: 6, weightage_min: 8, weightage_max: 10 },
    { slug: 'inflation', name: 'Inflation', unit_type: 'chapter', order_index: 7, weightage_min: 8, weightage_max: 10 },
    { slug: 'consumer-awareness', name: 'Consumer Awareness', unit_type: 'chapter', order_index: 8, weightage_min: 6, weightage_max: 8 },
  ],
};

// Reassign any questions on old grouped slugs to the primary replacement slug before deleting old slugs
const LEGACY_UNIT_MIGRATIONS = {
  physics: {
    'force-work-power': 'force',
    'light-refraction-lenses': 'refraction-lenses',
    'electricity-magnetism': 'current-electricity',
  },
  chemistry: {
    'periodic-table-bonding': 'periodic-table',
    'mole-concept': 'mole-concept-stoichiometry',
    'study-of-compounds': 'study-of-compounds-hcl',
  },
  'computer-applications': {
    'oop-class-constructors': 'constructors',
    'encapsulation-iteration': 'encapsulation',
  },
  biology: {
    'cell-cycle-genetics': 'cell-cycle-division',
    'plant-physiology': 'photosynthesis',
    'human-anatomy': 'circulatory-system',
    'endocrine-reproductive': 'endocrine-system',
    'population-pollution': 'population-pollution-evolution',
  },
  'english-literature': {
    'julius-caesar': 'julius-caesar-act-3',
  },
  'history-civics': {
    'union-parliament-executive': 'union-parliament',
    'indian-national-movement': 'gandhian-era',
    'contemporary-world': 'world-wars-dictatorships',
  },
  geography: {
    'climate-soils-vegetation': 'climate-of-india',
    'water-minerals-agriculture': 'water-resources',
    'industries-transport-waste': 'manufacturing-industries',
  },
  economics: {
    'demand-supply': 'theory-of-demand',
    'market-banking': 'banking-in-india',
    'public-finance-inflation': 'public-finance',
  },
};

async function main() {
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const { data: subjects, error: subjErr } = await supabase
    .from('subjects')
    .select('id, slug');

  if (subjErr || !subjects) {
    throw new Error(`Failed to fetch subjects: ${subjErr?.message}`);
  }

  const subjectIdBySlug = new Map(subjects.map((s) => [s.slug, s.id]));

  for (const [subjectSlug, units] of Object.entries(UNITS_BY_SUBJECT)) {
    const subjectId = subjectIdBySlug.get(subjectSlug);
    if (!subjectId) continue;

    const rows = units.map((u) => ({
      subject_id: subjectId,
      slug: u.slug,
      name: u.name,
      unit_type: u.unit_type,
      order_index: u.order_index,
      weightage_min: u.weightage_min,
      weightage_max: u.weightage_max,
      is_removed_from_syllabus: false,
    }));

    const { error: upsertErr } = await supabase
      .from('units')
      .upsert(rows, { onConflict: 'subject_id,slug' });

    if (upsertErr) {
      throw new Error(`Upsert failed for ${subjectSlug}: ${upsertErr.message}`);
    }

    const legacyMap = LEGACY_UNIT_MIGRATIONS[subjectSlug] ?? {};
    for (const [oldSlug, newSlug] of Object.entries(legacyMap)) {
      const { data: oldRow } = await supabase
        .from('units')
        .select('id')
        .eq('subject_id', subjectId)
        .eq('slug', oldSlug)
        .maybeSingle();

      if (!oldRow) continue;

      const { data: newRow } = await supabase
        .from('units')
        .select('id')
        .eq('subject_id', subjectId)
        .eq('slug', newSlug)
        .single();

      if (newRow) {
        await supabase.from('questions').update({ unit_id: newRow.id }).eq('unit_id', oldRow.id);
      }
      await supabase.from('units').delete().eq('id', oldRow.id);
    }

    console.log(`Synced ${units.length} units for ${subjectSlug}.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
