"use client"

import { useState, useEffect } from "react"

export function TypingPhrase({ text = "street photo" }) {
  const [displayed, setDisplayed] = useState(text)
  const [isDeleting, setIsDeleting] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return
    }
    setDisplayed("")
    setStarted(true)
  }, [])

  useEffect(() => {
    if (!started) return

    let timeout
    if (!isDeleting && displayed.length < text.length) {
      timeout = setTimeout(() => {
        setDisplayed(text.slice(0, displayed.length + 1))
      }, 95)
    } else if (!isDeleting && displayed.length === text.length) {
      timeout = setTimeout(() => {
        setIsDeleting(true)
      }, 2400)
    } else if (isDeleting && displayed.length > 0) {
      timeout = setTimeout(() => {
        setDisplayed(text.slice(0, displayed.length - 1))
      }, 50)
    } else if (isDeleting && displayed.length === 0) {
      timeout = setTimeout(() => {
        setIsDeleting(false)
      }, 350)
    }

    return () => clearTimeout(timeout)
  }, [displayed, isDeleting, started, text])

  return (
    <span className="inline-flex items-baseline text-[#1A5E3B] underline decoration-[#D97706]/60 decoration-2 underline-offset-4">
      <span>{displayed}</span>
      <span
        aria-hidden="true"
        className="inline-block w-[2px] h-[0.85em] bg-[#D97706] ml-0.5 translate-y-[0.08em] animate-pulse"
      />
    </span>
  )
}
