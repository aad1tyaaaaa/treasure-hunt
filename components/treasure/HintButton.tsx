'use client'

import React from 'react'
import { Lightbulb } from 'lucide-react'

interface HiddenObject {
  id: string
  name: string
  emoji: string
  x: number
  y: number
  found: boolean
}

interface Props {
  object: HiddenObject
  isHinted: boolean
  onHint: () => void
  disabled: boolean
}

export default function HintButton({ object, isHinted, onHint, disabled }: Props) {
  return (
    <button
      onClick={onHint}
      disabled={disabled || object.found}
      className={`flex items-center gap-2 p-2 rounded text-sm transition ${
        disabled || object.found
          ? 'opacity-50 cursor-not-allowed bg-gray-200 dark:bg-gray-700'
          : isHinted
            ? 'bg-yellow-200 dark:bg-yellow-800 hover:bg-yellow-300 dark:hover:bg-yellow-700'
            : 'bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800'
      }`}
    >
      <Lightbulb size={16} />
      <span>{object.emoji} {object.name}</span>
    </button>
  )
}
