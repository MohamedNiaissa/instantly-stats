// Instantly v2 campaign.status is a numeric enum:
// 0 draft, 1 active, 2 paused, 3 completed, 4 running subsequences,
// -1 accounts unhealthy, -2 bounce protect, -99 account suspended.
export function getStatusMeta(statusCode) {
  switch (statusCode) {
    case 1:
      return { key: 'active', label: 'Active', color: 'good' }
    case 4:
      return { key: 'active', label: 'Active · subsequences', color: 'good' }
    case 2:
      return { key: 'paused', label: 'Paused', color: 'warning' }
    case 3:
      return { key: 'completed', label: 'Completed', color: 'accent' }
    case 0:
      return { key: 'draft', label: 'Draft', color: 'muted' }
    case -1:
      return { key: 'error', label: 'Accounts unhealthy', color: 'critical' }
    case -2:
      return { key: 'error', label: 'Bounce protect', color: 'critical' }
    case -99:
      return { key: 'error', label: 'Suspended', color: 'critical' }
    default:
      return { key: 'unknown', label: 'Unknown', color: 'muted' }
  }
}

export const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'paused', label: 'Paused' },
  { key: 'completed', label: 'Completed' },
  { key: 'draft', label: 'Draft' },
]
