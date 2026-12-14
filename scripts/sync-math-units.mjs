/**
 * Syncs the 22 proper ICSE Class 10 Mathematics units into Supabase
 * and removes the old grouped `statistics-probability` unit safely.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

const MATH_UNITS = [
  { slug: 'gst', name: 'Goods and Services Tax (GST)', order_index: 1, weightage_min: 4, weightage_max: 6 },
  { slug: 'banking', name: 'Banking (Recurring Deposit Accounts)', order_index: 2, weightage_min: 3, weightage_max: 4 },
  { slug: 'shares-dividends', name: 'Shares and Dividends', order_index: 3, weightage_min: 4, weightage_max: 6 },
  { slug: 'linear-inequations', name: 'Linear Inequations', order_index: 4, weightage_min: 3, weightage_max: 4 },
  { slug: 'quadratic-equations', name: 'Quadratic Equations', order_index: 5, weightage_min: 6, weightage_max: 8 },
  { slug: 'ratio-proportion', name: 'Ratio and Proportion', order_index: 6, weightage_min: 4, weightage_max: 6 },
  { slug: 'factorisation', name: 'Remainder and Factor Theorems', order_index: 7, weightage_min: 3, weightage_max: 4 },
  { slug: 'matrices', name: 'Matrices', order_index: 8, weightage_min: 4, weightage_max: 6 },
  { slug: 'ap-gp', name: 'Arithmetic and Geometric Progressions (AP & GP)', order_index: 9, weightage_min: 6, weightage_max: 8 },
  { slug: 'reflection', name: 'Coordinate Geometry: Reflection', order_index: 10, weightage_min: 3, weightage_max: 4 },
  { slug: 'section-midpoint-formula', name: 'Section and Mid-Point Formula', order_index: 11, weightage_min: 3, weightage_max: 4 },
  { slug: 'equation-of-line', name: 'Equation of a Straight Line', order_index: 12, weightage_min: 4, weightage_max: 6 },
  { slug: 'similarity', name: 'Similarity (Triangles & Size Transformation)', order_index: 13, weightage_min: 6, weightage_max: 8 },
  { slug: 'loci', name: 'Loci (Locus and its Constructions)', order_index: 14, weightage_min: 3, weightage_max: 4 },
  { slug: 'circles', name: 'Circles (Angle & Cyclic Properties)', order_index: 15, weightage_min: 6, weightage_max: 8 },
  { slug: 'tangents-chords', name: 'Tangents and Intersecting Chords', order_index: 16, weightage_min: 4, weightage_max: 6 },
  { slug: 'constructions', name: 'Constructions (Tangents, Circumcircle & Incircle)', order_index: 17, weightage_min: 3, weightage_max: 4 },
  { slug: 'mensuration', name: 'Mensuration (Cylinder, Cone and Sphere)', order_index: 18, weightage_min: 8, weightage_max: 10 },
  { slug: 'trigonometry', name: 'Trigonometrical Identities & Tables', order_index: 19, weightage_min: 6, weightage_max: 8 },
  { slug: 'heights-distances', name: 'Heights and Distances', order_index: 20, weightage_min: 4, weightage_max: 6 },
  { slug: 'statistics', name: 'Measures of Central Tendency (Mean, Median, Mode, Ogive)', order_index: 21, weightage_min: 8, weightage_max: 10 },
  { slug: 'probability', name: 'Probability', order_index: 22, weightage_min: 3, weightage_max: 4 },
];

async function main() {
  const { data: subject, error: subjErr } = await supabase
    .from('subjects')
    .select('id')
    .eq('slug', 'mathematics')
    .single();

  if (subjErr || !subject) {
    throw new Error(`Mathematics subject not found: ${subjErr?.message}`);
  }

  const rows = MATH_UNITS.map((u) => ({
    subject_id: subject.id,
    slug: u.slug,
    name: u.name,
    unit_type: 'chapter',
    order_index: u.order_index,
    weightage_min: u.weightage_min,
    weightage_max: u.weightage_max,
    is_removed_from_syllabus: false,
  }));

  const { error: upsertErr } = await supabase
    .from('units')
    .upsert(rows, { onConflict: 'subject_id,slug' });

  if (upsertErr) {
    throw new Error(`Failed to upsert Mathematics units: ${upsertErr.message}`);
  }

  // Clean up old grouped `statistics-probability` unit if present
  const { data: oldUnit } = await supabase
    .from('units')
    .select('id')
    .eq('subject_id', subject.id)
    .eq('slug', 'statistics-probability')
    .maybeSingle();

  if (oldUnit) {
    const { data: statsUnit } = await supabase
      .from('units')
      .select('id')
      .eq('subject_id', subject.id)
      .eq('slug', 'statistics')
      .single();

    if (statsUnit) {
      await supabase
        .from('questions')
        .update({ unit_id: statsUnit.id })
        .eq('unit_id', oldUnit.id);
    }
    await supabase.from('units').delete().eq('id', oldUnit.id);
  }

  console.log(`Synced ${MATH_UNITS.length} Mathematics syllabus units in Supabase.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
