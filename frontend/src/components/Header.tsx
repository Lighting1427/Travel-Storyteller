import { Wifi, MapPin } from 'lucide-react'

interface HeaderProps {
  totalPlaces: number
  accuracy?: number
  locationLoading: boolean
}

export default function Header({ totalPlaces, accuracy, locationLoading }: HeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 text-xs">
      {/* GPS Status */}
      <div className="flex items-center gap-1.5">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <MapPin size={11} className="text-emerald-400" />
        <span className="text-emerald-400 font-semibold">GPS</span>
        {locationLoading ? (
          <span className="text-gray-500">• กำลังรับพิกัด...</span>
        ) : accuracy ? (
          <span className="text-gray-500">• ±{Math.round(accuracy)} ม.</span>
        ) : null}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 text-gray-400">
        <div className="flex items-center gap-1">
          <Wifi size={11} className="text-orange-400" />
          <span>
            <span className="text-white font-semibold">{totalPlaces}</span> สถานที่ใกล้เคียง
          </span>
        </div>
      </div>
    </div>
  )
}
