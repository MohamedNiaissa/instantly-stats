export default function CardSkeleton() {
  return (
    <div className="rounded-xl border p-4" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-card)' }}>
      <div className="h-4 w-2/3 rounded skeleton-pulse" style={{ backgroundColor: 'var(--gridline)' }} />
      <div className="h-5 w-24 rounded-full mt-3 skeleton-pulse" style={{ backgroundColor: 'var(--gridline)' }} />
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-14 rounded-lg skeleton-pulse" style={{ backgroundColor: 'var(--gridline)' }} />
        ))}
      </div>
    </div>
  )
}
