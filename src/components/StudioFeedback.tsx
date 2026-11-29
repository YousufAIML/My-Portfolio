import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { Check } from 'lucide-react'

const TOAST_EVENT = 'portfolio-toast'

export function emitToast(message: string) {
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: message }))
}

export default function StudioFeedback({ defaultTitle = 'Mohammed Yousuf — AI & Full-Stack Software Engineer' }: { defaultTitle?: string }) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  })

  const [toast, setToast] = useState<string | null>(null)

  // Floating toast listener
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const handler = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail
      setToast(msg)
      clearTimeout(timer)
      timer = setTimeout(() => setToast(null), 2400)
    }
    window.addEventListener(TOAST_EVENT, handler)
    return () => {
      clearTimeout(timer)
      window.removeEventListener(TOAST_EVENT, handler)
    }
  }, [])

  // Subtle tab-switch title easter egg
  useEffect(() => {
    const onVisibility = () => {
      document.title = document.hidden ? 'Still shipping — Mohammed Yousuf' : defaultTitle
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      document.title = defaultTitle
    }
  }, [defaultTitle])

  return (
    <>
      {/* Hairline Amber Scroll Progress Beam */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[80] origin-left pointer-events-none"
        style={{
          scaleX,
          background: 'linear-gradient(90deg, #D97706 0%, #F59E0B 60%, #FDE68A 100%)',
          boxShadow: '0 0 12px rgba(245, 158, 11, 0.55)',
        }}
      />

      {/* Floating Bottom-Center Studio Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[220] max-w-[calc(100vw-2rem)] px-4 py-2.5 rounded-full bg-[var(--bg-card)] border border-amber-500/40 shadow-2xl flex items-center gap-2.5 pointer-events-none"
            role="status"
            aria-live="polite"
          >
            <span className="w-5 h-5 rounded-full bg-amber-500/15 flex items-center justify-center flex-shrink-0">
              <Check size={12} className="text-amber-600 dark:text-amber-400" />
            </span>
            <span className="font-mono text-xs text-[var(--text-primary)] truncate">
              {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
