'use client'

import React from 'react'
import { Check } from 'lucide-react'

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
}

export default function ItemsPanel({ objects }: Props) {
  const foundCount = objects.filter((o) => o.found).length

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4">
      <h3 className="font-bold text-lg mb-3">
        Items to Find ({foundCount}/{objects.length})
      </h3>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {objects.map((obj) => (
          <div
            key={obj.id}
            className={`flex items-center gap-3 p-2 rounded transition ${
              obj.found
                ? 'bg-green-100 dark:bg-green-900 opacity-60'
                : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <span className="text-2xl">{obj.emoji}</span>
            <div className="flex-1">
              <p className={`text-sm font-medium ${obj.found ? 'line-through' : ''}`}>
                {obj.name}
              </p>
            </div>
            {obj.found && <Check size={18} className="text-green-600" />}
          </div>
        ))}
      </div>
    </div>
  )
}
