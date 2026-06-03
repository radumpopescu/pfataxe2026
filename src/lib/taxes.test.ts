import { describe, expect, it } from 'vitest'
import { calculatePFATaxes } from './taxes'

describe('calculatePFATaxes 2026', () => {
  it('example: 300k net from official doc', () => {
    // 400k gross, 100k expenses → 300k net
    const r = calculatePFATaxes({
      startMonth: 1,
      monthlyGross: 400000 / 12,
      expensePercent: 25,
      isPensioner: false,
      hasEmployeeHealthCoverage: false,
    })
    expect(r.netIncome).toBe(300000)
    expect(r.cas).toBe(24300)
    expect(r.cass).toBe(29160)
    expect(r.incomeTax).toBe(24654)
    expect(r.totalTaxes).toBe(78114)
  })

  it('sub CAS threshold with CASS minimum', () => {
    const r = calculatePFATaxes({
      startMonth: 1,
      monthlyGross: 20000 / 12,
      expensePercent: 0,
      isPensioner: false,
      hasEmployeeHealthCoverage: false,
    })
    expect(r.netIncome).toBe(20000)
    expect(r.cas).toBe(0)
    expect(r.cass).toBe(2430)
    expect(r.incomeTax).toBe(1757)
  })

  it('prorates months from June', () => {
    const r = calculatePFATaxes({
      startMonth: 6,
      monthlyGross: 10000,
      expensePercent: 0,
      isPensioner: false,
      hasEmployeeHealthCoverage: false,
    })
    expect(r.activeMonths).toBe(7)
    expect(r.annualGross).toBe(70000)
  })

  it('pensioner pays no CAS', () => {
    const r = calculatePFATaxes({
      startMonth: 1,
      monthlyGross: 30000,
      expensePercent: 0,
      isPensioner: true,
      hasEmployeeHealthCoverage: false,
    })
    expect(r.cas).toBe(0)
  })
})