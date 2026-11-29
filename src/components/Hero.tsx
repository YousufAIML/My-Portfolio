import { useState, useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import {
  SiPython,
  SiReact,
  SiTypescript,
  SiSupabase,
  SiPostgresql,
} from 'react-icons/si'
import type { Profile } from '../lib/supabase'
import { emitToast } from './StudioFeedback'

function getISTTime() {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}

function MagneticAnchor({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 280, damping: 18 })
  const springY = useSpring(y, { stiffness: 280, damping: 18 })

  const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    x.set((e.clientX - rect.left - rect.width / 2) * 0.22)
    y.set((e.clientY - rect.top - rect.height / 2) * 0.25)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.a
      ref={ref}
      href={href}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
    >
      {children}
    </motion.a>
  )
}

function OpenAIBrandIcon({ size = 14, style }: { size?: number; style?: React.CSSProperties; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={style} aria-hidden="true">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  )
}

function DotMatrixGlobe() {
  const rows = 9
  const dots: { cx: number; cy: number; active: boolean }[] = []
  for (let r = 0; r < rows; r++) {
    const lat = ((r + 0.5) / rows - 0.5) * Math.PI
    const radiusAtLat = Math.cos(lat)
    const count = Math.max(3, Math.round(radiusAtLat * 14))
    const cy = 60 + Math.sin(lat) * 44
    for (let c = 0; c < count; c++) {
      const xNorm = count === 1 ? 0 : (c / (count - 1)) * 2 - 1
      const cx = 60 + xNorm * radiusAtLat * 44
      const isISTCluster = r >= 3 && r <= 5 && xNorm >= 0.05 && xNorm <= 0.45
      dots.push({ cx, cy, active: isISTCluster })
    }
  }

  return (
    <svg viewBox="0 0 120 120" className="w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0" aria-hidden="true">
      <circle cx="60" cy="60" r="48" fill="none" stroke="var(--border-strong)" strokeWidth="1" />
      <ellipse cx="60" cy="60" rx="24" ry="48" fill="none" stroke="rgba(217,119,6,0.22)" strokeWidth="0.75" />
      <line x1="12" y1="60" x2="108" y2="60" stroke="var(--border-hairline)" strokeWidth="0.75" />
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.cx}
          cy={d.cy}
          r={d.active ? 2.3 : 1.35}
          fill={d.active ? 'var(--amber)' : 'rgba(113, 113, 122, 0.4)'}
        />
      ))}
    </svg>
  )
}

const BENTO_STACK = [
  { label: 'Python', icon: SiPython, tint: '#D97706' },
  { label: 'React', icon: SiReact, tint: '#D97706' },
  { label: 'TypeScript', icon: SiTypescript, tint: '#B45309' },
  { label: 'Supabase', icon: SiSupabase, tint: '#10B981' },
  { label: 'AI / LLMs', icon: OpenAIBrandIcon, tint: 'var(--icon-mono)' },
  { label: 'PostgreSQL', icon: SiPostgresql, tint: '#D97706' },
]

