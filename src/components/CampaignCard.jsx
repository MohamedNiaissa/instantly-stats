import StatusBadge from './StatusBadge'
import { formatNumber } from '../lib/format'

function QuickStat({ label, value }) {
  return (
    <div className="rounded-lg py-2 text-center" style={{ backgroundColor: 'var(--surface)' }}>
      <div className="text-base font-semibold" style={{ color: 'var(--ink-primary)' }}>
        {value}
      </div>
      <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
        {label}
      </div>
    </div>
  )
}

export default function CampaignCard({ campaign, isSelected, onToggleSelect, onOpenDetail }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenDetail(campaign.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpenDetail(campaign.id)
        }
      }}
      className="relative rounded-xl border p-4 cursor-pointer transition-all duration-150 hover:-translate-y-0.5"
      style={{
        borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
        backgroundColor: 'var(--surface-card)',
        boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
      }}
    >
      {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className="absolute top-3.5 left-3.5 z-10 cursor-pointer" onClick={(e) => e.stopPropagation()}>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(campaign.id)}
          aria-label={`Select ${campaign.name} for summary stats`}
          className="w-4 h-4 rounded cursor-pointer"
          style={{ accentColor: 'var(--accent)' }}
        />
      </label>

      <div className="pl-7">
        <h3 className="font-medium leading-snug line-clamp-2 pr-1" style={{ color: 'var(--ink-primary)' }}>
          {campaign.name}
        </h3>
        <div className="mt-2">
          <StatusBadge statusCode={campaign.status} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <QuickStat label="Initial sent" value={formatNumber(campaign.initialSent)} />
        <QuickStat label="Opened" value={formatNumber(campaign.opened)} />
        <QuickStat label="Bounced" value={formatNumber(campaign.bounced)} />
      </div>
    </div>
  )
}
