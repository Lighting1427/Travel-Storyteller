import { Star, Award, MapPin } from 'lucide-react'
import type { Place } from '../types'

interface FeaturedPlaceProps {
  place: Place
}

const PLACE_ICONS: Record<string, string> = {
  temple: '🏛️',
  history: '🏰',
  food: '🍜',
  nature: '🌿',
}

const MOCK_RATINGS: Record<string, { stars: number; reviews: string }> = {}

function getRating(name: string) {
  if (!MOCK_RATINGS[name]) {
    const stars = (4.5 + Math.random() * 0.5).toFixed(1)
    const reviews = (5000 + Math.floor(Math.random() * 15000)).toLocaleString()
    MOCK_RATINGS[name] = { stars: parseFloat(stars), reviews }
  }
  return MOCK_RATINGS[name]
}

export default function FeaturedPlace({ place }: FeaturedPlaceProps) {
  const icon = PLACE_ICONS[place.category] || '📍'
  const { stars, reviews } = getRating(place.name)

  return (
    <div className="mx-4 mb-4 rounded-2xl overflow-hidden relative glass" style={{ boxShadow: 'rgba(0, 0, 0, 0.4) 0px 4px 24px' }}>
      <div className="relative h-32 flex items-end p-4" style={{ background: 'linear-gradient(135deg, rgb(30, 58, 95) 0%, rgb(30, 45, 82) 50%, rgb(15, 31, 61) 100%)' }}>
        <div className="absolute top-4 left-4 w-14 h-14 rounded-xl flex items-center justify-center text-3xl" style={{ background: 'rgba(30, 50, 90, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
          {icon}
        </div>
        <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold" style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'rgb(16, 185, 129)', border: '1px solid rgb(16, 185, 129)' }}>
          {place.distance_text}
        </div>
        <div className="absolute bottom-3 right-4 flex items-center gap-1 text-yellow-400 text-xs">
          <Star size={12} fill="currentColor" />
          <span className="font-bold">{stars}</span>
          <span className="text-gray-400">• {reviews} รีวิว</span>
        </div>
      </div>
      <div className="px-4 py-3">
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-white font-bold text-xl leading-tight">{place.name}</h2>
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
            <span>
            </span>
          )}
          <div className="flex items-center gap-1 text-gray-400 text-xs ml-auto">
            <MapPin size={10} />
            <span>{place.time_text}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
