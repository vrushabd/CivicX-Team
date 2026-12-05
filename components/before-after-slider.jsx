"use client"

import { useState } from "react"

export function BeforeAfterSlider({ beforeSrc, afterSrc, beforeLabel = "Before", afterLabel = "After" }) {
  const [position, setPosition] = useState(50)

  if (!beforeSrc || !afterSrc) return null

  return (
    <div className="space-y-2">
      <div className="relative w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-[#A7F3D0] bg-[#141A16] select-none">
        {/* After image (full width base) */}
        <img
          src={afterSrc}
          alt={afterLabel}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Before image (clipped by slider position) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeSrc}
            alt={beforeLabel}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Vertical divider */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,0.6)] pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white text-[#141A16] shadow-md flex items-center justify-center text-xs font-bold border border-[#D8D2C5]">
            ↔
          </div>
        </div>

        {/* Labels */}
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/65 text-white text-[11px] font-medium">
          {beforeLabel}
        </span>
        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#1A5E3B]/90 text-white text-[11px] font-medium">
          {afterLabel}
        </span>

        {/* Invisible range input for accessible drag & keyboard control */}
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          aria-label="Compare before and after photos"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
      <p className="text-[11px] text-[#57605A] text-center">
        Drag slider to compare reported site vs. completed cleanup
      </p>
    </div>
  )
}

export function formatResolutionTime(createdAt, completedAt) {
  if (!createdAt || !completedAt) return null
  const diffMs = new Date(completedAt).getTime() - new Date(createdAt).getTime()
  if (Number.isNaN(diffMs) || diffMs < 0) return null
  const hours = Math.round(diffMs / (1000 * 60 * 60))
  if (hours < 1) return "Cleared in <1h"
  if (hours < 24) return `Cleared in ${hours}h`
  const days = Math.round(hours / 24)
  return `Cleared in ${days}d`
}
