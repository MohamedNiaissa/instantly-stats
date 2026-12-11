import { rate } from './format'

/** Aggregates the selected campaigns into the Top Summary Bar numbers. */
export function computeAggregate(campaigns) {
  const totals = campaigns.reduce(
    (acc, c) => {
      acc.initialSent += c.initialSent || 0
      acc.opened += c.opened || 0
      acc.replied += c.repliedUnique || 0
      acc.bounced += c.bounced || 0
      return acc
    },
    { initialSent: 0, opened: 0, replied: 0, bounced: 0 },
  )

  return {
    ...totals,
    openRate: rate(totals.opened, totals.initialSent),
    replyRate: rate(totals.replied, totals.initialSent),
    bounceRate: rate(totals.bounced, totals.initialSent),
  }
}
