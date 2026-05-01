import { useState, useCallback } from 'react'
import type { Place, Story } from '../types'

const BASE_URL = '' // proxied by Vite

export function usePlaces() {
  const [places, setPlaces] = useState<Place[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPlaces = useCallback(async (lat: number, lng: number, radius = 1000) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${BASE_URL}/api/places?lat=${lat}&lng=${lng}&radius=${radius}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setPlaces(data.places || [])
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด')
    } finally {
      setLoading(false)
    }
  }, [])

  return { places, loading, error, fetchPlaces }
}

export function useStory() {
  const [story, setStory] = useState<Story | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateStory = useCallback(
    async (lat: number, lng: number, userGoal: string, speak = true) => {
      setLoading(true)
      setError(null)
      setStory(null)
      try {
        const res = await fetch(`${BASE_URL}/api/story`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat, lng, user_goal: userGoal, speak }),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        setStory(data)
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด')
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const clearStory = useCallback(() => {
    setStory(null)
    setError(null)
  }, [])

  return { story, loading, error, generateStory, clearStory }
}
