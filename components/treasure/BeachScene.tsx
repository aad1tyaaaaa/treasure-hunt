'use client'

import React, { useRef, useEffect, useState } from 'react'
import Minimap from './Minimap'

interface HiddenObject {
  id: string
  name: string
  emoji: string
  x: number
  y: number
  found: boolean
}

interface Props {
  objects: HiddenObject[]
  hintedObjects: Set<string>
  difficulty: 'easy' | 'medium' | 'hard'
  onObjectClick: (id: string, x: number, y: number, isCorrect: boolean) => void
  isPaused: boolean
}

const DIFFICULTY_HOTSPOTS = {
  easy: 60,
  medium: 40,
  hard: 20,
}

export default function BeachScene({
  objects,
  hintedObjects,
  difficulty,
  onObjectClick,
  isPaused,
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [clickFeedback, setClickFeedback] = useState<{ x: number; y: number; timestamp: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 })
  const [dragMoved, setDragMoved] = useState(false)
  const [touchStartDist, setTouchStartDist] = useState<number | null>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  const hotspotSize = DIFFICULTY_HOTSPOTS[difficulty]

  // Track viewport dimensions on mount and resize
  useEffect(() => {
    const handleResize = () => {
      if (viewportRef.current) {
        setDimensions({
          width: viewportRef.current.offsetWidth,
          height: viewportRef.current.offsetHeight,
        })
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Math helper to lock panning to active canvas bounds
  const constrainOffset = (x: number, y: number, currentScale: number) => {
    const sceneW = 2400
    const sceneH = 1600

    const viewportW = dimensions.width || 800
    const viewportH = dimensions.height || 600

    const scaledW = sceneW * currentScale
    const scaledH = sceneH * currentScale

    let newX = x
    let newY = y

    if (scaledW > viewportW) {
      const minX = viewportW - scaledW
      newX = Math.max(minX, Math.min(0, x))
    } else {
      newX = (viewportW - scaledW) / 2
    }

    if (scaledH > viewportH) {
      const minY = viewportH - scaledH
      newY = Math.max(minY, Math.min(0, y))
    } else {
      newY = (viewportH - scaledH) / 2
    }

    return { x: newX, y: newY }
  }

  // Constrain offsets if viewport sizes change
  useEffect(() => {
    if (dimensions.width && dimensions.height) {
      setOffset((prev) => constrainOffset(prev.x, prev.y, scale))
    }
  }, [dimensions])

  const handleSceneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isPaused || dragMoved) return

    const rect = viewportRef.current?.getBoundingClientRect()
    if (!rect) return

    // Calculate click relative to the static viewport, subtracting offsets and dividing by scale
    const clickX = (e.clientX - rect.left - offset.x) / scale
    const clickY = (e.clientY - rect.top - offset.y) / scale

    setClickFeedback({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      timestamp: Date.now(),
    })

    // Check if clicked near any object
    let foundObject = false
    for (const obj of objects) {
      if (obj.found) continue

      const distance = Math.sqrt((clickX - obj.x) ** 2 + (clickY - obj.y) ** 2)
      if (distance < hotspotSize) {
        onObjectClick(obj.id, obj.x, obj.y, true)
        foundObject = true
        break
      }
    }

    if (!foundObject) {
      onObjectClick('', clickX, clickY, false)
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isPaused) return
    setIsDragging(true)
    setDragMoved(false)
    setDragOrigin({ x: e.clientX, y: e.clientY })
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y })
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return
    
    // If movement is more than 5px, mark as drag to prevent triggers on click
    if (Math.hypot(e.clientX - dragOrigin.x, e.clientY - dragOrigin.y) > 5) {
      setDragMoved(true)
    }

    const nextX = e.clientX - dragStart.x
    const nextY = e.clientY - dragStart.y
    setOffset(constrainOffset(nextX, nextY, scale))
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Touch handlers for Mobile panning & Zoom pinching
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isPaused) return

    if (e.touches.length === 1) {
      setIsDragging(true)
      setDragMoved(false)
      setDragOrigin({ x: e.touches[0].clientX, y: e.touches[0].clientY })
      setDragStart({ x: e.touches[0].clientX - offset.x, y: e.touches[0].clientY - offset.y })
    } else if (e.touches.length === 2) {
      setIsDragging(false)
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      setTouchStartDist(dist)
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isPaused) return

    if (e.touches.length === 1 && isDragging) {
      if (Math.hypot(e.touches[0].clientX - dragOrigin.x, e.touches[0].clientY - dragOrigin.y) > 5) {
        setDragMoved(true)
      }
      const nextX = e.touches[0].clientX - dragStart.x
      const nextY = e.touches[0].clientY - dragStart.y
      setOffset(constrainOffset(nextX, nextY, scale))
    } else if (e.touches.length === 2 && touchStartDist !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      )
      const factor = dist / touchStartDist
      
      setScale((prev) => {
        const nextScale = Math.max(0.5, Math.min(3, prev * factor))
        setOffset((prevOffset) => constrainOffset(prevOffset.x, prevOffset.y, nextScale))
        return nextScale
      })
      setTouchStartDist(dist)
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    setTouchStartDist(null)
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    setScale((prev) => {
      const nextScale = Math.max(0.5, Math.min(3, prev * delta))
      setOffset((prevOffset) => constrainOffset(prevOffset.x, prevOffset.y, nextScale))
      return nextScale
    })
  }

  return (
    <div 
      ref={viewportRef}
      className="w-full h-full relative overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-amber-50 select-none"
    >
      {/* Scrollable Canvas container */}
      <div
        ref={canvasRef}
        className={`w-full h-full relative origin-top-left ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onClick={handleSceneClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transition: clickFeedback || isDragging || touchStartDist !== null ? 'none' : 'transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      >
        {/* Beach scene SVG background */}
        <svg
          width="2400"
          height="1600"
          viewBox="0 0 2400 1600"
          className="absolute inset-0"
          style={{ pointerEvents: 'none' }}
        >
          {/* Sky */}
          <rect width="2400" height="800" fill="#87CEEB" />

          {/* Sun */}
          <circle cx="2100" cy="200" r="80" fill="#FFD700" />

          {/* Clouds */}
          <ellipse cx="200" cy="150" rx="80" ry="50" fill="#FFF" opacity="0.8" />
          <ellipse cx="1800" cy="300" rx="100" ry="60" fill="#FFF" opacity="0.7" />
          <ellipse cx="1000" cy="200" rx="120" ry="70" fill="#FFF" opacity="0.6" />

          {/* Ocean water gradient */}
          <defs>
            <linearGradient id="oceanGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#0080FF', stopOpacity: 0.6 }} />
              <stop offset="100%" style={{ stopColor: '#003D99', stopOpacity: 0.8 }} />
            </linearGradient>
          </defs>
          <rect y="800" width="2400" height="800" fill="url(#oceanGradient)" />

          {/* Beach sand */}
          <rect y="600" width="2400" height="200" fill="#F4A460" />

          {/* Waves */}
          <path
            d="M 0 850 Q 150 800 300 850 T 600 850 T 900 850 T 1200 850 T 1500 850 T 1800 850 T 2100 850 T 2400 850"
            stroke="#FFFFFF"
            strokeWidth="3"
            fill="none"
            opacity="0.5"
          />
          <path
            d="M 0 920 Q 150 870 300 920 T 600 920 T 900 920 T 1200 920 T 1500 920 T 1800 920 T 2100 920 T 2400 920"
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
            opacity="0.3"
          />

          {/* Palm trees */}
          <g>
            {/* Tree 1 */}
            <rect x="100" y="500" width="30" height="120" fill="#8B4513" />
            <circle cx="120" cy="480" r="60" fill="#228B22" />
            <circle cx="80" cy="500" r="50" fill="#228B22" />
            <circle cx="160" cy="490" r="55" fill="#228B22" />

            {/* Tree 2 */}
            <rect x="2200" y="480" width="35" height="130" fill="#8B4513" />
            <circle cx="2220" cy="460" r="65" fill="#228B22" />
            <circle cx="2170" cy="485" r="55" fill="#228B22" />
            <circle cx="2270" cy="475" r="60" fill="#228B22" />
          </g>

          {/* Rocks */}
          <circle cx="400" cy="680" r="40" fill="#808080" />
          <circle cx="500" cy="700" r="35" fill="#A9A9A9" />
          <circle cx="1900" cy="690" r="45" fill="#808080" />
          <circle cx="2000" cy="710" r="40" fill="#A9A9A9" />
        </svg>

        {/* Hidden objects with emoji markers */}
        {objects.map((obj) => (
          <div
            key={obj.id}
            style={{
              position: 'absolute',
              left: `${obj.x}px`,
              top: `${obj.y}px`,
              transform: 'translate(-50%, -50%)',
              cursor: 'pointer',
              opacity: obj.found ? 0.35 : 1,
              transition: 'opacity 0.4s ease, transform 0.2s',
            }}
            className={`text-5xl hover:scale-125 select-none active:scale-95 duration-200 transition-all ${
              obj.found 
                ? 'pointer-events-none' 
                : hintedObjects.has(obj.id) 
                  ? 'animate-bounce drop-shadow-[0_0_12px_rgba(253,224,71,1)]' 
                  : 'hover:drop-shadow-md'
            }`}
          >
            {obj.emoji}
          </div>
        ))}

        {/* Hint zone highlights */}
        {Array.from(hintedObjects).map((objId) => {
          const obj = objects.find((o) => o.id === objId)
          if (!obj || obj.found) return null
          return (
            <div
              key={`hint-${objId}`}
              style={{
                position: 'absolute',
                left: `${obj.x}px`,
                top: `${obj.y}px`,
                width: `${hotspotSize * 2.5}px`,
                height: `${hotspotSize * 2.5}px`,
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
              }}
              className="rounded-full border-4 border-yellow-400 bg-yellow-300/25 animate-pulse"
            />
          )
        })}
      </div>

      {/* Click feedback ripple relative to parent (absolute) */}
      {clickFeedback && Date.now() - clickFeedback.timestamp < 600 && (
        <div
          style={{
            position: 'absolute',
            left: `${clickFeedback.x}px`,
            top: `${clickFeedback.y}px`,
            width: '60px',
            height: '60px',
            pointerEvents: 'none',
          }}
          className="rounded-full border-4 border-blue-400 dark:border-sky-400 animate-ripple-wave"
        />
      )}

      {/* Modern Zoom & Re-center Controller HUD (Bottom Right) */}
      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2.5 z-40">
        {/* Zoom level badge */}
        <div className="bg-slate-900/80 text-white px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur shadow-lg border border-white/10 tracking-wide">
          Zoom: {Math.round(scale * 100)}%
        </div>

        {/* Buttons tray */}
        <div className="flex items-center gap-1.5 bg-white/80 dark:bg-slate-900/80 p-1.5 rounded-2xl shadow-xl border border-gray-200/50 dark:border-slate-800/50 backdrop-blur-md">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setScale((prev) => {
                const nextScale = Math.min(3, prev + 0.25)
                setOffset((prevOffset) => constrainOffset(prevOffset.x, prevOffset.y, nextScale))
                return nextScale
              })
            }}
            className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-gray-800 dark:text-gray-200 transition font-bold text-lg"
            title="Zoom In"
          >
            ＋
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation()
              setScale((prev) => {
                const nextScale = Math.max(0.5, prev - 0.25)
                setOffset((prevOffset) => constrainOffset(prevOffset.x, prevOffset.y, nextScale))
                return nextScale
              })
            }}
            className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-gray-800 dark:text-gray-200 transition font-bold text-lg"
            title="Zoom Out"
          >
            －
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation()
              setScale(1)
              const centered = constrainOffset(0, 0, 1)
              setOffset(centered)
            }}
            className="w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 rounded-xl text-white transition shadow-md shadow-blue-500/20"
            title="Recenter View"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Floating gameplay instructions */}
      <div className="hidden sm:block absolute bottom-4 left-4 bg-slate-900/80 text-white/95 px-4 py-2.5 rounded-2xl text-xs backdrop-blur shadow-lg border border-white/10 max-w-sm z-40 font-medium">
        <p className="flex items-center gap-1.5">
          <span>👆 Drag to pan</span>
          <span className="opacity-45">•</span>
          <span>🔍 Pinch/scroll to zoom</span>
          <span className="opacity-45">•</span>
          <span>🎯 Find emojis</span>
        </p>
      </div>

      {/* Minimap (using measured dimensions) */}
      <Minimap
        objects={objects}
        hintedObjects={hintedObjects}
        scale={scale}
        offset={offset}
        containerWidth={dimensions.width}
        containerHeight={dimensions.height}
      />
    </div>
  )
}
