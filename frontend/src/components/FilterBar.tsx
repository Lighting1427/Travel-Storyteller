import type { FilterCategory } from '../types'

const FILTERS: { key: FilterCategory; label: string; icon: string }[] = [
  { key: 'all', label: 'ทั้งหมด', icon: '🗺️' },
  { key: 'temple', label: 'วัด', icon: '🏛️' },
  { key: 'history', label: 'ประวัติศาสตร์', icon: '📜' },
  { key: 'nature', label: 'ธรรมชาติ', icon: '🌿' },
]

interface FilterBarProps {
  active: FilterCategory
  onChange: (cat: FilterCategory) => void
  counts: Partial<Record<FilterCategory, number>>
}

export default function FilterBar({ active, onChange, counts }: FilterBarProps) {
  return (
    <div className="px-4 mb-4">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
        {FILTERS.map(({ key, label, icon }) => {
          const isActive = active === key
          const count = key === 'all' ? undefined : counts[key]
          return (
            <button
              key={key}
              id={`filter-${key}`}
              onClick={() => onChange(key)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all duration-200"
              style={
                isActive
                  ? {
                      background: 'linear-gradient(135deg, #ea580c, #f97316)',
                      color: 'white',
                      boxShadow: '0 3px 12px rgba(249,115,22,0.35)',
                    }
                  : {
                      background: 'rgba(30, 37, 53, 0.8)',
                      color: '#9ca3af',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }
              }
            >
              <span>{icon}</span>
              <span>{label}</span>
              {count !== undefined && count > 0 && (
                <span
                  className="px-1.5 py-0.5 rounded-full text-[10px]"
                  style={
                    isActive
                      ? { background: 'rgba(255,255,255,0.25)', color: 'white' }
                      : { background: 'rgba(249,115,22,0.2)', color: '#f97316' }
                  }
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
