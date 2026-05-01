// Shared TypeScript types

export interface Place {
  name: string
  type: string
  category: 'temple' | 'history' | 'food' | 'nature' | string
  lat: number | null
  lon: number | null
  distance_m: number | null
  distance_text: string
  time_text: string
  tags?: Record<string, string>
}

export interface StoryPlace {
  name: string
  why: string
}

export interface Story {
  headline: string
  spoken_text: string
  places: StoryPlace[]
  safety_note: string
  audio_url: string | null
}

export type FilterCategory = 'all' | 'temple' | 'history' | 'food' | 'nature'

export interface GeoLocation {
  lat: number
  lng: number
  accuracy?: number
}
