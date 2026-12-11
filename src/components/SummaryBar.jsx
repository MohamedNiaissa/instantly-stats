import { formatNumber, formatPercent } from '../lib/format'

function Divider() {
  return <span className="hidden sm:block w-px self-stretch my-1.5" style={{ backgroundColor: 'var(--border)' }} />
}

function StatTile({ label, value, sublabel }) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-2 min-w-[7rem]">
      <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
        {label}
      </span>
      <span className="text-xl font-semibold" style={{ color: 'var(--ink-primary)' }}>
        {value}
      </span>
      {sublabel && (
        <span className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
          {sublabel}
        </span>
      )}
    </div>
  )
}

export default function SummaryBar({ selectedCount, aggregate }) {
  return (
    <div className="sticky top-14 z-20 border-b" style={{ backgroundColor: 'color-mix(in srgb, var(--surface) 95%, transparent)', borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
        {selectedCount === 0 ? (
          <p className="text-sm py-2.5" style={{ color: 'var(--ink-muted)' }}>
            Select campaigns below to see aggregated stats.
          </p>
        ) : (
          <div className="flex flex-wrap items-stretch gap-x-1 gap-y-1 overflow-x-auto">
            <StatTile label="Initial sent" value={formatNumber(aggregate.initialSent)} />
            <Divider />
            <StatTile label="Opened" value={formatNumber(aggregate.opened)} sublabel={`${formatPercent(aggregate.openRate)} rate`} />
            <Divider />
            <StatTile
              label="Human replies"
              value={formatNumber(aggregate.replied)}
              sublabel={`${formatPercent(aggregate.replyRate)} rate`}
            />
            <Divider />
            <StatTile label="Bounced" value={formatNumber(aggregate.bounced)} sublabel={`${formatPercent(aggregate.bounceRate)} rate`} />
            <span className="ml-auto self-center text-xs pr-1 whitespace-nowrap" style={{ color: 'var(--ink-muted)' }}>
              {selectedCount} campaign{selectedCount === 1 ? '' : 's'} selected
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
