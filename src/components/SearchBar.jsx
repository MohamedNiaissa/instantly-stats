import { CloseIcon, SearchIcon } from './icons'

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full sm:w-72">
      <SearchIcon
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
        style={{ color: 'var(--ink-muted)' }}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search campaigns by name…"
        aria-label="Search campaigns by name"
        className="w-full rounded-full border pl-9 pr-9 py-1.5 text-sm outline-none transition-colors"
        style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border)', color: 'var(--ink-primary)' }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 cursor-pointer transition-colors"
          style={{ color: 'var(--ink-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--gridline)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <CloseIcon className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
