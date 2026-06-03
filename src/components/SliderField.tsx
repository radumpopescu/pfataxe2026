interface SliderFieldProps {
  label: string
  hint?: string
  value: number
  displayValue: string
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  formatAxis?: (value: number) => string
}

export function SliderField({
  label,
  hint,
  value,
  displayValue,
  min,
  max,
  step = 1,
  onChange,
  formatAxis = (n) => n.toLocaleString('ro-RO'),
}: SliderFieldProps) {
  const percent = max > min ? ((value - min) / (max - min)) * 100 : 0

  return (
    <div className="group">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <label className="text-sm font-medium text-[var(--text)]">{label}</label>
          {hint && (
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{hint}</p>
          )}
        </div>
        <span className="font-serif text-xl text-[var(--accent)] tabular-nums">
          {displayValue}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider-input w-full"
          style={
            {
              '--fill': `${percent}%`,
            } as React.CSSProperties
          }
        />
        <div className="mt-1.5 flex justify-between text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          <span>{formatAxis(min)}</span>
          <span>{formatAxis(max)}</span>
        </div>
      </div>
    </div>
  )
}