import { describe, expect, it } from 'vitest'
import { EUR_RON_RATE } from './currency'
import { formatMoney } from './format'

describe('formatMoney', () => {
  it('formats RON', () => {
    expect(formatMoney(4050, 'RON')).toMatch(/4\.?050/)
  })

  it('formats EUR from RON amount', () => {
    const eur = 4050 / EUR_RON_RATE
    expect(formatMoney(4050, 'EUR')).toMatch(/€|EUR/)
    expect(Math.round(eur)).toBe(803)
  })
})