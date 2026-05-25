# 🏴‍☠️ Beach Treasure Hunt Game

An immersive, responsive, and touch-friendly **Hidden Object Game** built using **Next.js**, **React 19**, and **TailwindCSS**. Players explore a detailed beach canvas to find hidden marine items against the clock under multiple difficulty levels, tracking their high scores with permanent records.

---

## 🏖️ Key Features

### 1. Interactive Panning & Zooming Canvas
*   **Touch Gesture Support**: Drag to pan and pinch-to-zoom support tailored for mobile/tablet browsers.
*   **Stable Viewport Tracking**: Custom coordinate mapping on a static parent viewport for 100% pixel-perfect click/tap accuracy at any zoom level.
*   **Boundary Locking**: Panning is strictly locked within canvas limits (`2400x1600`) to prevent sliding off-screen, auto-centering if zoomed out.
*   **Accessibility HUD Controls**: Dedicated glassmorphic float controllers (`＋`, `－`, `⌖` Recenter) for trackpads and keyboard users.
*   **Anti-Accidental-Miss Filtering**: Panning dragging gestures are isolated from tap triggers, ensuring players do not receive miss penalties while looking around.

### 2. Universal Mobile-First Responsiveness
*   **Compact Adaptive Header**: HUD stats dynamically wrap into a responsive grid (`grid-cols-4 md:flex`) and hide vertical branding descriptions on small screens.
*   **Quest Log Drawer (FAB)**: On mobile viewports (<768px), the fixed side column is tucked away and replaced by a floating bottom-sheet drawer. Tapping the FAB slides up a gorgeous drawer showing items to find and active hints.
*   **Glassmorphic Overlay Modals**: Premium backdrop-blur filters applied on Paused, Game Over, and Minimap windows.

### 3. Ambient Wave Synthesizer & Pleasant Audio
*   **Soothing Soundscape**: Modulated bandpass filter sweeping white noise cycles every 6.6s to create dynamic synthesized wave sounds directly in the browser (no audio assets required, toggleable).
*   **Major Arpeggio Chime**: Winning finds trigger a warm major chime chord progression (C5 ➔ E5 ➔ G5 ➔ C6).
*   **Descend Miss Tone**: Wrong location clicks trigger a soft descending sawtooth flat sweep.

### 4. Local High-Score Records
*   Permanent record score board connected to the browser's `localStorage` segmented by difficulty:
    *   **Easy**: 10-minute timer, large hotspot click range (60px).
    *   **Medium**: 5-minute timer, balanced hotspot range (40px).
    *   **Hard**: 3-minute timer, tight hotspot range (20px).
*   Celebrates with record banners when a personal best score is exceeded.

---

## 🛠️ Technology Stack

*   **Framework**: Next.js 16 (App Router)
*   **Language**: TypeScript
*   **Library**: React 19 (Hooks, Contexts, Refs)
*   **Styling**: TailwindCSS v4 with custom `@theme` layers
*   **Typography**: Google `Outfit` font (Modern Rounded)
*   **Icons**: Lucide React
*   **Audio**: Web Audio API (Live Oscillator & Noise buffer synthesis)

---

## 🚀 Getting Started

### Prerequisites
Ensure you have **Node.js** (v18+) and **pnpm** installed.

### Installation
1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Run the local development server:
   ```bash
   pnpm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser to play!

### Building for Production
To build a highly optimized production bundle:
```bash
pnpm run build
```
To run the production bundle locally:
```bash
pnpm run start
```

---

## 📂 Project Structure

```
├── app/
│   ├── globals.css      # Core Tailwind layers, transitions & custom @keyframes
│   ├── layout.tsx       # Root layout importing the premium Google Outfit font
│   └── page.tsx         # Renders the main TreasureHunt entrypoint
├── components/
│   ├── TreasureHunt.tsx # Main state, timer, Web Audio & responsive drawer orchestrator
│   └── treasure/
│       ├── BeachScene.tsx     # Viewport canvas, gesture drag/pinch & float button tray
│       ├── GameHeader.tsx     # Compact grid HUD dashboard
│       ├── GameOverScreen.tsx # Final scores, PB records, and mode selection buttons
│       ├── ItemsPanel.tsx     # Quest log checklist mapping found states
│       ├── HintButton.tsx     # Active visual radar highlights button
│       └── Minimap.tsx        # Dynamic navigation viewport bounds minimap indicator
├── hooks/
│   ├── use-mobile.ts    # Window matchMedia hook triggers drawer/sidebar layout pivot
│   └── use-toast.ts     # Radix UI styled toasts
└── lib/
    └── utils.ts         # Style merging helpers
```

---

## 📜 Game Rules & Scoring

*   **Discovery**: Tap on objects hiding in the sky, sand, water, or trees. Finding an item adds **+100 points**.
*   **Miss Penalty**: Clicking the wrong spot costs **-10 points**.
*   **Hints**: Activates a radar bubble showing an object's hotspot region. Costs **-50 points** (maximum 3 hints per round).
*   **Timer**: Beat the clock to secure a place on the record scoreboard!
