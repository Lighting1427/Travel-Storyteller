import { Star, Award, MapPin, Play } from 'lucide-react'
import type { Place } from '../types'

interface PlaceCardProps {
  place: Place
  rank: number
  isActive?: boolean
  onPlay?: (place: Place) => void
}

const MOCK_DATA: Record<string, { stars: number; reviews: string }> = {}

function getMockData(name: string) {
  if (!MOCK_DATA[name]) {
    const reviews = Math.floor(100 + Math.random() * 15000).toLocaleString()
    MOCK_DATA[name] = {
      stars: parseFloat((4.3 + Math.random() * 0.7).toFixed(1)),
      reviews: reviews,
    }
  }
  return MOCK_DATA[name]
}

export default function PlaceCard({ place, isActive, onPlay }: PlaceCardProps) {
  const { stars, reviews } = getMockData(place.name)

  return (
    <div 
      className={`px-4 py-3 border-b border-white/5 transition-colors hover:bg-white/5 ${
        isActive ? 'bg-white/10 border-l-2 border-l-orange-500' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-1">
        <h2 className={`font-bold text-xl leading-tight pr-2 ${isActive ? 'text-orange-400' : 'text-white'}`}>
          {place.name}
        </h2>
        <button
          id={`btn-play-${place.name.replace(/\s+/g, '-').toLowerCase()}`}
          onClick={(e) => { e.stopPropagation(); onPlay?.(place) }}
          className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center transition-all hover:scale-110 hover:bg-white/10"
          style={{ background: 'rgba(30, 37, 53, 0.9)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
          title={`เล่าเรื่อง ${place.name}`}
        >
          <Play size={14} fill="#6b7280" className="text-gray-500 ml-0.5" />
        </button>
      </div>
      <p className="text-gray-400 text-xs mb-3">{place.type}</p>
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1 text-yellow-400 text-xs font-medium">
          <Star size={11} fill="currentColor" />
          <span>{stars}</span>
        </div>
        <span className="text-gray-600">•</span>
        <span className="text-gray-400 text-xs">{reviews} รีวิว</span>
        {(place.category === 'history' || place.category === 'temple') && (
          <span></span>
        )}
        <div className="flex items-center gap-1 text-gray-400 text-xs ml-auto">
          <MapPin size={10} />
          <span>{place.time_text}</span>
        </div>
      </div>
    </div>
  )
}
