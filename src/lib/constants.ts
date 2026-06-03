/** Salariul minim brut la 1 ianuarie 2026 — baza pentru plafoane CAS/CASS (OUG 128/2024) */
export const MIN_SALARY_2026 = 4050

export const THRESHOLDS = {
  cassMinSalaries: 6,
  casMinSalaries: 12,
  casMaxSalaries: 24,
  cassMaxSalaries: 72,
} as const

export const RATES = {
  incomeTax: 0.1,
  cas: 0.25,
  cass: 0.1,
} as const

export const MONTHS_RO = [
  'Ianuarie',
  'Februarie',
  'Martie',
  'Aprilie',
  'Mai',
  'Iunie',
  'Iulie',
  'August',
  'Septembrie',
  'Octombrie',
  'Noiembrie',
  'Decembrie',
] as const