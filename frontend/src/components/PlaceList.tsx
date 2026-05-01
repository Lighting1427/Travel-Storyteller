import { SlidersHorizontal, MapPin } from 'lucide-react'
import type { FilterCategory, Place } from '../types'
import PlaceCard from './PlaceCard'

interface PlaceListProps {
  places: Place[]
  loading: boolean
  filter: FilterCategory
  activePlace: Place | null
  onPlayPlace: (place: Place) => void
  error?: string | null
}

export default function PlaceList({ places, loading, filter, activePlace, onPlayPlace, error }: PlaceListProps) {
  const filtered = filter === 'all' ? places : places.filter(p => p.category === filter)

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex items-center justify-between px-4 mb-3">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-orange-400" />
          <span className="text-white text-sm font-semibold">สถานที่ใกล้เคียง</span>
          <span className="text-gray-500 text-xs">• เรียงตามระยะทาง</span>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-gray-400 transition-colors hover:text-white"
          style={{ background: 'rgba(30,37,53,0.8)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <SlidersHorizontal size={12} />
          กรอง
        </button>
      </div>

      {/* List */}
      <div className="glass rounded-2xl mx-4 overflow-hidden divide-y divide-white/5">
        {loading ? (
          // Skeleton
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-4">
              <div className="skeleton w-12 h-12 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-32 rounded" />
                <div className="skeleton h-2 w-24 rounded" />
                <div className="skeleton h-2 w-40 rounded" />
              </div>
              <div className="skeleton w-9 h-9 rounded-full" />
            </div>
          ))
        ) : error ? (
          <div className="py-10 text-center text-red-400 text-sm">
            <p className="text-2xl mb-2">⚠️</p>
            <p>{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-gray-500 text-sm">
            <p className="text-2xl mb-2">🔍</p>
            <p>ไม่พบสถานที่ในหมวดนี้</p>
          </div>
        ) : (
          <>
            {filtered.map((place, i) => (
              <PlaceCard
                key={`${place.name}-${i}`}
                place={place}
                rank={i + 1}
                isActive={activePlace?.name === place.name}
                onPlay={onPlayPlace}
              />
            ))}
            {filtered.length >= 5 && (
              <div className="px-4 py-3 text-center">
                <span className="text-xs text-orange-400">+ อีก {filtered.length - 5} สถานที่ในระยะ 5 กม.</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