export default function Hero({ profile }: { profile: Profile }) {
  const [copied, setCopied] = useState(false)
  const [istTime, setIstTime] = useState(getISTTime)
  const displayEmail = profile.email || 'hello@mdyousuf.me'

  useEffect(() => {
    const id = setInterval(() => setIstTime(getISTTime()), 1000)
    return () => clearInterval(id)
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(displayEmail)
      setCopied(true)
      emitToast(`Copied ${displayEmail}`)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Fallback ignored
    }
  }

  return (
    <section
      id="home"
      className="relative z-10 pt-28 sm:pt-32 lg:pt-36 pb-16 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Animated Warm-Gold Radial Mesh & Geometric Light Beam */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="hero-light-beam absolute top-6 left-1/2 w-[min(860px,115vw)] h-[420px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 45%, rgba(245, 158, 11, 0.16) 0%, rgba(217, 119, 6, 0.06) 45%, transparent 72%)',
            filter: 'blur(48px)',
          }}
        />
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-56 opacity-40"
          style={{ background: 'linear-gradient(180deg, rgba(217,119,6,0.5) 0%, transparent 100%)' }}
        />
        <div
          className="absolute top-24 left-1/2 -translate-x-1/2 w-[min(720px,92vw)] h-px opacity-25"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(217,119,6,0.45) 50%, transparent 100%)',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Centered Editorial Hero Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto text-center flex flex-col items-center"
        >
          {/* Status Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-strong)] mb-7 shadow-sm backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
            </span>
            <span className="font-mono text-[0.7rem] sm:text-xs tracking-wide text-[var(--text-secondary)]">
              Open to SDE-1 &amp; AI Engineering Roles
            </span>
          </div>

          {/* Massive Editorial Statement */}
          <h1
            className="display-heading mb-7"
            style={{ fontSize: 'clamp(2.15rem, 6vw, 5.25rem)' }}
          >
            Turning complex problems into{' '}
            <span className="editorial-accent font-normal inline-block">
              intelligent AI systems
            </span>
          </h1>

          {/* Signature Blended Photo Identity Line */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 text-base sm:text-lg text-[var(--text-secondary)] font-medium mb-9 leading-relaxed">
            <span>Hello, I&apos;m</span>

            {/* Warm Gold/Bronze Pill Badge */}
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-600/35 dark:border-amber-500/35 text-amber-800 dark:text-[#FCD34D] font-semibold text-sm sm:text-base shadow-[0_0_24px_-6px_rgba(217,119,6,0.3)]">
              {profile.name || 'Mohammed Yousuf'}
            </span>

            {/* Seamlessly Blended Portrait Photo Pill (upper-body zoom + interactive hover pop) */}
            <motion.span
              whileHover={{ scale: 1.18, y: -2 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              className="group/avatar relative inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden align-middle flex-shrink-0 cursor-pointer"
              style={{
                background: 'radial-gradient(circle at 50% 40%, rgba(217,119,6,0.22) 0%, transparent 78%)',
                boxShadow: '0 0 32px -4px rgba(217, 119, 6, 0.38)',
              }}
              title={profile.name}
            >
              {profile.photo_url ? (
                <img
                  src={profile.photo_url}
                  alt={profile.name}
                  className="w-full h-full object-cover object-[50%_14%] scale-[1.45] transition-transform duration-300 group-hover/avatar:scale-[1.55]"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(circle, rgba(0,0,0,1) 54%, rgba(0,0,0,0.45) 80%, rgba(0,0,0,0) 100%)',
                    maskImage:
                      'radial-gradient(circle, rgba(0,0,0,1) 54%, rgba(0,0,0,0.45) 80%, rgba(0,0,0,0) 100%)',
                  }}
                  loading="eager"
                />
              ) : (
                <span className="font-sans font-bold text-base sm:text-lg tracking-tight text-amber-700 dark:text-amber-400">
                  MY
                </span>
              )}
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full ring-1 ring-inset ring-amber-600/30 dark:ring-amber-500/35 group-hover/avatar:ring-amber-400/70 transition-colors pointer-events-none"
              />
            </motion.span>

            <span className="text-[var(--text-primary)]">AI &amp; Full-Stack Software Engineer</span>
          </div>

          {/* Primary Action Row */}
          <div className="flex flex-col xs:flex-row items-center justify-center gap-3 w-full sm:w-auto mb-14 sm:mb-16">
            <MagneticAnchor href="#contact" className="pill-cta-primary w-full xs:w-auto">
              Let&apos;s Connect
              <ArrowUpRight size={16} />
            </MagneticAnchor>

            <button
              type="button"
              onClick={copyEmail}
              className="pill-cta-secondary w-full xs:w-auto max-w-full font-mono text-xs sm:text-sm"
              aria-label={`Copy email ${displayEmail}`}
            >
              {copied ? (
                <>
                  <Check size={15} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
                  <span className="text-amber-700 dark:text-amber-300 truncate max-w-[240px] sm:max-w-none">Copied {displayEmail}</span>
                </>
              ) : (
                <>
                  <Copy size={15} className="text-[var(--text-secondary)] flex-shrink-0" />
                  <span className="truncate max-w-[240px] sm:max-w-none">{displayEmail}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* ── 3-Card Bento Grid Directly Below Hero ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5"
        >
          {/* Card 1: Builder Philosophy */}
          <div className="studio-card p-6 sm:p-7 flex flex-col justify-between min-h-[240px] relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute -top-12 -right-12 w-40 h-40 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.16) 0%, transparent 70%)' }}
            />
            <div>
              <span className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-amber-700 dark:text-amber-500/85 block mb-2.5">
                Builder Philosophy
              </span>
              <h2 className="font-sans font-semibold text-lg sm:text-xl text-[var(--text-primary)] tracking-tight leading-snug">
                Architecting scalable AI apps &amp; full-stack software
              </h2>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {BENTO_STACK.map(({ label, icon: Icon, tint }, i) => (
                <motion.div
                  key={label}
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 4 + (i % 3) * 0.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: i * 0.35,
                  }}
                  whileHover={{ y: -5, scale: 1.04 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] hover:border-amber-500/45 transition-colors cursor-default"
                >
                  <Icon size={14} style={{ color: tint }} className="flex-shrink-0" />
                  <span>{label}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Card 2: Collaboration CTA */}
          <div className="studio-card p-6 sm:p-7 flex flex-col justify-between min-h-[240px] relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(circle at 50% 100%, rgba(245, 158, 11, 0.1) 0%, transparent 65%)',
              }}
            />
            <div className="flex items-start justify-between gap-4 relative z-10">
              <div>
                <span className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-amber-700 dark:text-amber-500/85 block mb-2.5">
                  Collaboration
                </span>
                <h2 className="font-sans font-semibold text-lg sm:text-xl text-[var(--text-primary)] tracking-tight leading-snug">
                  Let&apos;s build together on your next AI or software product
                </h2>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[var(--bg-elevated)] border border-amber-500/30 flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_-6px_rgba(217,119,6,0.3)]">
                <span className="font-sans font-bold text-sm text-amber-700 dark:text-amber-400">MY</span>
              </div>
            </div>

            <div className="mt-6 relative z-10">
              <button
                type="button"
                onClick={copyEmail}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:border-amber-500/45 flex items-center justify-between gap-2 text-sm text-[var(--text-primary)] transition-all"
                style={{ touchAction: 'manipulation' }}
              >
                <span className="font-mono text-xs truncate text-[var(--text-secondary)]">
                  {copied ? 'Email copied to clipboard' : displayEmail}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 flex-shrink-0">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy'}
                </span>
              </button>
            </div>
          </div>

          {/* Card 3: Timezone & Presence */}
          <div className="studio-card p-6 sm:p-7 flex flex-col justify-between min-h-[240px] relative overflow-hidden">
            <div>
              <span className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-amber-700 dark:text-amber-500/85 block mb-2.5">
                Timezone &amp; Presence
              </span>
              <h2 className="font-sans font-semibold text-lg sm:text-xl text-[var(--text-primary)] tracking-tight leading-snug">
                Mysore / Bengaluru, India (IST)
              </h2>
            </div>

            <div className="mt-4 flex items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span className="font-mono text-[0.72rem] tabular-nums text-[var(--text-primary)]">
                    {istTime} IST • Live
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Available from{' '}
                  <span className="text-[var(--text-primary)] font-medium">
                    {profile.available_from || 'Oct 2026'}
                  </span>{' '}
                  • Open to Remote &amp; Relocation
                </p>
              </div>
              <DotMatrixGlobe />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
