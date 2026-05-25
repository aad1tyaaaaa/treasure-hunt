'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import GameHeader from './treasure/GameHeader'
import BeachScene from './treasure/BeachScene'
import ItemsPanel from './treasure/ItemsPanel'
import GameOverScreen from './treasure/GameOverScreen'
import HintButton from './treasure/HintButton'
import { useToast } from '@/hooks/use-toast'
import { useIsMobile } from '@/hooks/use-mobile'

interface HiddenObject {
  id: string
  name: string
  emoji: string
  x: number
  y: number
  found: boolean
}

interface GameState {
  timeLeft: number
  score: number
  foundCount: number
  hintsUsed: number
  gameOver: boolean
  gamePaused: boolean
  difficulty: 'easy' | 'medium' | 'hard'
  soundEnabled: boolean
  darkMode: boolean
}

const HIDDEN_OBJECTS: HiddenObject[] = [
  { id: '1', name: 'Starfish', emoji: '⭐', x: 800, y: 900, found: false },
  { id: '2', name: 'Crab', emoji: '🦀', x: 1200, y: 1100, found: false },
  { id: '3', name: 'Seashell', emoji: '🐚', x: 1600, y: 800, found: false },
  { id: '4', name: 'Fish', emoji: '🐠', x: 500, y: 700, found: false },
  { id: '5', name: 'Shark', emoji: '🦈', x: 2000, y: 600, found: false },
  { id: '6', name: 'Octopus', emoji: '🐙', x: 300, y: 1000, found: false },
  { id: '7', name: 'Jellyfish', emoji: '🪼', x: 1400, y: 1300, found: false },
  { id: '8', name: 'Turtle', emoji: '🐢', x: 900, y: 400, found: false },
  { id: '9', name: 'Sea Urchin', emoji: '🔵', x: 1800, y: 1200, found: false },
  { id: '10', name: 'Whale', emoji: '🐋', x: 2200, y: 500, found: false },
  { id: '11', name: 'Dolphin', emoji: '🐬', x: 400, y: 300, found: false },
  { id: '12', name: 'Pufferfish', emoji: '🐡', x: 1000, y: 1500, found: false },
  { id: '13', name: 'Anchor', emoji: '⚓', x: 600, y: 500, found: false },
  { id: '14', name: 'Pearl', emoji: '💎', x: 1500, y: 1400, found: false },
  { id: '15', name: 'Treasure Chest', emoji: '🪙', x: 2100, y: 1100, found: false },
]

const DIFFICULTY_SETTINGS = {
  easy: { time: 600, hotspot: 60, timerDecrease: 1 },
  medium: { time: 300, hotspot: 40, timerDecrease: 1 },
  hard: { time: 180, hotspot: 20, timerDecrease: 1 },
}

