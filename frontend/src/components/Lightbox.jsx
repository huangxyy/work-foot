import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export default function Lightbox({ images, currentIndex, onClose }) {
  const [idx, setIdx] = useState(currentIndex || 0)

  if (!images || images.length === 0) return null

  const prev = () => setIdx((i) => (i > 0 ? i - 1 : images.length - 1))
  const next = () => setIdx((i) => (i < images.length - 1 ? i + 1 : 0))

  return (
    <div className="lightbox-overlay" onClick={onClose}>
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white/70 hover:text-white z-10 bg-white/10 rounded-full p-2 backdrop-blur-sm"
      >
        <X size={20} />
      </button>

      {images.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); prev() }}
            className="absolute left-3 text-white/70 hover:text-white bg-white/10 rounded-full p-2 backdrop-blur-sm"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); next() }}
            className="absolute right-3 text-white/70 hover:text-white bg-white/10 rounded-full p-2 backdrop-blur-sm"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      <img
        src={images[idx]}
        alt=""
        onClick={(e) => e.stopPropagation()}
        className="animate-fade-in"
      />

      {images.length > 1 && (
        <div className="absolute bottom-6 text-white/60 text-sm">
          {idx + 1} / {images.length}
        </div>
      )}
    </div>
  )
}
