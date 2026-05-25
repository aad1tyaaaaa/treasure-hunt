'use client'

import React from 'react'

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
  scale: number
  offset: { x: number; y: number }
  containerWidth: number
  containerHeight: number
}

const SCENE_WIDTH = 2400
const SCENE_HEIGHT = 1600

export default function Minimap({
  objects,
  hintedObjects,
  scale,
  offset,
  containerWidth,
  containerHeight,
}: Props) {
  const minimapWidth = 150
  const minimapHeight = 100
  const minimapScale = minimapWidth / SCENE_WIDTH

  // Calculate viewport bounds on minimap
  const viewportX = -offset.x / scale * minimapScale
  const viewportY = -offset.y / scale * minimapScale
  const viewportWidth = (containerWidth / scale) * minimapScale
  const viewportHeight = (containerHeight / scale) * minimapScale

  return (
    <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-800/90 rounded-lg shadow-lg p-2 z-40 border border-gray-300 dark:border-gray-600">
      <svg width={minimapWidth} height={minimapHeight} className="border border-gray-300 dark:border-gray-600 rounded">
        {/* Minimap background */}
        <rect width={minimapWidth} height={minimapHeight} fill="#E8F4F8" />

        {/* Objects */}
        {objects.map((obj) => (
          <g key={obj.id}>
            <circle
              cx={obj.x * minimapScale}
              cy={obj.y * minimapScale}
              r={obj.found ? 2 : 3}
              fill={
                obj.found
                  ? '#CCCCCC'
                  : hintedObjects.has(obj.id)
                    ? '#FFD700'
                    : '#0066FF'
              }
              opacity={obj.found ? 0.5 : 1}
            />
          </g>
        ))}

        {/* Viewport indicator */}
        <rect
          x={viewportX}
          y={viewportY}
          width={viewportWidth}
          height={viewportHeight}
          fill="none"
          stroke="#FF6B00"
          strokeWidth="1"
          strokeDasharray="2,2"
        />
      </svg>
      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 text-center">Minimap</p>
    </div>
  )
}
