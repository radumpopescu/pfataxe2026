import { MIN_SALARY_2026, RATES, THRESHOLDS } from './constants'

export interface TaxInput {
  startMonth: number // 1–12
  monthlyGross: number
  expensePercent: number // 0–100, cheltuieli deductibile din brut
  isPensioner: boolean
  hasEmployeeHealthCoverage: boolean // salariat cu CASS plătit ≥ 6 salarii
}

export interface TaxBreakdown {
  activeMonths: number
  annualGross: number
  annualExpenses: number
  netIncome: number
  cas: number
  cass: number
  incomeTax: number
  totalTaxes: number
  netAfterTax: number
  effectiveRateOnGross: number
  effectiveRateOnNet: number
  monthlyGross: number
  monthlyTaxes: number
  monthlyNet: number
  casTier: 'none' | '12' | '24'
  cassCapped: boolean
  thresholds: {
    cas12: number
    cas24: number
    cassMin: number
    cassMax: number
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function getActiveMonths(startMonth: number): number {
  return Math.max(1, 13 - startMonth)
}

export function getThresholds() {
  const s = MIN_SALARY_2026
  return {
    cas12: THRESHOLDS.casMinSalaries * s,
    cas24: THRESHOLDS.casMaxSalaries * s,
    cassMin: THRESHOLDS.cassMinSalaries * s,
    cassMax: THRESHOLDS.cassMaxSalaries * s,
  }
}

export function calculateCAS(
  netIncome: number,
  isPensioner: boolean,
): { amount: number; tier: 'none' | '12' | '24' } {
  if (isPensioner || netIncome <= 0) {
    return { amount: 0, tier: 'none' }
  }

  const { cas12, cas24 } = getThresholds()

  if (netIncome < cas12) {
    return { amount: 0, tier: 'none' }
  }
  if (netIncome < cas24) {
    return { amount: round2(cas12 * RATES.cas), tier: '12' }
  }
  return { amount: round2(cas24 * RATES.cas), tier: '24' }
}

export function calculateCASS(
  netIncome: number,
  hasEmployeeHealthCoverage: boolean,
): { amount: number; capped: boolean } {
  if (netIncome <= 0) {
    return { amount: 0, capped: false }
  }

  const { cassMin, cassMax } = getThresholds()

  if (netIncome < cassMin) {
    if (hasEmployeeHealthCoverage) {
      return { amount: round2(netIncome * RATES.cass), capped: false }
    }
    return { amount: round2(cassMin * RATES.cass), capped: false }
  }

  if (netIncome > cassMax) {
    return { amount: round2(cassMax * RATES.cass), capped: true }
  }

  return { amount: round2(netIncome * RATES.cass), capped: false }
}

export function calculatePFATaxes(input: TaxInput): TaxBreakdown {
  const activeMonths = getActiveMonths(input.startMonth)
  const annualGross = round2(input.monthlyGross * activeMonths)
  const annualExpenses = round2(
    annualGross * (Math.min(100, Math.max(0, input.expensePercent)) / 100),
  )
  const netIncome = round2(Math.max(0, annualGross - annualExpenses))

  const { amount: cas, tier: casTier } = calculateCAS(
    netIncome,
    input.isPensioner,
  )
  const { amount: cass, capped: cassCapped } = calculateCASS(
    netIncome,
    input.hasEmployeeHealthCoverage,
  )

  const taxableIncome = round2(Math.max(0, netIncome - cas - cass))
  const incomeTax = round2(taxableIncome * RATES.incomeTax)
  const totalTaxes = round2(cas + cass + incomeTax)
  const netAfterTax = round2(annualGross - totalTaxes - annualExpenses)

  const effectiveRateOnGross =
    annualGross > 0 ? round2((totalTaxes / annualGross) * 100) : 0
  const effectiveRateOnNet =
    netIncome > 0 ? round2((totalTaxes / netIncome) * 100) : 0

  return {
    activeMonths,
    annualGross,
    annualExpenses,
    netIncome,
    cas,
    cass,
    incomeTax,
    totalTaxes,
    netAfterTax,
    effectiveRateOnGross,
    effectiveRateOnNet,
    monthlyGross: input.monthlyGross,
    monthlyTaxes: round2(totalTaxes / activeMonths),
    monthlyNet: round2(netAfterTax / activeMonths),
    casTier,
    cassCapped,
    thresholds: getThresholds(),
  }
}