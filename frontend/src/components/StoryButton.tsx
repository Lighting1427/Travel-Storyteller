import { Sparkles, Loader2, Volume2 } from 'lucide-react'
import type { Story } from '../types'
import AudioPlayer from './AudioPlayer'

interface StoryButtonProps {
  onGenerate: () => void
  loading: boolean
  story: Story | null
  error: string | null
  disabled?: boolean
}

export default function StoryButton({ onGenerate, loading, story, error, disabled }: StoryButtonProps) {
  return (
    <div className="mx-4 mb-4">
      {/* Main CTA Button */}
      {!story && (
        <button
          id="btn-start-story"
          onClick={onGenerate}
          disabled={loading || disabled}
          className="w-full py-4 rounded-2xl font-bold text-lg text-white flex items-center justify-center gap-2 transition-all duration-300"
          style={{
            background: loading || disabled
              ? 'linear-gradient(135deg, #7c3408, #9a3d0a)'
              : 'linear-gradient(135deg, #ea580c 0%, #f97316 50%, #fb923c 100%)',
            boxShadow: loading || disabled ? 'none' : '0 6px 24px rgba(249,115,22,0.45)',
            transform: loading || disabled ? 'none' : 'translateY(0)',
          }}
          onMouseEnter={e => {
            if (!loading && !disabled) {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
              ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 10px 32px rgba(249,115,22,0.6)'
            }
          }}
          onMouseLeave={e => {
            ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
            ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 24px rgba(249,115,22,0.45)'
          }}
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>กำลังสร้างเรื่องราว...</span>
            </>
          ) : (
            <>
              <span>🎯</span>
              <span>เริ่มฟังเรื่องราว</span>
              <Sparkles size={18} className="text-yellow-300" />
            </>
          )}
        </button>
      )}

      {/* Loading Progress */}
      {loading && (
        <div className="mt-4 glass rounded-xl p-4 animate-fade-up">
          <div className="flex items-center gap-3 mb-3">
            <Loader2 size={16} className="animate-spin text-orange-400" />
            <span className="text-sm text-gray-300">กำลังวิเคราะห์สถานที่รอบตัว...</span>
          </div>
          <div className="space-y-2">
            {['🗺️ สแกนสถานที่ผ่านแผนที่', '🌐 ค้นหาประวัติจากอินเทอร์เน็ต', '🧠 AI กำลังเรียบเรียงเรื่องเล่า', '🎙️ แปลงเป็นเสียงภาษาไทย'].map((step, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-gray-500">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500/50" />
                {step}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="mt-3 px-4 py-3 rounded-xl bg-red-900/30 border border-red-700/50 text-red-300 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Story Result */}
      {story && !loading && (
        <div className="animate-fade-up space-y-4">
          {/* Headline */}
          <div className="glass rounded-2xl p-4"
            style={{ borderColor: 'rgba(249,115,22,0.3)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Volume2 size={18} className="text-orange-400" />
              <h3 className="text-orange-400 font-bold text-sm">{story.headline}</h3>
            </div>
            <p className="text-gray-200 text-sm leading-relaxed">{story.spoken_text}</p>
          </div>

          {/* Audio Player */}
          {story.audio_url && <AudioPlayer audioUrl={story.audio_url} />}

          {/* Story Places */}
          {story.places?.length > 0 && (
            <div className="glass rounded-2xl p-4">
              <h4 className="text-white font-semibold text-xs mb-3 uppercase tracking-wider">จุดน่าสนใจในเรื่อง</h4>
              <div className="space-y-3">
                {story.places.map((p, i) => (
                  <div key={i} className="flex gap-3">
                    <span className="text-orange-400 font-bold text-sm min-w-[20px]">{i + 1}.</span>
                    <div>
                      <p className="text-white text-sm font-semibold">{p.name}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{p.why}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Safety Note */}
          {story.safety_note && (
            <div className="px-4 py-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
              <p className="text-emerald-300 text-xs">🛡️ {story.safety_note}</p>
            </div>
          )}

          {/* Re-generate */}
          <button
            id="btn-regenerate-story"
            onClick={onGenerate}
            className="w-full py-3 rounded-xl text-orange-400 text-sm font-medium border transition-all"
            style={{ borderColor: 'rgba(249,115,22,0.4)', background: 'rgba(249,115,22,0.05)' }}
          >
            🔄 สร้างเรื่องราวใหม่
          </button>
        </div>
      )}
    </div>
  )
}
