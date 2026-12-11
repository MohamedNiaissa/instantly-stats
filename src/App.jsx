import { useCallback, useMemo, useState } from 'react'
import TopBar from './components/TopBar'
import SummaryBar from './components/SummaryBar'
import FilterPills from './components/FilterPills'
import SearchBar from './components/SearchBar'
import CampaignCard from './components/CampaignCard'
import CardSkeleton from './components/CardSkeleton'
import Pagination from './components/Pagination'
import DetailPanel from './components/DetailPanel'
import ToastStack from './components/ToastStack'
import ApiKeyPrompt from './components/ApiKeyPrompt'
import { useDarkMode } from './hooks/useDarkMode'
import { useApiKey } from './hooks/useApiKey'
import { useCampaignsData } from './hooks/useCampaignsData'
import { getStatusMeta } from './lib/campaignStatus'
import { computeAggregate } from './lib/metrics'

const PAGE_SIZE = 9

export default function App() {
  const [isDark, setIsDark] = useDarkMode()
  const { apiKey, saveApiKey, clearApiKey } = useApiKey()
  const [keyError, setKeyError] = useState(null)
  const toggleDark = () => setIsDark((d) => !d)

  // Called when a request comes back unauthorized — bounce back to the key-entry screen rather
  // than leaving the dashboard stuck on a dead-end error state.
  const handleAuthError = useCallback(
    (message) => {
      clearApiKey()
      setKeyError(message)
    },
    [clearApiKey],
  )

  if (!apiKey) {
    return (
      <ApiKeyPrompt
        isDark={isDark}
        onToggleDark={toggleDark}
        error={keyError}
        onSubmit={(key) => {
          setKeyError(null)
          saveApiKey(key)
        }}
      />
    )
  }

  return <Dashboard isDark={isDark} onToggleDark={toggleDark} onDisconnect={clearApiKey} onAuthError={handleAuthError} />
}

function Dashboard({ isDark, onToggleDark, onDisconnect, onAuthError }) {
  const { campaigns, loading, toasts, dismissToast } = useCampaignsData(onAuthError)

  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [panelCampaignId, setPanelCampaignId] = useState(null)
  const [panelOpen, setPanelOpen] = useState(false)

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openDetail = (id) => {
    setPanelCampaignId(id)
    setPanelOpen(true)
  }
  const closeDetail = () => setPanelOpen(false)

  const statusCounts = useMemo(() => {
    const counts = { all: campaigns.length, active: 0, paused: 0, completed: 0, draft: 0 }
    for (const c of campaigns) {
      const key = getStatusMeta(c.status).key
      if (key in counts) counts[key] += 1
    }
    return counts
  }, [campaigns])

  const filteredCampaigns = useMemo(() => {
    let list = campaigns
    if (statusFilter !== 'all') {
      list = list.filter((c) => getStatusMeta(c.status).key === statusFilter)
    }
    const query = searchQuery.trim().toLowerCase()
    if (query) {
      list = list.filter((c) => c.name?.toLowerCase().includes(query))
    }
    return list
  }, [campaigns, statusFilter, searchQuery])

  // Jump back to page 1 whenever the filter/search changes the result set. Adjusting state
  // during render (rather than in an effect) avoids an extra commit — React restarts the
  // render immediately with the reset value. See https://react.dev/learn/you-might-not-need-an-effect
  const [resetKey, setResetKey] = useState({ statusFilter, searchQuery })
  if (resetKey.statusFilter !== statusFilter || resetKey.searchQuery !== searchQuery) {
    setResetKey({ statusFilter, searchQuery })
    setPage(1)
  }

  const totalPages = Math.max(1, Math.ceil(filteredCampaigns.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)

  const pagedCampaigns = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredCampaigns.slice(start, start + PAGE_SIZE)
  }, [filteredCampaigns, currentPage])

  const selectedCampaigns = useMemo(() => campaigns.filter((c) => selectedIds.has(c.id)), [campaigns, selectedIds])
  const aggregate = useMemo(() => computeAggregate(selectedCampaigns), [selectedCampaigns])

  const panelCampaign = useMemo(
    () => campaigns.find((c) => c.id === panelCampaignId) || null,
    [campaigns, panelCampaignId],
  )

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--surface)' }}>
      <TopBar isDark={isDark} onToggleDark={onToggleDark} onDisconnect={onDisconnect} />
      <SummaryBar selectedCount={selectedIds.size} aggregate={aggregate} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <FilterPills active={statusFilter} onChange={setStatusFilter} counts={statusCounts} />
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>

        <div className="mt-5 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: PAGE_SIZE }).map((_, i) => <CardSkeleton key={i} />)
            : pagedCampaigns.map((c) => (
                <CampaignCard
                  key={c.id}
                  campaign={c}
                  isSelected={selectedIds.has(c.id)}
                  onToggleSelect={toggleSelect}
                  onOpenDetail={openDetail}
                />
              ))}
        </div>

        {!loading && filteredCampaigns.length === 0 && (
          <p className="text-center text-sm py-16" style={{ color: 'var(--ink-muted)' }}>
            No campaigns match {searchQuery.trim() ? 'this search' : 'this filter'}.
          </p>
        )}

        {!loading && filteredCampaigns.length > 0 && (
          <>
            <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
            <p className="mt-2 text-center text-xs" style={{ color: 'var(--ink-muted)' }}>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredCampaigns.length)} of{' '}
              {filteredCampaigns.length}
            </p>
          </>
        )}
      </main>

      <DetailPanel campaign={panelCampaign} isOpen={panelOpen} onClose={closeDetail} />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
