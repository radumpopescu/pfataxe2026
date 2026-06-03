import type { Currency } from './currency'
import { ronToDisplay } from './currency'

export function formatMoney(ron: number, currency: Currency): string {
  const amount = ronToDisplay(ron, currency)
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'EUR' ? 0 : 0,
    minimumFractionDigits: 0,
  }).format(amount)
}

/** @deprecated Use formatMoney(ron, 'RON') */
export function formatLei(value: number): string {
  return formatMoney(value, 'RON')
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function formatAxis(value: number, currency: Currency): string {
  if (currency === 'EUR') {
    return new Intl.NumberFormat('ro-RO', {
      maximumFractionDigits: 0,
    }).format(value)
  }
  return value.toLocaleString('ro-RO')
}