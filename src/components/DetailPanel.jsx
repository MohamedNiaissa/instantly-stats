import StatusBadge from './StatusBadge'
import { CloseIcon } from './icons'
import { formatNumber, formatPercent, rate } from '../lib/format'

function Section({ title, children }) {
  return (
    <div className="mt-6 pt-5 border-t first:mt-0 first:pt-0 first:border-t-0" style={{ borderColor: 'var(--border)' }}>
      <h3 className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: 'var(--ink-muted)' }}>
        {title}
      </h3>
      <div className="grid grid-cols-2 gap-y-3 gap-x-3">{children}</div>
    </div>
  )
}

function Metric({ label, value, note }) {
  return (
    <div>
      <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
        {label}
      </div>
      <div className="text-sm font-medium" style={{ color: 'var(--ink-primary)' }}>
        {value}
      </div>
      {note && (
        <div className="text-[10px] mt-0.5 italic" style={{ color: 'var(--ink-muted)' }}>
          {note}
        </div>
      )}
    </div>
  )
}

export default function DetailPanel({ campaign, isOpen, onClose }) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full sm:w-[420px] border-l shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border)' }}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label={campaign ? `${campaign.name} details` : 'Campaign details'}
      >
        {campaign && (
          <div className="h-full overflow-y-auto p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold break-words" style={{ color: 'var(--ink-primary)' }}>
                  {campaign.name}
                </h2>
                <div className="mt-2">
                  <StatusBadge statusCode={campaign.status} />
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="rounded-full p-2 shrink-0 cursor-pointer transition-colors"
                style={{ color: 'var(--ink-secondary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--gridline)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <CloseIcon />
              </button>
            </div>

            <Section title="Sending">
              <Metric label="Initial sent" value={formatNumber(campaign.initialSent)} />
              <Metric label="Total sent (incl. follow-ups)" value={formatNumber(campaign.totalSent)} />
            </Section>

            <Section title="Opens & clicks">
              <Metric label="Opened (unique)" value={formatNumber(campaign.opened)} />
              <Metric label="Open rate" value={formatPercent(rate(campaign.opened, campaign.totalSent))} />
              <Metric label="Opened (total)" value={formatNumber(campaign.openedTotal)} />
              <Metric label="Clicked (unique)" value={formatNumber(campaign.clicked)} />
              <Metric label="Click rate" value={formatPercent(rate(campaign.clicked, campaign.totalSent))} />
              <Metric label="Clicked (total)" value={formatNumber(campaign.clickedTotal)} />
            </Section>

            <Section title="Replies">
              <Metric label="Human replies (unique)" value={formatNumber(campaign.repliedUnique)} />
              <Metric label="Human reply rate" value={formatPercent(rate(campaign.repliedUnique, campaign.totalSent))} />
              <Metric label="Human replies (total)" value={formatNumber(campaign.replied)} />
              <Metric
                label="Automated replies (unique)"
                value={formatNumber(campaign.repliedAutomaticUnique)}
                note="out-of-office, auto-reply, etc."
              />
              <Metric label="Automated replies (total)" value={formatNumber(campaign.repliedAutomatic)} />
            </Section>

            <Section title="Deliverability">
              <Metric label="Bounced" value={formatNumber(campaign.bounced)} />
              <Metric label="Bounce rate" value={formatPercent(rate(campaign.bounced, campaign.totalSent))} />
              <Metric label="Unsubscribed" value={formatNumber(campaign.unsubscribed)} />
            </Section>

            <Section title="Leads">
              <Metric label="Total leads" value={formatNumber(campaign.leadsCount)} />
              <Metric label="Contacted" value={formatNumber(campaign.contactedCount)} />
              <Metric label="New leads contacted" value={formatNumber(campaign.newLeadsContactedCount)} />
              <Metric label="Completed sequence" value={formatNumber(campaign.completedCount)} />
            </Section>
          </div>
        )}
      </aside>
    </>
  )
}
