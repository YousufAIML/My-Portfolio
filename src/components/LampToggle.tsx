import { useState } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useTheme } from '../lib/theme'
import { emitToast } from './StudioFeedback'

/**
 * Interactive Studio Pendant Lamp & Pull-Cord Light Switch
 * - Desktop (md+): Hangs from the top-right edge with a draggable pull-cord & glowing bulb cone.
 * - Mobile (< md): Compact interactive Lamp Switch pill inside Navbar so it never overlaps controls.
 */
export function DesktopLampToggle() {
  const { theme, toggle } = useTheme()
  const isLight = theme === 'light'
  const [hovered, setHovered] = useState(false)
  const [flash, setFlash] = useState(false)

  // Physical cord pull offset
  const pullY = useMotionValue(0)
  const cordHeight = useTransform(pullY, (v) => 18 + Math.max(0, v))
  const lampTilt = useTransform(pullY, [0, 32], [0, -3])

  const triggerToggle = () => {
    setFlash(true)
    toggle()
    emitToast(isLight ? 'Obsidian dark mode active' : 'Daylight studio mode illuminated')
    setTimeout(() => setFlash(false), 550)
  }

  const handleDragEnd = (_: unknown, info: { offset: { y: number } }) => {
    animate(pullY, 0, { type: 'spring', stiffness: 520, damping: 18 })
    if (info.offset.y > 12) {
      triggerToggle()
    }
  }

  return (
    <div
      className="hidden md:flex fixed top-0 right-5 lg:right-8 z-[60] flex-col items-center select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Expanding light cone burst when switched ON */}
      {flash && (
        <motion.div
          initial={{ opacity: 0.7, scale: 0.2 }}
          animate={{ opacity: 0, scale: 3.6 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="pointer-events-none fixed top-14 right-10 w-64 h-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(253,230,138,0.55) 0%, rgba(245,158,11,0.2) 45%, transparent 72%)',
          }}
        />
      )}

      {/* Ambient downward lamp glow cone when Light Mode is ON */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-14 -z-10 w-36 h-44 transition-opacity duration-500 ${
          isLight ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          clipPath: 'polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)',
          background:
            'linear-gradient(180deg, rgba(245, 158, 11, 0.24) 0%, rgba(251, 191, 36, 0.06) 65%, transparent 100%)',
          filter: 'blur(6px)',
        }}
      />

      {/* Ceiling mount + cable */}
      <div className="w-6 h-1.5 rounded-b-full bg-zinc-700 dark:bg-zinc-600" />
      <div className="w-[1.5px] h-5 bg-gradient-to-b from-zinc-600 to-amber-700/70" />

      {/* Lamp Fixture (clickable OR pullable) */}
      <motion.div
        style={{ rotate: lampTilt }}
        className="relative flex flex-col items-center"
      >
        <button
          type="button"
          onClick={triggerToggle}
          aria-label={isLight ? 'Pull lamp cord to switch to dark mode' : 'Pull lamp cord to switch to light mode'}
          title={isLight ? 'Click or pull cord for Obsidian Dark Mode' : 'Click or pull cord for Daylight Light Mode'}
          className="group relative flex flex-col items-center focus:outline-none cursor-pointer"
        >
          {/* Brass socket */}
          <div className="w-4 h-2.5 rounded-t-sm bg-gradient-to-b from-amber-600 to-amber-800 border border-amber-500/40" />

          {/* Architectural Dome Shade */}
          <div
            className={`w-12 h-6 rounded-t-full border transition-all duration-300 flex items-end justify-center overflow-hidden ${
              isLight
                ? 'bg-gradient-to-b from-zinc-800 to-zinc-900 border-amber-600/60 shadow-[0_6px_24px_rgba(217,119,6,0.35)]'
                : 'bg-gradient-to-b from-[#18181B] to-[#09090B] border-white/15 group-hover:border-amber-500/45'
            }`}
          >
            {/* Inner reflective rim */}
            <div
              className={`w-full h-1.5 transition-colors duration-300 ${
                isLight ? 'bg-amber-300/70' : 'bg-amber-500/15 group-hover:bg-amber-500/35'
              }`}
            />
          </div>

          {/* Glowing Bulb Filament */}
          <div
            className={`-mt-0.5 w-4 h-3 rounded-b-full transition-all duration-300 ${
              isLight
                ? 'bg-amber-300 shadow-[0_0_20px_6px_rgba(245,158,11,0.65)]'
                : 'bg-amber-900/50 border-x border-b border-amber-500/30 group-hover:bg-amber-500/40'
            }`}
          />
        </button>

        {/* Draggable Physical Pull-Cord & Tassel */}
        <motion.div
          drag="y"
          dragConstraints={{ top: 0, bottom: 26 }}
          dragElastic={0.18}
          onDragEnd={handleDragEnd}
          onClick={triggerToggle}
          style={{ y: pullY, touchAction: 'none' }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.95 }}
          title="Pull cord!"
          className="cursor-grab active:cursor-grabbing flex flex-col items-center pt-0.5 pb-2 px-3"
        >
          {/* Cord */}
          <motion.div
            style={{ height: cordHeight }}
            className="w-[1.5px] bg-gradient-to-b from-amber-500/70 to-amber-400"
          />
          {/* Weighted Brass Pull Bead */}
          <div
            className={`w-2.5 h-3.5 rounded-full border transition-all duration-300 ${
              isLight
                ? 'bg-amber-500 border-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.6)]'
                : 'bg-amber-600/70 border-amber-400/50 hover:bg-amber-400'
            }`}
          />
        </motion.div>
      </motion.div>

      {/* Hover label pill */}
      {hovered && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 px-2.5 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-lg whitespace-nowrap pointer-events-none"
        >
          <span className="font-mono text-[0.625rem] tracking-wider uppercase text-[var(--text-secondary)]">
            {isLight ? 'Pull • Dark' : 'Pull • Light'}
          </span>
        </motion.div>
      )}
    </div>
  )
}

/**
 * Compact Mobile Lamp Switch for the Navbar (< md)
 */
export function MobileLampButton() {
  const { theme, toggle } = useTheme()
  const isLight = theme === 'light'

  return (
    <button
      type="button"
      onClick={() => {
        toggle()
        emitToast(isLight ? 'Obsidian dark mode active' : 'Daylight studio mode illuminated')
      }}
      aria-label={isLight ? 'Turn off lamp (dark mode)' : 'Turn on lamp (light mode)'}
      className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border transition-all duration-300 ${
        isLight
          ? 'bg-amber-500/15 border-amber-600/40 text-amber-700 shadow-[0_0_18px_-4px_rgba(217,119,6,0.45)]'
          : 'bg-[#111113]/90 border-white/10 text-amber-400 hover:border-amber-500/40'
      }`}
      style={{ touchAction: 'manipulation' }}
    >
      {/* Custom mini pendant lamp SVG */}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2V5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <path
          d="M6 12C6 8.686 8.686 6 12 6C15.314 6 18 8.686 18 12H6Z"
          fill={isLight ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 12C9.5 13.381 10.619 14.5 12 14.5C13.381 14.5 14.5 13.381 14.5 12"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        {isLight && (
          <>
            <path d="M12 17.5V20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M7.5 16.5L6 18.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M16.5 16.5L18 18.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </>
        )}
      </svg>
    </button>
  )
}
