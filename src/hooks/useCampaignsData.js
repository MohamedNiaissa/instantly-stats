import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiAuthError, ApiKeyMissingError, fetchAllCampaigns, fetchCampaignsAnalytics } from '../lib/instantlyApi'

// "Initial sent" is new_leads_contacted_count — the count of distinct leads who were sent the
// first-step email, which is what "initial sent" means: one per person in the campaign, not
// per email (a lead can receive several follow-ups, which shouldn't inflate this number).
//
// This isn't contacted_count, despite contacted_count's own description ("leads for whom the
// sequence has started") sounding like the same thing. Checked both fields across all 109 real
// campaigns in this workspace: new_leads_contacted_count matches leads_count exactly every time
// leads_count is nonzero — consistent with "one entry per lead." contacted_count instead matches
// emails_sent_count (total sends, follow-ups included) on most completed/reused campaigns — e.g.
// one campaign with 109 leads had contacted_count of 416. It only agreed with the leads/initial
// read on campaigns still in their first pass, which is what made it look right on a single
// spot-check earlier. It comes from the same bulk /campaigns/analytics call as everything else
// here — no extra per-campaign request needed.
function mergeCampaign(campaign, analytics) {
  const a = analytics || {}
  const totalSent = a.emails_sent_count ?? 0

  return {
    id: campaign.id,
    name: campaign.name,
    status: campaign.status,
    isEvergreen: campaign.is_evergreen,
    createdAt: campaign.timestamp_created,

    initialSent: a.new_leads_contacted_count ?? 0,
    totalSent,

    leadsCount: a.leads_count ?? 0,
    contactedCount: a.contacted_count ?? 0,
    newLeadsContactedCount: a.new_leads_contacted_count ?? 0,
    completedCount: a.completed_count ?? 0,

    opened: a.open_count_unique ?? 0,
    openedTotal: a.open_count ?? 0,
    clicked: a.link_click_count_unique ?? 0,
    clickedTotal: a.link_click_count ?? 0,

    // Human replies. reply_count/_unique already exclude automatic replies (out-of-office, etc.)
    // — those are tracked separately below, matching the split Instantly's own UI makes.
    replied: a.reply_count ?? 0,
    repliedUnique: a.reply_count_unique ?? 0,
    repliedAutomatic: a.reply_count_automatic ?? 0,
    repliedAutomaticUnique: a.reply_count_automatic_unique ?? 0,

    bounced: a.bounced_count ?? 0,
    unsubscribed: a.unsubscribed_count ?? 0,
  }
}

/**
 * Loads campaigns + analytics. `onAuthError(message)` is called whenever the stored API key is
 * missing or gets rejected by Instantly (401) — the caller is expected to clear it and bounce
 * back to the "enter your API key" screen rather than treat this as a dead-end error state.
 */
export function useCampaignsData(onAuthError) {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(true)
  const [toasts, setToasts] = useState([])
  const toastSeq = useRef(0)
  const startedRef = useRef(false)

  const pushToast = useCallback((message) => {
    const id = ++toastSeq.current
    setToasts((prev) => [...prev, { id, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 6000)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const load = useCallback(async () => {
    setLoading(true)

    try {
      const [rawCampaigns, analytics] = await Promise.all([fetchAllCampaigns(), fetchCampaignsAnalytics()])
      const analyticsByCampaign = new Map(analytics.map((a) => [a.campaign_id, a]))
      const merged = rawCampaigns.map((c) => mergeCampaign(c, analyticsByCampaign.get(c.id)))
      // Newest first. Campaigns without a created timestamp (shouldn't normally happen) sort last.
      merged.sort((a, b) => (b.createdAt ? Date.parse(b.createdAt) : 0) - (a.createdAt ? Date.parse(a.createdAt) : 0))
      setCampaigns(merged)
    } catch (err) {
      if (err instanceof ApiAuthError || err instanceof ApiKeyMissingError) {
        onAuthError?.(err.message)
      } else {
        pushToast(err.message || 'Failed to load campaign data.')
      }
    } finally {
      setLoading(false)
    }
  }, [pushToast, onAuthError])

  useEffect(() => {
    if (startedRef.current) return
    startedRef.current = true
    load()
  }, [load])

  return { campaigns, loading, toasts, dismissToast, reload: load }
}
