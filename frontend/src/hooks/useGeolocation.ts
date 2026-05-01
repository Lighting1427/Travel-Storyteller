import { useState, useEffect } from 'react'
import type { GeoLocation } from '../types'

type Status = 'idle' | 'loading' | 'success' | 'error'

export function useGeolocation() {
  const [location, setLocation] = useState<GeoLocation | null>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('error')
      setError('เบราว์เซอร์นี้ไม่รองรับ Geolocation')
      return
    }
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        })
        setStatus('success')
      },
      (err) => {
        setStatus('error')
        setError(err.message || 'ไม่สามารถรับตำแหน่งได้')
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    )
  }, [])

  return { location, status, error }
}
