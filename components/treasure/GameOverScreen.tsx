'use client'

import React from 'react'
import { RotateCw } from 'lucide-react'

interface Props {
  score: number
  foundCount: number
  totalCount: number
  difficulty: 'easy' | 'medium' | 'hard'
  timeLeft: number
  onRestart: (difficulty?: 'easy' | 'medium' | 'hard') => void
  highScore: number
}

export default function GameOverScreen({
  score,
  foundCount,
  totalCount,
  difficulty,
  timeLeft,
  onRestart,
  highScore,
}: Props) {
  const completionPercentage = Math.round((foundCount / totalCount) * 100)
  const isWin = foundCount === totalCount
  const isNewHighScore = score > 0 && score >= highScore
  const performanceRating =
    completionPercentage === 100
      ? '⭐⭐⭐ Perfect Masterpiece!'
      : completionPercentage >= 80
        ? '⭐⭐ Spectacular Job!'
        : completionPercentage >= 50
          ? '⭐ Wonderful Effort!'
          : 'Keep searching, traveler!'

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-sky-200 to-amber-50 p-4 overflow-y-auto">
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full border border-white/20 dark:border-slate-800/50 my-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-3 animate-bounce">
            {isWin ? '🏆' : completionPercentage >= 80 ? '🥳' : '🏖️'}
          </div>
          <h1 className="text-3xl font-black mb-1 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-sky-400 dark:to-indigo-400 bg-clip-text text-transparent">
            {isWin ? 'Sea Cleared!' : 'Expedition Over!'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm font-bold tracking-wide mt-2">
            {performanceRating}
          </p>
        </div>

        {/* New High Score Celebrate Alert */}
        {isNewHighScore && (
          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-900 rounded-2xl p-3.5 mb-6 text-center font-black text-sm shadow-md animate-pulse border border-yellow-350">
            🔥 NEW HIGH SCORE RECORD! 🔥
          </div>
        )}

        {/* Stats */}
        <div className="bg-gray-55/60 dark:bg-slate-800/60 backdrop-blur rounded-2xl p-4 sm:p-5 mb-6 space-y-3.5 border border-gray-150 dark:border-slate-700/30">
          <div className="flex justify-between text-sm sm:text-base">
            <span className="text-gray-550 dark:text-gray-300 font-semibold">Found Items:</span>
            <span className="font-bold text-gray-800 dark:text-white">
              {foundCount} / {totalCount}
            </span>
          </div>
          
          <div className="flex justify-between text-sm sm:text-base">
            <span className="text-gray-550 dark:text-gray-300 font-semibold">Match Score:</span>
            <span className="font-black text-2xl text-blue-600 dark:text-sky-400">{score}</span>
          </div>

          <div className="flex justify-between text-sm sm:text-base">
            <span className="text-gray-550 dark:text-gray-300 font-semibold">Personal Best:</span>
            <span className="font-extrabold text-amber-600 dark:text-amber-450">
              {Math.max(highScore, score)}
            </span>
          </div>

          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-xs font-bold text-gray-500">
              <span>Completion Progress:</span>
              <span>{completionPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-650 h-3 rounded-full transition-all duration-700 shadow-sm"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
          
          <div className="flex justify-between pt-3 border-t border-gray-200/50 dark:border-slate-700/50 text-xs font-bold uppercase tracking-wider">
            <span className="text-gray-450 dark:text-gray-400">Difficulty:</span>
            <span className="text-slate-700 dark:text-slate-300">{difficulty}</span>
          </div>
        </div>

        {/* Restart Buttons */}
        <div className="space-y-2.5">
          <button
            onClick={() => onRestart(difficulty)}
            className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            <RotateCw size={18} />
            Replay Mode: {difficulty}
          </button>

          <div className="grid grid-cols-2 gap-2">
            {difficulty !== 'easy' && (
              <button
                onClick={() => onRestart('easy')}
                className="bg-green-650 hover:bg-green-700 text-white font-bold py-2.5 px-3 rounded-xl transition text-xs active:scale-[0.97] cursor-pointer"
              >
                Try Easy
              </button>
            )}

            {difficulty !== 'medium' && (
              <button
                onClick={() => onRestart('medium')}
                className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2.5 px-3 rounded-xl transition text-xs active:scale-[0.97] cursor-pointer"
              >
                Try Medium
              </button>
            )}

            {difficulty !== 'hard' && (
              <button
                onClick={() => onRestart('hard')}
                className="bg-red-650 hover:bg-red-700 text-white font-bold py-2.5 px-3 rounded-xl transition text-xs active:scale-[0.97] cursor-pointer"
              >
                Try Hard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
