/** Curs BNR mediu 2025 — folosit la plafonul 25.000 € pentru PFA */
export const EUR_RON_RATE = 5.0415

export type Currency = 'RON' | 'EUR'

export function ronToDisplay(ron: number, currency: Currency): number {
  return currency === 'EUR' ? ron / EUR_RON_RATE : ron
}

export function displayToRon(value: number, currency: Currency): number {
  return currency === 'EUR' ? Math.round(value * EUR_RON_RATE) : value
}