interface Segment {
  key: string
  label: string
  value: number
  color: string
}

interface BreakdownBarProps {
  segments: Segment[]
  total: number
  formatValue: (ron: number) => string
}

export function BreakdownBar({ segments, total, formatValue }: BreakdownBarProps) {
  const safeTotal = total > 0 ? total : 1

  return (
    <div className="space-y-4">
      <div className="flex h-3 overflow-hidden rounded-full bg-[var(--ring-bg)]">
        {segments.map((seg) =>
          seg.value > 0 ? (
            <div
              key={seg.key}
              className="h-full transition-all duration-500 ease-out"
              style={{
                width: `${(seg.value / safeTotal) * 100}%`,
                backgroundColor: seg.color,
              }}
              title={`${seg.label}: ${formatValue(seg.value)}`}
            />
          ) : null,
        )}
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {segments.map((seg) => (
          <li
            key={seg.key}
            className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5"
          >
            <span className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              {seg.label}
            </span>
            <span className="text-sm font-medium tabular-nums text-[var(--text)]">
              {formatValue(seg.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}