import { MapPin, Sparkles, Navigation } from 'lucide-react'

interface HeroCardProps {
  totalPlaces: number
  nearestPlace?: string
  nearestTime?: string
}

export default function HeroCard({ totalPlaces, nearestPlace, nearestTime }: HeroCardProps) {
  return (
    <div className="mx-4 mb-4 rounded-2xl overflow-hidden relative"
      style={{
        background: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 35%, #f97316 70%, #fb923c 100%)',
        boxShadow: '0 8px 32px rgba(249,115,22,0.35)',
      }}
    >
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative p-5">
        {/* Icon + Title */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <MapPin size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">Travel Storyteller</h1>
            <p className="text-orange-100 text-xs font-medium flex items-center gap-1">
              พบ <span className="text-white font-bold">{totalPlaces}</span> สถานที่ที่น่าสนใจรอบคุณ
              <Sparkles size={11} className="text-yellow-300" />
            </p>
          </div>
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 flex-wrap">
          {nearestPlace && (
            <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-medium flex items-center gap-1">
              <Navigation size={10} />
              {nearestPlace}
            </span>
          )}
          <span className="px-3 py-1 rounded-full bg-orange-900/50 text-orange-100 text-xs font-medium">
            ใกล้ที่สุด
          </span>
          {nearestTime && (
            <span className="px-3 py-1 rounded-full bg-white/10 text-orange-100 text-xs flex items-center gap-1">
              ⏱ {nearestTime}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
