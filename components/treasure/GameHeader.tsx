'use client'

import React from 'react'
import { Volume2, VolumeX, Pause, Play, Moon, Sun } from 'lucide-react'

interface Props {
  timeLeft: number
  score: number
  foundCount: number
  totalCount: number
  difficulty: 'easy' | 'medium' | 'hard'
  soundEnabled: boolean
  isPaused: boolean
  onToggleSound: () => void
  onTogglePause: () => void
  darkMode: boolean
  onToggleDarkMode: () => void
}

export default function GameHeader({
  timeLeft,
  score,
  foundCount,
  totalCount,
  difficulty,
  soundEnabled,
  isPaused,
  onToggleSound,
  onTogglePause,
  darkMode,
  onToggleDarkMode,
}: Props) {
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const timeColor = timeLeft < 30 ? 'text-red-600' : 'text-green-600'

  return (
    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-slate-900 dark:to-slate-800 text-white p-3 sm:p-4 shadow-lg border-b border-white/5 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 md:gap-4">
        {/* Left branding portion */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-2xl font-black tracking-tight flex items-center gap-2">
              <span>🏴‍☠️</span> Treasure Hunt
            </h1>
            <p className="hidden md:block text-blue-100/80 text-xs">
              Find all hidden objects on the beach!
            </p>
          </div>
          
          {/* Mobile Buttons Tray (only visible on mobile layout side by side with title) */}
          <div className="flex md:hidden items-center gap-1">
            <button
              onClick={onToggleDarkMode}
              className="p-2 hover:bg-white/10 active:bg-white/20 rounded-xl transition"
              aria-label={darkMode ? 'Light mode' : 'Dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              onClick={onToggleSound}
              className="p-2 hover:bg-white/10 active:bg-white/20 rounded-xl transition"
              aria-label={soundEnabled ? 'Mute' : 'Unmute'}
              title={soundEnabled ? 'Mute' : 'Unmute'}
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            <button
              onClick={onTogglePause}
              className="p-2 hover:bg-white/10 active:bg-white/20 rounded-xl transition"
              aria-label={isPaused ? 'Resume' : 'Pause'}
              title={isPaused ? 'Resume' : 'Pause'}
            >
              {isPaused ? <Play size={18} /> : <Pause size={18} />}
            </button>
          </div>
        </div>

        {/* Center/Right Stats section */}
        <div className="grid grid-cols-4 sm:flex items-center gap-2 sm:gap-4 flex-1 justify-end">
          {/* Timer */}
          <div className="bg-white/10 dark:bg-white/5 p-2 px-2.5 sm:px-4 rounded-xl backdrop-blur-sm border border-white/10 text-center sm:text-left">
            <p className="text-[10px] sm:text-xs text-blue-200/90 font-medium tracking-wide uppercase">Time</p>
            <p className={`text-sm sm:text-xl font-bold font-mono ${timeColor}`}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </p>
          </div>

          {/* Score */}
          <div className="bg-white/10 dark:bg-white/5 p-2 px-2.5 sm:px-4 rounded-xl backdrop-blur-sm border border-white/10 text-center sm:text-left">
            <p className="text-[10px] sm:text-xs text-blue-200/90 font-medium tracking-wide uppercase">Score</p>
            <p className="text-sm sm:text-xl font-bold text-yellow-350">{score}</p>
          </div>

          {/* Found */}
          <div className="bg-white/10 dark:bg-white/5 p-2 px-2.5 sm:px-4 rounded-xl backdrop-blur-sm border border-white/10 text-center sm:text-left">
            <p className="text-[10px] sm:text-xs text-blue-200/90 font-medium tracking-wide uppercase">Found</p>
            <p className="text-sm sm:text-xl font-bold text-sky-200">
              {foundCount}/{totalCount}
            </p>
          </div>

          {/* Difficulty */}
          <div className="bg-white/10 dark:bg-white/5 p-2 px-2.5 sm:px-4 rounded-xl backdrop-blur-sm border border-white/10 text-center sm:text-left">
            <p className="text-[10px] sm:text-xs text-blue-200/90 font-medium tracking-wide uppercase">Diff</p>
            <p className="text-xs sm:text-base font-bold capitalize tracking-wide truncate">{difficulty}</p>
          </div>
        </div>

        {/* Desktop Buttons Tray (hidden on mobile) */}
        <div className="hidden md:flex items-center gap-1.5">
          <button
            onClick={onToggleDarkMode}
            className="p-2 hover:bg-white/10 active:bg-white/20 rounded-xl transition"
            aria-label={darkMode ? 'Light mode' : 'Dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button
            onClick={onToggleSound}
            className="p-2 hover:bg-white/10 active:bg-white/20 rounded-xl transition"
            aria-label={soundEnabled ? 'Mute' : 'Unmute'}
            title={soundEnabled ? 'Mute' : 'Unmute'}
          >
            {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>

          <button
            onClick={onTogglePause}
            className="p-2 hover:bg-white/10 active:bg-white/20 rounded-xl transition"
            aria-label={isPaused ? 'Resume' : 'Pause'}
            title={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? <Play size={20} /> : <Pause size={20} />}
          </button>
        </div>
      </div>
    </div>
  )
}
