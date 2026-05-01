import { useEffect, useState, useCallback, useRef } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'

import { useGeolocation } from './hooks/useGeolocation'
import { usePlaces, useStory } from './hooks/useApi'
import type { FilterCategory, Place } from './types'

import Header from './components/Header'
import HeroCard from './components/HeroCard'
import FeaturedPlace from './components/FeaturedPlace'
import StoryButton from './components/StoryButton'
import FilterBar from './components/FilterBar'
import PlaceList from './components/PlaceList'

const USER_GOAL_DEFAULT = 'เล่าประวัติของสถานที่รอบๆ แบบสนุกๆ เหมือนฟังพอดแคสต์ประวัติศาสตร์'

export default function App() {
  const { location, status: geoStatus, error: geoError } = useGeolocation()
  const { places, loading: placesLoading, error: placesError, fetchPlaces } = usePlaces()
  const { story, loading: storyLoading, error: storyError, generateStory } = useStory()

  const [filter, setFilter] = useState<FilterCategory>('all')
  const [userGoal, setUserGoal] = useState(USER_GOAL_DEFAULT)
  const [activePlace, setActivePlace] = useState<Place | null>(null)

  const hasFetched = useRef(false)

  // Fetch places when GPS is ready
  useEffect(() => {
    if (location && !hasFetched.current) {
      hasFetched.current = true
      fetchPlaces(location.lat, location.lng)
    }
  }, [location, fetchPlaces])

  // Count places per category
  const categoryCounts: Partial<Record<FilterCategory, number>> = {
    temple: places.filter(p => p.category === 'temple').length,
    history: places.filter(p => p.category === 'history').length,
    food: places.filter(p => p.category === 'food').length,
    nature: places.filter(p => p.category === 'nature').length,
  }

  const handleGenerateStory = useCallback(() => {
    if (!location) return
    generateStory(location.lat, location.lng, userGoal, true)
  }, [location, userGoal, generateStory])

  const handlePlayPlace = useCallback((place: Place) => {
    if (!location) return
    setActivePlace(place)
    const goal = `เล่าประวัติของ ${place.name} แบบละเอียด สนุก และน่าสนใจ`
    setUserGoal(goal)
    generateStory(location.lat, location.lng, goal, true)
    // Scroll to story section
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location, generateStory])

  const nearestPlace = places[0]

  // GPS Loading Screen
  if (geoStatus === 'loading' || geoStatus === 'idle') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-8 text-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a1f2e 0%, #0f1117 100%)' }}
      >
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl mb-2"
          style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)', boxShadow: '0 8px 32px rgba(249,115,22,0.4)' }}>
          📍
        </div>
        <h2 className="text-white font-bold text-xl">Travel Storyteller</h2>
        <p className="text-gray-400 text-sm">กำลังขอสิทธิ์เข้าถึง GPS...</p>
        <div className="flex items-center gap-2 text-orange-400 text-sm">
          <Loader2 size={16} className="animate-spin" />
          <span>โปรดอนุญาตการเข้าถึงตำแหน่ง</span>
        </div>
      </div>
    )
  }

  // GPS Error Screen
  if (geoStatus === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-8 text-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a1f2e 0%, #0f1117 100%)' }}
      >
        <AlertTriangle size={48} className="text-orange-400" />
        <h2 className="text-white font-bold text-xl">ไม่สามารถรับตำแหน่งได้</h2>
        <p className="text-gray-400 text-sm">{geoError}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-3 rounded-xl text-white font-semibold"
          style={{ background: 'linear-gradient(135deg, #ea580c, #f97316)' }}
        >
          ลองใหม่
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ background: '#0f1117' }}>
      {/* Max-width container for desktop */}
      <div className="max-w-md mx-auto relative min-h-screen"
        style={{ background: 'linear-gradient(180deg, #0f1117 0%, #080c12 100%)' }}>

        {/* Header */}
        <Header
          totalPlaces={places.length}
          accuracy={location?.accuracy}
          locationLoading={placesLoading && places.length === 0}
        />

        {/* Hero Card */}
        <HeroCard
          totalPlaces={places.length}
          nearestPlace={nearestPlace?.name}
          nearestTime={nearestPlace?.time_text}
        />

        {/* Featured Place */}
        {(activePlace || nearestPlace) && <FeaturedPlace place={activePlace || nearestPlace} />}

        {/* Story Generation */}
        <div className="px-0 mb-4">
          {/* Custom goal input */}
          <div className="mx-4 mb-3">
            <input
              id="input-user-goal"
              type="text"
              value={userGoal}
              onChange={e => setUserGoal(e.target.value)}
              placeholder="ระบุสิ่งที่อยากฟัง เช่น ประวัติวัด, เรื่องผี, ตำนาน..."
              className="w-full px-4 py-2.5 rounded-xl text-sm text-gray-200 outline-none transition-all"
              style={{
                background: 'rgba(30,37,53,0.8)',
                border: '1px solid rgba(255,255,255,0.1)',
                caretColor: '#f97316',
              }}
            />
          </div>
          <StoryButton
            onGenerate={handleGenerateStory}
            loading={storyLoading}
            story={story}
            error={storyError}
            disabled={!location}
          />
        </div>

        {/* Filter Bar */}
        <FilterBar
          active={filter}
          onChange={setFilter}
          counts={categoryCounts}
        />

        {/* Place List */}
        <PlaceList
          places={places}
          loading={placesLoading}
          filter={filter}
          activePlace={activePlace}
          onPlayPlace={handlePlayPlace}
          error={placesError}
        />
      </div>
    </div>
  )
}
