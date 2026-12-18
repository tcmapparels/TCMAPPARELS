import React, { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import bannersData from '../data/banners.json'

export default function AnnouncementBar() {
  const announcements = bannersData.announcements || []
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (announcements.length <= 1) return
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % announcements.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [announcements.length])

  if (!visible || !announcements.length) return null

  return (
    <div className="bg-brand-ink text-white text-xs sm:text-[13px] py-2 px-4 relative z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev - 1 + announcements.length) % announcements.length)}
          aria-label="Previous announcement"
          className="hidden sm:inline-flex p-0.5 text-white/70 hover:text-white"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <p className="text-center font-medium tracking-wide truncate px-6">
          {announcements[index]}
        </p>

        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % announcements.length)}
          aria-label="Next announcement"
          className="hidden sm:inline-flex p-0.5 text-white/70 hover:text-white"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close announcement bar"
          className="absolute right-2 sm:right-4 p-1 text-white/70 hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
