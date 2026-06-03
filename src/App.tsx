import { useCallback, useMemo, useState } from 'react'
import { BreakdownBar } from './components/BreakdownBar'
import { CurrencyToggle } from './components/CurrencyToggle'
import { SliderField } from './components/SliderField'
import { TaxRing } from './components/TaxRing'
import {
  displayToRon,
  EUR_RON_RATE,
  ronToDisplay,
  type Currency,
} from './lib/currency'
import { MIN_SALARY_2026, MONTHS_RO } from './lib/constants'
import { formatAxis, formatMoney, formatPercent } from './lib/format'
import { calculatePFATaxes } from './lib/taxes'

const GROSS_MAX_EUR = 20000
const GROSS_MAX_RON = Math.round(GROSS_MAX_EUR * EUR_RON_RATE)
const GROSS_STEP_RON = 500
const GROSS_STEP_EUR = 100

function App() {
  const [currency, setCurrency] = useState<Currency>('RON')
  const [startMonth, setStartMonth] = useState(6)
  const [monthlyGross, setMonthlyGross] = useState(15000)
  const [expensePercent, setExpensePercent] = useState(10)
  const [isPensioner, setIsPensioner] = useState(false)
  const [hasEmployeeHealthCoverage, setHasEmployeeHealthCoverage] =
    useState(false)

  const fmt = useCallback(
    (ron: number) => formatMoney(ron, currency),
    [currency],
  )

  const result = useMemo(
    () =>
      calculatePFATaxes({
        startMonth,
        monthlyGross,
        expensePercent,
        isPensioner,
        hasEmployeeHealthCoverage,
      }),
    [
      startMonth,
      monthlyGross,
      expensePercent,
      isPensioner,
      hasEmployeeHealthCoverage,
    ],
  )

  const grossSlider = useMemo(() => {
    if (currency === 'EUR') {
      return {
        value: ronToDisplay(monthlyGross, 'EUR'),
        min: 0,
        max: GROSS_MAX_EUR,
        step: GROSS_STEP_EUR,
        onChange: (v: number) =>
          setMonthlyGross(displayToRon(v, 'EUR')),
        formatAxis: (v: number) => formatAxis(v, 'EUR'),
      }
    }
    return {
      value: monthlyGross,
      min: 0,
      max: GROSS_MAX_RON,
      step: GROSS_STEP_RON,
      onChange: setMonthlyGross,
      formatAxis: (v: number) => formatAxis(v, 'RON'),
    }
  }, [currency, monthlyGross])

  const segments = [
    { key: 'cas', label: 'CAS (pensie)', value: result.cas, color: 'var(--cas)' },
    { key: 'cass', label: 'CASS (sănătate)', value: result.cass, color: 'var(--cass)' },
    {
      key: 'income',
      label: 'Impozit venit (10%)',
      value: result.incomeTax,
      color: 'var(--income)',
    },
  ]

  const casLabel =
    result.casTier === 'none'
      ? 'Sub prag 12 salarii — nu e obligatoriu'
      : result.casTier === '12'
        ? `Prag 12 salarii (minim ${fmt(result.thresholds.cas12 * 0.25)})`
        : `Prag 24 salarii (minim ${fmt(result.thresholds.cas24 * 0.25)})`

  const cassSub = result.cassCapped
    ? `Plafonat la 72 salarii (${fmt(result.thresholds.cassMax * 0.1)} max)`
    : result.netIncome > 0 && result.netIncome < result.thresholds.cassMin
      ? hasEmployeeHealthCoverage
        ? 'Calcul la venit real (fără minim 6 salarii)'
        : `Minim 6 salarii (${fmt(result.thresholds.cassMin * 0.1)})`
      : '10% din venit net'

  return (
    <>
      <div className="app-bg" aria-hidden />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="animate-in mb-12 text-center sm:mb-16">
          <div className="mb-6 flex justify-center">
            <CurrencyToggle value={currency} onChange={setCurrency} />
          </div>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
            Sistem real · România 2026
          </p>
          <h1 className="font-serif text-4xl font-normal tracking-tight text-[var(--text)] sm:text-5xl">
            Simulator taxe PFA
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]">
            Estimează CAS, CASS și impozitul pe venit după plafoanele din 2026.
            Salariu minim de referință:{' '}
            <strong className="text-[var(--text)]">
              {fmt(MIN_SALARY_2026)}
            </strong>{' '}
            (la 1 ianuarie).
            {currency === 'EUR' && (
              <span className="mt-1 block text-[11px]">
                Curs orientativ: 1 € = {EUR_RON_RATE.toLocaleString('ro-RO')}{' '}
                lei (BNR mediu 2025). Calculele fiscale rămân în RON.
              </span>
            )}
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
          <section className="animate-in animate-in-delay-1 space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 p-6 backdrop-blur-sm sm:p-8">
            <h2 className="font-serif text-xl text-[var(--text)]">
              Parametrii activității
            </h2>

            <SliderField
              label="Luna începerii activității"
              hint={`Lucrezi ${result.activeMonths} luni în 2026`}
              value={startMonth}
              displayValue={MONTHS_RO[startMonth - 1]}
              min={1}
              max={12}
              step={1}
              onChange={setStartMonth}
            />

            <SliderField
              label="Venit brut lunar (încasări)"
              hint="Estimare medie pe lună activă"
              value={grossSlider.value}
              displayValue={fmt(monthlyGross)}
              min={grossSlider.min}
              max={grossSlider.max}
              step={grossSlider.step}
              onChange={grossSlider.onChange}
              formatAxis={grossSlider.formatAxis}
            />

            <SliderField
              label="Cheltuieli deductibile"
              hint={`${fmt(result.annualExpenses)} pe an`}
              value={expensePercent}
              displayValue={formatPercent(expensePercent, 0)}
              min={0}
              max={80}
              step={1}
              onChange={setExpensePercent}
            />

            <div className="space-y-3 border-t border-[var(--border)] pt-5">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Situații speciale
              </p>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3">
                <span>
                  <span className="block text-sm text-[var(--text)]">
                    Sunt pensionar
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    Nu datorez CAS la PFA
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPensioner}
                  className="toggle shrink-0"
                  data-on={isPensioner}
                  onClick={() => setIsPensioner((v) => !v)}
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3">
                <span>
                  <span className="block text-sm text-[var(--text)]">
                    Am și contract de muncă
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    CASS plătit la salariu ≥ 6 salarii minime — fără CASS minim
                    PFA
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hasEmployeeHealthCoverage}
                  className="toggle shrink-0"
                  data-on={hasEmployeeHealthCoverage}
                  onClick={() =>
                    setHasEmployeeHealthCoverage((v) => !v)
                  }
                />
              </label>
            </div>
          </section>

          <section className="animate-in animate-in-delay-2 space-y-6">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 p-6 backdrop-blur-sm sm:p-8">
              <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-between">
                <TaxRing rate={result.effectiveRateOnGross} />
                <div className="w-full flex-1 space-y-4 sm:pt-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                      Total taxe anuale
                    </p>
                    <p className="font-serif text-3xl text-[var(--accent)]">
                      {fmt(result.totalTaxes)}
                    </p>
                    {currency === 'EUR' && (
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {formatMoney(result.totalTaxes, 'RON')}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Stat
                      label="Rămâi net (an)"
                      value={fmt(result.netAfterTax)}
                      highlight
                    />
                    <Stat
                      label="Venit brut (an)"
                      value={fmt(result.annualGross)}
                    />
                    <Stat
                      label="Taxe / lună"
                      value={fmt(result.monthlyTaxes)}
                    />
                    <Stat
                      label="Net / lună"
                      value={fmt(result.monthlyNet)}
                      highlight
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 p-6 backdrop-blur-sm sm:p-8">
              <h3 className="mb-4 font-serif text-lg">Defalcare taxe</h3>
              <BreakdownBar
                segments={segments}
                total={result.totalTaxes}
                formatValue={fmt}
              />
            </div>

            <div className="animate-in animate-in-delay-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 p-6 backdrop-blur-sm sm:p-8">
              <h3 className="mb-4 font-serif text-lg">Detalii calcul</h3>
              <dl className="space-y-3 text-sm">
                <DetailRow
                  label="Venit net anual"
                  value={fmt(result.netIncome)}
                  sub="Brut − cheltuieli deductibile"
                />
                <DetailRow
                  label="CAS (25%)"
                  value={fmt(result.cas)}
                  sub={casLabel}
                />
                <DetailRow
                  label="CASS (10%)"
                  value={fmt(result.cass)}
                  sub={cassSub}
                />
                <DetailRow
                  label="Bază impozabilă"
                  value={fmt(
                    Math.max(0, result.netIncome - result.cas - result.cass),
                  )}
                  sub="Venit net − CAS − CASS"
                />
                <DetailRow
                  label="Impozit pe venit"
                  value={fmt(result.incomeTax)}
                  sub="10% din baza impozabilă"
                />
                <DetailRow
                  label="Rată efectivă (pe net)"
                  value={formatPercent(result.effectiveRateOnNet)}
                />
              </dl>
            </div>
          </section>
        </div>

        <section className="animate-in animate-in-delay-3 mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-6 sm:p-8">
          <h3 className="mb-4 font-serif text-lg">
            Praguri 2026 (6 · 12 · 24 · 72 salarii minime)
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ThresholdCard
              title="CASS minim"
              salaries={6}
              amount={result.thresholds.cassMin}
              note={`CASS minim ${fmt(result.thresholds.cassMin * 0.1)} dacă venit sub 6 salarii`}
              formatAmount={fmt}
              formatSalary={fmt}
            />
            <ThresholdCard
              title="CAS — prag 1"
              salaries={12}
              amount={result.thresholds.cas12}
              note={`CAS obligatoriu ${fmt(result.thresholds.cas12 * 0.25)}`}
              formatAmount={fmt}
              formatSalary={fmt}
            />
            <ThresholdCard
              title="CAS — prag 2"
              salaries={24}
              amount={result.thresholds.cas24}
              note={`CAS obligatoriu ${fmt(result.thresholds.cas24 * 0.25)}`}
              formatAmount={fmt}
              formatSalary={fmt}
            />
            <ThresholdCard
              title="CASS maxim"
              salaries={72}
              amount={result.thresholds.cassMax}
              note={`CASS plafon ${fmt(result.thresholds.cassMax * 0.1)}`}
              formatAmount={fmt}
              formatSalary={fmt}
            />
          </div>
          <p className="mt-5 text-xs leading-relaxed text-[var(--text-muted)]">
            Simulare orientativă pentru PFA în sistem real (venit − cheltuieli).
            Plafoanele folosesc salariul minim de la 1 ianuarie 2026, indiferent
            de majorările ulterioare. Obligațiile se declară prin Declarația
            Unică (D212), termen plată 25 mai 2027 pentru veniturile din 2026.
            Pentru normă de venit, cumul cu alte venituri sau cazuri speciale,
            consultă un contabil.
          </p>
        </section>
      </div>
    </>
  )
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2.5">
      <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </p>
      <p
        className={`mt-0.5 text-sm font-medium tabular-nums ${highlight ? 'text-[var(--accent-2)]' : 'text-[var(--text)]'}`}
      >
        {value}
      </p>
    </div>
  )
}

function DetailRow({
  label,
  value,
  sub,
}: {
  label: string
  value: string
  sub?: string
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)]/60 pb-3 last:border-0 last:pb-0">
      <dt className="text-[var(--text-muted)]">{label}</dt>
      <dd className="text-right">
        <span className="font-medium tabular-nums text-[var(--text)]">
          {value}
        </span>
        {sub && (
          <span className="mt-0.5 block text-xs text-[var(--text-muted)]">
            {sub}
          </span>
        )}
      </dd>
    </div>
  )
}

function ThresholdCard({
  title,
  salaries,
  amount,
  note,
  formatAmount,
  formatSalary,
}: {
  title: string
  salaries: number
  amount: number
  note: string
  formatAmount: (ron: number) => string
  formatSalary: (ron: number) => string
}) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-[var(--accent)]">
        {title}
      </p>
      <p className="mt-1 font-serif text-2xl text-[var(--text)]">
        {formatAmount(amount)}
      </p>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        {salaries} × {formatSalary(MIN_SALARY_2026)}
      </p>
      <p className="mt-2 text-[11px] leading-snug text-[var(--text-muted)]">
        {note}
      </p>
    </div>
  )
}

export default App