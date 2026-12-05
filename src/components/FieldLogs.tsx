import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Calendar,
  MapPin,
  X,
  ChevronLeft,
  ChevronRight,
  Camera,
  Zap,
  Compass,
  Trophy,
  Rocket,
  Images,
  Maximize2,
  ExternalLink,
} from 'lucide-react'
import type { Hackathon, Milestone } from '../lib/supabase'

type GalleryTab = 'All' | 'Hackathons' | 'Tech Visits' | 'Competitions' | 'Milestones'

const GALLERY_TABS: GalleryTab[] = [
  'All',
  'Hackathons',
  'Tech Visits',
  'Competitions',
  'Milestones',
]

// Unified item representing either a photo Milestone or a text/live-link Hackathon Win
interface UnifiedEventItem {
  id: string
  source: 'milestone' | 'hackathon'
  title: string
  event_category: string
  dateLabel: string
  location: string
  summary: string
  highlight_badge: string | null
  live_url: string
  images: string[]
  rawMilestone?: Milestone
}

function normalizeItems(milestones: Milestone[], hackathons: Hackathon[]): UnifiedEventItem[] {
  const fromMilestones: UnifiedEventItem[] = milestones.map((m) => ({
    id: `ms-${m.id}`,
    source: 'milestone',
    title: m.title,
    event_category: m.event_category,
    dateLabel: formatDate(m.event_date),
    location: m.location,
    summary: m.summary,
    highlight_badge: m.highlight_badge,
    live_url: '',
    images: Array.from(
      new Set([...(m.cover_image_url ? [m.cover_image_url] : []), ...(m.gallery_images || [])])
    ),
    rawMilestone: m,
  }))

  const fromHackathons: UnifiedEventItem[] = hackathons.map((h) => ({
    id: `hk-${h.id}`,
    source: 'hackathon',
    title: h.title,
    event_category: 'Competitions & Wins',
    dateLabel: h.year,
    location: '',
    summary: h.description,
    highlight_badge: h.prize,
    live_url: h.live_url,
    images: [],
  }))

  return [...fromMilestones, ...fromHackathons]
}

function matchesTab(category: string, tab: GalleryTab): boolean {
  if (tab === 'All') return true
  const c = category.toLowerCase()
  if (tab === 'Hackathons') return c.includes('hackathon')
  if (tab === 'Tech Visits') return c.includes('visit') || c.includes('hub')
  if (tab === 'Competitions') return c.includes('competition') || c.includes('win')
  if (tab === 'Milestones') return c.includes('milestone') || c.includes('launch')
  return true
}

function getCategoryStyle(category: string) {
  const c = category.toLowerCase()
  if (c.includes('hackathon')) {
    return {
      key: 'hackathon' as const,
      label: 'Hackathons',
      Icon: Zap,
      badgeCls: 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300',
      frameLabel: 'SPRINT LOG',
    }
  }
  if (c.includes('visit') || c.includes('hub')) {
    return {
      key: 'visit' as const,
      label: 'Tech Visits',
      Icon: Compass,
      badgeCls: 'bg-stone-500/15 border-stone-500/35 text-stone-700 dark:text-stone-300',
      frameLabel: 'FIELD PASS',
    }
  }
  if (c.includes('competition') || c.includes('win')) {
    return {
      key: 'competition' as const,
      label: 'Competitions',
      Icon: Trophy,
      badgeCls: 'bg-yellow-500/15 border-yellow-600/40 text-yellow-800 dark:text-yellow-300',
      frameLabel: 'PODIUM',
    }
  }
  return {
    key: 'milestone' as const,
    label: 'Milestones',
    Icon: Rocket,
    badgeCls: 'bg-emerald-500/15 border-emerald-600/35 text-emerald-800 dark:text-emerald-300',
    frameLabel: 'DISPATCH',
  }
}

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    if (Number.isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  } catch {
    return dateStr
  }
}

// ── Zero-Crop Ambient Photo Frame ─────────────────────────────────────────────
function AmbientPhotoFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
}: {
  src: string
  alt: string
  className?: string
  imgClassName?: string
}) {
  return (
    <div className={`relative overflow-hidden bg-[#0B0B0F] ${className}`}>
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-25 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/25 to-black/35 pointer-events-none"
      />
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`relative z-10 w-full h-full object-contain ${imgClassName}`}
      />
    </div>
  )
}