export default function TreasureHunt() {
  const isMobile = useIsMobile()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [objects, setObjects] = useState<HiddenObject[]>(HIDDEN_OBJECTS)
  const [gameState, setGameState] = useState<GameState>({
    timeLeft: DIFFICULTY_SETTINGS.medium.time,
    score: 0,
    foundCount: 0,
    hintsUsed: 0,
    gameOver: false,
    gamePaused: false,
    difficulty: 'medium',
    soundEnabled: true,
    darkMode: false,
  })
  
  const [highScores, setHighScores] = useState<{ easy: number; medium: number; hard: number }>({
    easy: 0,
    medium: 0,
    hard: 0,
  })

  const [hintedObjects, setHintedObjects] = useState<Set<string>>(new Set())
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const ambientNodeRef = useRef<{
    source: AudioBufferSourceNode
    filter: BiquadFilterNode
    gain: GainNode
    oscillator: OscillatorNode
  } | null>(null)
  const { toast } = useToast()

  // Load high scores on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('treasure_hunt_high_scores')
      if (saved) {
        setHighScores(JSON.parse(saved))
      }
    } catch (e) {
      console.warn('Failed to load high scores from localStorage', e)
    }
  }, [])

  // Check and save record score when game ends
  useEffect(() => {
    if (gameState.gameOver) {
      const currentDifficulty = gameState.difficulty
      const currentScore = gameState.score
      
      setHighScores((prev) => {
        const best = prev[currentDifficulty]
        if (currentScore > best) {
          const updated = { ...prev, [currentDifficulty]: currentScore }
          try {
            localStorage.setItem('treasure_hunt_high_scores', JSON.stringify(updated))
          } catch (e) {
            console.warn('Failed to save high score record', e)
          }
          return updated
        }
        return prev
      })
    }
  }, [gameState.gameOver, gameState.score, gameState.difficulty])

  // Initialize Web Audio context on first click or touch interaction
  useEffect(() => {
    const initAudio = () => {
      if (!audioContextRef.current) {
        try {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
        } catch (e) {
          console.warn('Audio context creation failed', e)
        }
      }
    }
    window.addEventListener('click', initAudio, { once: true })
    window.addEventListener('touchstart', initAudio, { once: true })
    return () => {
      window.removeEventListener('click', initAudio)
      window.removeEventListener('touchstart', initAudio)
    }
  }, [])

  // Game timer ticking
  useEffect(() => {
    if (gameState.gameOver || gameState.gamePaused) return

    timerIntervalRef.current = setInterval(() => {
      setGameState((prev) => {
        if (prev.timeLeft <= 1) {
          return { ...prev, gameOver: true, timeLeft: 0 }
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 }
      })
    }, 1000)

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    }
  }, [gameState.gameOver, gameState.gamePaused])

  // Synthesize background sea waves noise landscape
  const startAmbientSound = () => {
    if (!gameState.soundEnabled || !audioContextRef.current) return

    try {
      const ctx = audioContextRef.current
      if (ctx.state === 'suspended') {
        ctx.resume()
      }

      // Create noise buffer
      const bufferSize = 2 * ctx.sampleRate
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const output = noiseBuffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1
      }

      const noiseSource = ctx.createBufferSource()
      noiseSource.buffer = noiseBuffer
      noiseSource.loop = true

      // Filter settings
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = 1.5
      filter.frequency.value = 350

      // Wave frequency oscillator modulation (gentle wave swell)
      const lfo = ctx.createOscillator()
      lfo.frequency.value = 0.15 // waves cycle every 6.6s
      
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = 180

      // Ambient gain volume
      const gain = ctx.createGain()
      gain.gain.value = 0.05 // Soft background wash

      lfo.connect(lfoGain)
      lfoGain.connect(filter.frequency)

      noiseSource.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)

      lfo.start()
      noiseSource.start()

      ambientNodeRef.current = {
        source: noiseSource,
        filter,
        gain,
        oscillator: lfo,
      }
    } catch (e) {
      console.warn('Waves synthesis startup failed', e)
    }
  }

  const stopAmbientSound = () => {
    if (ambientNodeRef.current) {
      try {
        ambientNodeRef.current.source.stop()
        ambientNodeRef.current.oscillator.stop()
        ambientNodeRef.current.source.disconnect()
        ambientNodeRef.current.oscillator.disconnect()
      } catch (e) {
        // already stopped or cleaned up
      }
      ambientNodeRef.current = null
    }
  }

  // Manage Waves audio lifecycle based on game states
  useEffect(() => {
    if (gameState.soundEnabled && !gameState.gameOver && !gameState.gamePaused) {
      stopAmbientSound()
      startAmbientSound()
    } else {
      stopAmbientSound()
    }
    return () => stopAmbientSound()
  }, [gameState.soundEnabled, gameState.gameOver, gameState.gamePaused])

  // Play C5-E5-G5-C6 major chime chord on correct object click
  const playFoundChime = () => {
    if (!gameState.soundEnabled || !audioContextRef.current) return
    try {
      const ctx = audioContextRef.current
      const now = ctx.currentTime

      const playTone = (freq: number, offset: number, vol: number) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.value = freq

        gain.gain.setValueAtTime(0, now + offset)
        gain.gain.linearRampToValueAtTime(vol, now + offset + 0.04)
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.3)

        osc.connect(gain)
        gain.connect(ctx.destination)
        
        osc.start(now + offset)
        osc.stop(now + offset + 0.35)
      }

      // Arpeggio
      playTone(523.25, 0, 0.12)     // C5
      playTone(659.25, 0.08, 0.12)  // E5
      playTone(783.99, 0.16, 0.12)  // G5
      playTone(1046.50, 0.24, 0.18) // C6
    } catch (e) {
      console.warn('Chimes playback error', e)
    }
  }

  // Play descending buzzer tone on miss
  const playMissTone = () => {
    if (!gameState.soundEnabled || !audioContextRef.current) return
    try {
      const ctx = audioContextRef.current
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(170, now)
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.15)

      gain.gain.setValueAtTime(0.1, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15)

      osc.connect(gain)
      gain.connect(ctx.destination)
      
      osc.start(now)
      osc.stop(now + 0.2)
    } catch (e) {
      console.warn('Buzz playback error', e)
    }
  }

  const handleObjectClick = (objectId: string, x: number, y: number, isCorrect: boolean) => {
    if (gameState.gameOver || gameState.gamePaused) return

    if (isCorrect) {
      playFoundChime()
      setObjects((prev) =>
        prev.map((obj) => (obj.id === objectId ? { ...obj, found: true } : obj))
      )
      setGameState((prev) => ({
        ...prev,
        score: prev.score + 100,
        foundCount: prev.foundCount + 1,
      }))
      
      toast({
        title: '🌟 Fantastic Find!',
        description: `Discovered a hidden ${objects.find((o) => o.id === objectId)?.name}!`,
      })

      if (hintedObjects.has(objectId)) {
        setHintedObjects((prev) => {
          const newSet = new Set(prev)
          newSet.delete(objectId)
          return newSet
        })
      }
    } else {
      playMissTone()
      setGameState((prev) => ({
        ...prev,
        score: Math.max(0, prev.score - 10),
      }))
      
      toast({
        title: '⚠️ Spot Missed!',
        description: 'No treasure there. Keep scanning the sands!',
        variant: 'destructive',
      })
    }
  }

  const handleHint = (objectId: string) => {
    if (gameState.hintsUsed >= 3) {
      toast({
        title: 'No more hints!',
        description: 'You&apos;ve used all your hints.',
        variant: 'destructive',
      })
      return
    }

    if (audioContextRef.current) {
      try {
        const osc = audioContextRef.current.createOscillator()
        const gain = audioContextRef.current.createGain()
        osc.frequency.value = 650
        osc.connect(gain)
        gain.connect(audioContextRef.current.destination)
        gain.gain.setValueAtTime(0.15, audioContextRef.current.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audioContextRef.current.currentTime + 0.2)
        osc.start()
        osc.stop(audioContextRef.current.currentTime + 0.2)
      } catch (e) {}
    }

    setHintedObjects((prev) => new Set([...prev, objectId]))
    setGameState((prev) => ({
      ...prev,
      score: Math.max(0, prev.score - 50),
      hintsUsed: prev.hintsUsed + 1,
    }))
    
    toast({
      title: '💡 Hint Activated!',
      description: 'A yellow radar pulse is active on the beach scene!',
    })
  }

  const resetGame = (newDifficulty?: 'easy' | 'medium' | 'hard') => {
    const difficulty = newDifficulty || gameState.difficulty
    const settings = DIFFICULTY_SETTINGS[difficulty]
    
    setObjects(HIDDEN_OBJECTS.map(obj => ({ ...obj, found: false })))
    setHintedObjects(new Set())
    setDrawerOpen(false)
    setGameState({
      timeLeft: settings.time,
      score: 0,
      foundCount: 0,
      hintsUsed: 0,
      gameOver: false,
      gamePaused: false,
      difficulty,
      soundEnabled: gameState.soundEnabled,
      darkMode: gameState.darkMode,
    })
  }

  const toggleSound = () => {
    setGameState((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }))
  }

  const togglePause = () => {
    setGameState((prev) => ({
      ...prev,
      gamePaused: !prev.gamePaused,
    }))
  }

  const toggleDarkMode = () => {
    setGameState((prev) => ({
      ...prev,
      darkMode: !prev.darkMode,
    }))
  }

  return (
    <div 
      className={`w-full h-screen flex flex-col overflow-hidden transition-colors duration-300 ${
        gameState.darkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <GameHeader
        timeLeft={gameState.timeLeft}
        score={gameState.score}
        foundCount={gameState.foundCount}
        totalCount={HIDDEN_OBJECTS.length}
        difficulty={gameState.difficulty}
        soundEnabled={gameState.soundEnabled}
        onToggleSound={toggleSound}
        onTogglePause={togglePause}
        isPaused={gameState.gamePaused}
        darkMode={gameState.darkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      <div className="flex-1 flex flex-col md:flex-row gap-4 p-3 sm:p-4 overflow-hidden relative">
        {/* Main beach scene viewport */}
        <div className="flex-1 relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200/50 dark:border-slate-800/80">
          {gameState.gameOver ? (
            <GameOverScreen
              score={gameState.score}
              foundCount={gameState.foundCount}
              totalCount={HIDDEN_OBJECTS.length}
              difficulty={gameState.difficulty}
              timeLeft={gameState.timeLeft}
              onRestart={resetGame}
              highScore={highScores[gameState.difficulty]}
            />
          ) : (
            <>
              <BeachScene
                objects={objects}
                hintedObjects={hintedObjects}
                difficulty={gameState.difficulty}
                onObjectClick={handleObjectClick}
                isPaused={gameState.gamePaused}
              />
              
              {gameState.gamePaused && (
                <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-md flex items-center justify-center z-50 animate-in fade-in duration-200">
                  <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-2xl text-center max-w-sm border border-slate-200/60 dark:border-slate-800/85">
                    <h2 className="text-2xl font-black mb-2 tracking-tight">Game Paused</h2>
                    <p className="text-slate-550 dark:text-gray-400 text-xs mb-6 font-medium">Timer has been temporarily suspended.</p>
                    <button
                      onClick={togglePause}
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 active:scale-[0.98] transition cursor-pointer"
                    >
                      Resume Expedition
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar - Desktop Layout (Visible only on width >= 768px) */}
        {!isMobile && (
          <div className="w-72 flex flex-col gap-4 overflow-hidden shrink-0 animate-in slide-in-from-right duration-300">
            <ItemsPanel objects={objects} />
            
            <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl shadow-lg p-4 flex flex-col gap-3 overflow-y-auto border border-slate-200/60 dark:border-slate-800/80">
              <h3 className="font-bold text-sm flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <span>💡 HINTS AVAILABLE</span>
                <span className="text-blue-500 dark:text-sky-400 font-extrabold">{3 - gameState.hintsUsed}/3</span>
              </h3>
              
              <div className="flex flex-col gap-2">
                {objects
                  .filter((obj) => !obj.found)
                  .slice(0, 3)
                  .map((obj) => (
                    <HintButton
                      key={obj.id}
                      object={obj}
                      isHinted={hintedObjects.has(obj.id)}
                      onHint={() => handleHint(obj.id)}
                      disabled={gameState.hintsUsed >= 3 || gameState.gameOver || gameState.gamePaused}
                    />
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Action Button for Mobile Quest Log Sheet (Only on mobile viewport) */}
      {isMobile && !gameState.gameOver && (
        <button
          onClick={() => setDrawerOpen(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-blue-650 hover:bg-blue-700 active:scale-95 text-white px-6 py-3.5 rounded-full font-black shadow-2xl flex items-center gap-2.5 border border-white/20 transition-all text-sm tracking-wide"
        >
          <span>🎒 Quest Log</span>
          <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-extrabold">
            {gameState.foundCount}/{objects.length}
          </span>
        </button>
      )}

      {/* Mobile Drawer (Bottom Sheet) Overlay */}
      {isMobile && drawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex flex-col justify-end animate-in fade-in duration-200">
          {/* Static backdrop click close */}
          <div className="absolute inset-0" onClick={() => setDrawerOpen(false)} />
          
          <div className="relative bg-white dark:bg-slate-900 rounded-t-[2.5rem] shadow-2xl p-5 max-h-[80vh] overflow-hidden flex flex-col gap-4 border-t border-slate-200/50 dark:border-slate-800/80 animate-in slide-in-from-bottom duration-300">
            {/* Grabber indicator */}
            <div className="w-12 h-1.5 bg-gray-300 dark:bg-slate-700 rounded-full mx-auto mb-1 cursor-pointer" onClick={() => setDrawerOpen(false)} />
            
            <div className="flex justify-between items-center pb-2.5 border-b border-gray-100 dark:border-slate-850">
              <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
                <span>🎒</span> Quest Log
              </h2>
              <button 
                onClick={() => setDrawerOpen(false)} 
                className="px-4.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer active:scale-95 transition"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-5 pr-0.5">
              <ItemsPanel objects={objects} />
              
              <div className="bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-250/20 dark:border-slate-700/20 flex flex-col gap-3">
                <h3 className="font-bold text-sm flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>💡 HINTS AVAILABLE</span>
                  <span className="text-blue-500 dark:text-sky-400 font-extrabold">{3 - gameState.hintsUsed}/3</span>
                </h3>
                
                <div className="flex flex-wrap gap-2">
                  {objects
                    .filter((obj) => !obj.found)
                    .slice(0, 3)
                    .map((obj) => (
                      <HintButton
                        key={obj.id}
                        object={obj}
                        isHinted={hintedObjects.has(obj.id)}
                        onHint={() => handleHint(obj.id)}
                        disabled={gameState.hintsUsed >= 3 || gameState.gameOver || gameState.gamePaused}
                      />
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
