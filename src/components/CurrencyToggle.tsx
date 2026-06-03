import type { Currency } from '../lib/currency'

interface CurrencyToggleProps {
  value: Currency
  onChange: (currency: Currency) => void
}

export function CurrencyToggle({ value, onChange }: CurrencyToggleProps) {
  return (
    <div
      className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] p-1"
      role="group"
      aria-label="Monedă afișare"
    >
      {(['RON', 'EUR'] as const).map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          aria-pressed={value === c}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
            value === c
              ? 'bg-[var(--accent)] text-[var(--bg)] shadow-sm'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]'
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  )
}