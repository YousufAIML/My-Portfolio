import { useEffect, useRef } from 'react'

// Ambient warm-amber backdrops + Iron Man Mark VII schematic + 60fps mouse spotlight
export default function Particles() {
  const glowRef = useRef<HTMLDivElement>(null)
  const suitRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!isFinePointer || reducedMotion) return

    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 3
    let currentX = targetX
    let currentY = targetY
    let rafId = 0
    let activeCard: HTMLElement | null = null

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX
      targetY = e.clientY

      const el = (e.target as HTMLElement | null)?.closest('.studio-card') as HTMLElement | null
      if (activeCard && activeCard !== el) {
        activeCard.style.setProperty('--card-hover', '0')
      }
      activeCard = el
      if (el) {
        const rect = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
        el.style.setProperty('--my', `${e.clientY - rect.top}px`)
        el.style.setProperty('--card-hover', '1')
      }
    }

    const onPointerLeave = () => {
      if (activeCard) {
        activeCard.style.setProperty('--card-hover', '0')
        activeCard = null
      }
    }

    const tick = () => {
      currentX += (targetX - currentX) * 0.14
      currentY += (targetY - currentY) * 0.14
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 280}px, ${currentY - 280}px, 0)`
      }
      if (suitRef.current) {
        const normX = (currentX / window.innerWidth - 0.5) * 18
        const normY = (currentY / window.innerHeight - 0.5) * 14
        suitRef.current.style.transform = `translate3d(${normX}px, ${normY}px, 0)`
      }
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Top warm bronze/gold ambient aura */}
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[min(1000px,120vw)] h-[520px] rounded-full opacity-90 dark:opacity-80 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(217, 119, 6, 0.14) 0%, rgba(245, 158, 11, 0.05) 45%, transparent 72%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Movie-Accurate Mark VII Repulsor-Pose Schematic Watermark */}
      <div
        className="fixed inset-0 flex items-center justify-center pt-10 transition-opacity duration-500"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 75% at 50% 45%, rgba(0,0,0,1) 45%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0) 100%)',
          maskImage:
            'radial-gradient(ellipse 75% 75% at 50% 45%, rgba(0,0,0,1) 45%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0) 100%)',
        }}
      >
        <div ref={suitRef} className="will-change-transform">
          <img
            src="/ironman-bg.png"
            alt=""
            className="w-[min(390px,90vw)] sm:w-[440px] md:w-[500px] h-auto select-none pointer-events-none opacity-[0.12] dark:opacity-[0.20] brightness-[0.35] sepia dark:brightness-100 dark:sepia-0 transition-all duration-500"
          />
        </div>
      </div>

      {/* Smooth mouse-following warm amber spotlight aura (desktop hover) */}
      <div
        ref={glowRef}
        className="hidden md:block fixed top-0 left-0 w-[560px] h-[560px] rounded-full will-change-transform opacity-75 dark:opacity-90"
        style={{
          transform: 'translate3d(30vw, 15vh, 0)',
          background:
            'radial-gradient(circle, rgba(245, 158, 11, 0.11) 0%, rgba(217, 119, 6, 0.04) 38%, transparent 70%)',
          filter: 'blur(24px)',
        }}
      />

      {/* Lower-right warm tint */}
      <div
        className="absolute bottom-[-15%] right-[-10%] w-[520px] h-[520px] rounded-full opacity-50 dark:opacity-40"
        style={{
          background: 'radial-gradient(circle, rgba(217, 119, 6, 0.09) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
    </div>
  )
}
