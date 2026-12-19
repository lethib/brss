import { z } from 'zod';

const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'minuscules, chiffres et tirets uniquement');

const amount = z.union([z.number().nonnegative(), z.string().min(1)]);

const rate = z.union([z.number().min(0).max(1), z.string().min(1)]);

export const rateEntrySchema = z.strictObject({
  id: slug,
  label: z.string().min(1),
  code: z.string().optional(),
  note: z.string().optional(),
  care_pathway: z.boolean().optional(),
  base: amount,
  base_sector2: amount.optional(),
  rate,
  cut_2027: z.boolean().optional(),
  reimbursed: amount.optional(),
  computed: z.boolean().optional(),
  since: z
    .string()
    .regex(/^\d{2}\/\d{2}\/\d{4}$/, 'format JJ/MM/AAAA')
    .optional(),
  sources: z.array(slug).min(1, 'au moins une source'),
  to_verify: z.string().optional(),
});

export const rateFileSchema = z.strictObject({
  category: slug,
  rates: z.array(rateEntrySchema).min(1),
});

export const sourceSchema = z.strictObject({
  id: slug,
  title: z.string().min(1),
  url: z.url(),
});

export const categoriesFileSchema = z.strictObject({
  categories: z
    .array(z.strictObject({ id: slug, name: z.string().min(1), note: z.string().optional() }))
    .min(1),
  filters: z
    .array(z.strictObject({ name: z.string().min(1), categories: z.array(slug).optional() }))
    .min(1),
});

const euros = z.number().nonnegative();

export const rulesSchema = z.strictObject({
  survey_date: z.iso.date(),
  flat_contribution: euros,
  flat_contribution_daily_max: euros,
  out_of_pathway_penalty: euros,
  out_of_pathway_rate_sector2: z.number().min(0).max(1),
  deductible_per_box: euros,
  deductible_per_paramedical_act: euros,
  deductible_paramedical_daily_max: euros,
  deductible_per_transport: euros,
  deductible_transport_daily_max: euros,
  annual_cap_flat_contributions: euros,
  annual_cap_deductibles: euros,
  previous_annual_cap: euros,
});

export type RateEntry = z.infer<typeof rateEntrySchema> & { category: string };
export type Source = z.infer<typeof sourceSchema>;
export type Category = z.infer<typeof categoriesFileSchema>['categories'][number];
export type Filter = z.infer<typeof categoriesFileSchema>['filters'][number];
export type Rules = z.infer<typeof rulesSchema>;