// ── Swipeable Zero-Crop Lightbox Modal ────────────────────────────────────────
function LightboxModal({
  item,
  initialIndex = 0,
  onClose,
}: {
  item: UnifiedEventItem
  initialIndex?: number
  onClose: () => void
}) {
  const [imgIdx, setImgIdx] = useState(initialIndex)
  const touchStartX = useRef<number | null>(null)
  const style = getCategoryStyle(item.event_category)
  const Icon = style.Icon
  const allImages = item.images

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') setImgIdx((i) => Math.max(0, i - 1))
      if (e.key === 'ArrowRight') setImgIdx((i) => Math.min(allImages.length - 1, i + 1))
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, allImages.length])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || allImages.length <= 1) return
    const diff = touchStartX.current - e.changedTouches[0].clientX
    if (diff > 40) setImgIdx((i) => Math.min(allImages.length - 1, i + 1))
    else if (diff < -40) setImgIdx((i) => Math.max(0, i - 1))
    touchStartX.current = null
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-6 md:p-10 bg-black/88 backdrop-blur-xl"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        initial={{ y: 36, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 24, opacity: 0, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {allImages.length > 0 && (
          <div
            className="relative w-full h-[46vh] sm:h-[58vh] max-h-[520px] bg-[#0B0B0E] select-none overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={allImages[imgIdx]}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="w-full h-full"
              >
                <AmbientPhotoFrame
                  src={allImages[imgIdx]}
                  alt={`${item.title} photo ${imgIdx + 1}`}
                  className="w-full h-full bg-[#0B0B0E]"
                  imgClassName="p-2 sm:p-4"
                />
              </motion.div>
            </AnimatePresence>

            <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black/75 border border-white/15 font-mono text-xs text-white flex items-center gap-1.5">
              <Images size={13} className="text-amber-400" />
              <span>
                {imgIdx + 1} / {allImages.length}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-white hover:border-amber-500/60 transition-colors"
              style={{ touchAction: 'manipulation' }}
            >
              <X size={18} />
            </button>

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setImgIdx((i) => Math.max(0, i - 1))}
                  disabled={imgIdx === 0}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-amber-400 disabled:opacity-30"
                  style={{ touchAction: 'manipulation' }}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setImgIdx((i) => Math.min(allImages.length - 1, i + 1))}
                  disabled={imgIdx === allImages.length - 1}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-amber-400 disabled:opacity-30"
                  style={{ touchAction: 'manipulation' }}
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        )}

        {allImages.length > 1 && (
          <div className="px-6 pt-4 flex gap-2.5 overflow-x-auto pb-1">
            {allImages.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setImgIdx(i)}
                className={`relative w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all bg-[var(--bg-elevated)] ${
                  i === imgIdx
                    ? 'border-amber-500 scale-105'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
                style={{ touchAction: 'manipulation' }}
              >
                <img src={img} alt="" className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[0.6875rem] ${style.badgeCls}`}
                >
                  <Icon size={12} />
                  {style.label}
                </span>
                {item.highlight_badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] font-mono text-[0.6875rem] text-[var(--text-primary)]">
                    {item.highlight_badge}
                  </span>
                )}
              </div>
              <h3 className="font-sans font-bold text-xl sm:text-2xl text-[var(--text-primary)] tracking-tight">
                {item.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 font-mono text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={13} className="text-amber-600 dark:text-amber-500" />
                  {item.dateLabel}
                </span>
                {item.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={13} className="text-amber-600 dark:text-amber-500" />
                    {item.location}
                  </span>
                )}
              </div>
            </div>

            {allImages.length === 0 && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-11 h-11 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex-shrink-0"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-5">
            {item.summary}
          </p>

          {item.live_url && (
            <a
              href={item.live_url}
              target="_blank"
              rel="noreferrer"
              className="pill-cta-primary w-full sm:w-fit"
            >
              View Live Deployment
              <ExternalLink size={15} />
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Single-Item Spotlight Spread (Photo-rich OR Podium card) ──────────────────
function FeaturedEventSpread({
  item,
  onOpen,
}: {
  item: UnifiedEventItem
  onOpen: (m: UnifiedEventItem, idx: number) => void
}) {
  const style = getCategoryStyle(item.event_category)
  const CatIcon = style.Icon
  const allImgs = item.images
  const [activeIdx, setActiveIdx] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  const currentSrc = allImgs[activeIdx] || allImgs[0] || ''

  // If no images (e.g., text-only Competition win), render a clean wide Podium Showcase without fake image frames
  if (allImgs.length === 0) {
    return (
      <motion.article
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="studio-card overflow-hidden ring-1 ring-amber-500/25 shadow-[0_14px_38px_-14px_rgba(245,158,11,0.2)]"
      >
        <div
          aria-hidden="true"
          className="h-1 w-full"
          style={{
            background: 'linear-gradient(90deg, #D97706 0%, #FBBF24 50%, #D97706 100%)',
          }}
        />
        <div className="p-6 sm:p-9 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-xs uppercase tracking-wider ${style.badgeCls}`}
              >
                <CatIcon size={12} />
                {style.label}
              </span>
              {item.highlight_badge && (
                <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 font-mono text-xs font-medium text-amber-800 dark:text-amber-300">
                  {item.highlight_badge}
                </span>
              )}
              <span className="font-mono text-xs text-[var(--text-muted)]">{item.dateLabel}</span>
            </div>

            <h3 className="font-sans font-bold text-2xl sm:text-3xl text-[var(--text-primary)] tracking-tight mb-3">
              {item.title}
            </h3>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {item.summary}
            </p>
          </div>

          {item.live_url && (
            <a
              href={item.live_url}
              target="_blank"
              rel="noreferrer"
              className="pill-cta-primary w-full sm:w-fit flex-shrink-0"
            >
              View Live Deployment
              <ExternalLink size={15} />
            </a>
          )}
        </div>
      </motion.article>
    )
  }

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      className="studio-card p-5 sm:p-8 lg:p-10 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(217,119,6,0.14) 0%, transparent 70%)',
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center relative z-10">
        <div className="lg:col-span-7 space-y-3">
          <button
            type="button"
            onClick={() => onOpen(item, activeIdx)}
            className="group relative w-full aspect-[16/10] max-h-[420px] rounded-2xl overflow-hidden border border-[var(--border-strong)] block text-left"
            style={{ touchAction: 'manipulation' }}
            aria-label={`Expand ${item.title} photo`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSrc}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="w-full h-full"
              >
                <AmbientPhotoFrame
                  src={currentSrc}
                  alt={`${item.title} view ${activeIdx + 1}`}
                  className="w-full h-full"
                  imgClassName="transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </motion.div>
            </AnimatePresence>

            <div className="absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono text-[0.65rem] uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <CatIcon size={12} />
              <span>{style.frameLabel}</span>
            </div>

            <div className="absolute top-3.5 right-3.5 z-20 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/90 group-hover:border-amber-400 group-hover:text-amber-300 transition-colors">
              <Maximize2 size={14} />
            </div>

            {allImgs.length > 1 && (
              <div className="absolute bottom-3.5 right-3.5 z-20 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 font-mono text-xs text-white flex items-center gap-1.5">
                <Images size={13} className="text-amber-400" />
                <span>
                  {activeIdx + 1} / {allImgs.length}
                </span>
              </div>
            )}
          </button>

          {allImgs.length > 1 && (
            <div className="grid grid-cols-3 sm:flex gap-2.5 overflow-x-auto pb-1">
              {allImgs.map((img, i) => {
                const isActive = i === activeIdx
                return (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={`relative h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                      isActive
                        ? 'border-amber-500 shadow-[0_0_20px_-6px_rgba(245,158,11,0.55)]'
                        : 'border-[var(--border-hairline)] opacity-65 hover:opacity-100'
                    }`}
                    style={{ touchAction: 'manipulation' }}
                    aria-label={`Preview photo ${i + 1}`}
                  >
                    <AmbientPhotoFrame src={img} alt="" className="w-full h-full" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-xs uppercase tracking-wider ${style.badgeCls}`}
              >
                <CatIcon size={12} />
                {style.label}
              </span>
              {item.highlight_badge && (
                <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 font-mono text-xs font-medium text-amber-800 dark:text-amber-300">
                  {item.highlight_badge}
                </span>
              )}
            </div>

            <h3 className="font-sans font-bold text-2xl sm:text-3xl text-[var(--text-primary)] tracking-tight leading-snug mb-4">
              {item.title}
            </h3>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
              {item.summary}
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} className="text-amber-600 dark:text-amber-500" />
                {item.dateLabel}
              </span>
              {item.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} className="text-amber-600 dark:text-amber-500" />
                  {item.location}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpen(item, activeIdx)}
              className="pill-cta-secondary w-full sm:w-fit"
            >
              <Images size={15} className="text-amber-600 dark:text-amber-400" />
              Open Fullscreen Gallery ({allImgs.length})
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

// ── Podium / Milestone Card for Grid View (handles BOTH photo & photo-less wins!) ──
function EventGridCard({
  item,
  idx,
  isWide,
  onOpen,
}: {
  item: UnifiedEventItem
  idx: number
  isWide: boolean
  onOpen: (m: UnifiedEventItem, idx: number) => void
}) {
  const style = getCategoryStyle(item.event_category)
  const CatIcon = style.Icon
  const allImgs = item.images
  const previewImg = allImgs[0] || ''
  const hasPhotos = allImgs.length > 0
  const isHackathonStack = style.key === 'hackathon' && allImgs.length > 1
  const isCompetition = style.key === 'competition'
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      layout={!shouldReduceMotion}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 24,
        delay: Math.min(idx * 0.05, 0.25),
      }}
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      className={`studio-card text-left overflow-visible group flex flex-col relative ${
        isWide ? 'lg:col-span-2' : ''
      } ${
        isCompetition
          ? 'ring-1 ring-amber-500/25 shadow-[0_14px_38px_-14px_rgba(245,158,11,0.22)]'
          : ''
      }`}
    >
      {isHackathonStack && (
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -top-2 inset-x-5 h-3.5 rounded-t-xl bg-[var(--bg-elevated)] border border-amber-500/30 -z-10 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-1"
        />
      )}

      {isCompetition && (
        <div
          aria-hidden="true"
          className="h-1 w-full rounded-t-[1.25rem]"
          style={{
            background: 'linear-gradient(90deg, #D97706 0%, #FBBF24 50%, #D97706 100%)',
          }}
        />
      )}

      {hasPhotos ? (
        <div className="px-3 pt-3 sm:px-4 sm:pt-4">
          <button
            type="button"
            onClick={() => onOpen(item, 0)}
            className="w-full overflow-hidden relative block text-left aspect-[3/2] rounded-xl border border-[var(--border-strong)] bg-[#0B0B0F]"
            style={{ touchAction: 'manipulation' }}
          >
            <AmbientPhotoFrame
              src={previewImg}
              alt={item.title}
              className="w-full h-full"
              imgClassName="transition-transform duration-500 group-hover:scale-[1.03]"
            />

            {allImgs.length > 1 && (
              <div className="absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-sm border border-white/20 font-mono text-[0.6875rem] text-white flex items-center gap-1.5">
                <Images size={12} className="text-amber-400" />
                <span>{allImgs.length} Photos</span>
              </div>
            )}

            <div className="absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-sm border border-white/15 font-mono text-[0.625rem] uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <CatIcon size={11} />
              <span>{style.frameLabel}</span>
            </div>
          </button>
        </div>
      ) : (
        /* Typographic Podium / Trophy Banner for wins without photos (e.g. Codathon) */
        <div className="px-6 pt-6 pb-2 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-10 -right-10 w-36 h-36 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.16) 0%, transparent 70%)' }}
          />
          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
              <CatIcon size={22} className="text-amber-600 dark:text-amber-400" />
            </div>
            {item.highlight_badge && (
              <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 font-mono text-xs font-semibold text-amber-800 dark:text-amber-300">
                {item.highlight_badge}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between w-full">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[0.65rem] uppercase tracking-wider ${style.badgeCls}`}
            >
              <CatIcon size={11} />
              {style.label}
            </span>
            <span className="font-mono text-[0.6875rem] text-[var(--text-muted)]">
              {item.dateLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpen(item, 0)}
            className="text-left block w-full group/title"
          >
            <h3 className="font-sans font-bold text-lg sm:text-xl text-[var(--text-primary)] group-hover/title:text-amber-700 dark:group-hover/title:text-amber-400 transition-colors mb-2.5 leading-snug">
              {item.title}
            </h3>
          </button>

          {item.summary && (
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
              {item.summary}
            </p>
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 font-mono text-[0.6875rem] text-[var(--text-muted)]">
          {item.live_url ? (
            <a
              href={item.live_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:border-amber-500/45 text-xs font-mono text-amber-700 dark:text-amber-300 transition-colors"
              style={{ touchAction: 'manipulation' }}
            >
              <ExternalLink size={13} />
              View Live Deployment
            </a>
          ) : item.location ? (
            <span className="inline-flex items-center gap-1.5 truncate">
              <MapPin size={12} className="text-amber-600 dark:text-amber-500/80 flex-shrink-0" />
              <span className="truncate">{item.location}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Camera size={12} className="text-amber-600 dark:text-amber-500/80" />
              <span>Event Log</span>
            </span>
          )}

          {hasPhotos && (
            <button
              type="button"
              onClick={() => onOpen(item, 0)}
              className="text-amber-700 dark:text-amber-400 hover:underline min-h-[44px] inline-flex items-center"
              style={{ touchAction: 'manipulation' }}
            >
              {allImgs.length > 1 ? `View ${allImgs.length} photos →` : 'Expand photo →'}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default function FieldLogs({
  milestones,
  hackathons = [],
}: {
  milestones: Milestone[]
  hackathons?: Hackathon[]
}) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('All')
  const [selected, setSelected] = useState<{ item: UnifiedEventItem; idx: number } | null>(null)
  const shouldReduceMotion = useReducedMotion()

  const unified = normalizeItems(milestones, hackathons)
  if (unified.length === 0) return null

  const filtered =
    activeTab === 'All'
      ? unified
      : unified.filter((m) => matchesTab(m.event_category, activeTab))

  // Separate photo-rich events from photo-less wins so tall photo cards never stretch text-only cards into empty black space
  const photoEvents = filtered.filter((m) => m.images.length > 0)
  const textWins = filtered.filter((m) => m.images.length === 0)

  const photoGridColsClass =
    photoEvents.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'

  return (
    <>
      <AnimatePresence>
        {selected && (
          <LightboxModal
            item={selected.item}
            initialIndex={selected.idx}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>

      <section id="gallery" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-14">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700 dark:text-amber-500/85 block mb-3">
                Moments, Wins &amp; Events
              </span>
              <h2 className="display-heading" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}>
                Field Logs &amp; <span className="editorial-accent font-normal">Gallery</span>
              </h2>
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter gallery by event category"
            >
              {GALLERY_TABS.map((tab) => {
                const active = activeTab === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab)}
                    className={`relative min-h-[44px] px-4 sm:px-5 py-2 rounded-full text-sm font-medium transition-colors duration-200 ${
                      active
                        ? 'text-white dark:text-[#09090B]'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:border-amber-500/40 hover:text-[var(--text-primary)]'
                    }`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    {active && (
                      <motion.span
                        layoutId="galleryActivePill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-[#18181B] dark:bg-[#FAFAFA] -z-0"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="studio-card p-10 text-center">
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-muted)]">
                No entries in {activeTab}
              </p>
            </div>
          ) : (
            <div className="space-y-6 sm:space-y-8">
              {/* 1. Photo-Rich Moments & Hackathons */}
              {photoEvents.length === 1 ? (
                <FeaturedEventSpread
                  item={photoEvents[0]}
                  onOpen={(item, idx) => setSelected({ item, idx })}
                />
              ) : photoEvents.length > 1 ? (
                <motion.div
                  layout={!shouldReduceMotion}
                  className={`grid ${photoGridColsClass} gap-5 sm:gap-6 items-stretch`}
                >
                  <AnimatePresence mode="popLayout">
                    {photoEvents.map((item, idx) => (
                      <EventGridCard
                        key={item.id}
                        item={item}
                        idx={idx}
                        isWide={idx === 0 && photoEvents.length >= 3}
                        onOpen={(m, i) => setSelected({ item: m, idx: i })}
                      />
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : null}

              {/* 2. Photo-less Podium / Competition Banners (compact, zero empty vertical void) */}
              {textWins.length > 0 && (
                <div className={textWins.length === 1 ? 'space-y-5' : 'grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6'}>
                  {textWins.map((win) => (
                    <FeaturedEventSpread
                      key={win.id}
                      item={win}
                      onOpen={(item, idx) => setSelected({ item, idx })}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
