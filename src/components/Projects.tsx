import { useState, useMemo, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  Github,
  Layers,
  Cpu,
  BarChart3,
  ShieldAlert,
  Activity,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  X,
} from 'lucide-react'
import type { Project } from '../lib/supabase'

type FilterTab = 'All' | 'AI & Full-Stack' | 'Data & ML'

const FILTER_TABS: FilterTab[] = ['All', 'AI & Full-Stack', 'Data & ML']

function cleanText(text: string): string {
  return text
    .replace(/\(ai assisted\)/gi, '')
    .replace(/built with ai assistance\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function getProjectPriority(p: Project): number {
  const t = p.title.toLowerCase()
  if (t.includes('problempool')) return 1
  if (t.includes('medisense')) return 2
  if (t.includes('flameguard')) return 3
  if (t.includes('ipo')) return 4
  if (t.includes('hr') || t.includes('attrition')) return 5
  if (t.includes('superstore') || t.includes('zomato')) return 6
  if (p.featured_rank != null) return 10 + p.featured_rank
  return 50 + (p.order_index ?? 0)
}

function resolveCategory(p: Project): 'AI & Full-Stack' | 'Data & ML' {
  const cat = (p.category || '').toLowerCase()
  const title = p.title.toLowerCase()
  if (
    cat.includes('data') ||
    cat.includes('ml') ||
    title.includes('ipo') ||
    title.includes('hr') ||
    title.includes('superstore') ||
    title.includes('zomato') ||
    p.project_type === 'main'
  ) {
    if (
      title.includes('problempool') ||
      title.includes('medisense') ||
      title.includes('flameguard')
    ) {
      return 'AI & Full-Stack'
    }
    return 'Data & ML'
  }
  return 'AI & Full-Stack'
}

function getProjectBullets(p: Project): string[] {
  const t = p.title.toLowerCase()
  if (t.includes('problempool')) {
    return [
      '100+ curated real-world engineering challenges indexed across 9 technical domains',
      'Full-stack authentication and role-based user flows powered by Google OAuth & Supabase',
      'Integrated Razorpay checkout pipeline for Pro workspace access and billing verification',
      'Grok AI MVP builder module that converts problem briefs into structured starter architectures',
    ]
  }
  if (t.includes('medisense')) {
    return [
      'Structured LLM extraction pipeline parsing raw diagnostic lab reports into clean JSON',
      'Translates dense clinical terminology and biomarker ranges into plain-English guidance',
      'Highlights abnormal values with severity context and suggested follow-up questions',
      'Fast, accessible patient-first interface built with React, TypeScript, and Supabase',
    ]
  }
  if (t.includes('flameguard')) {
    return [
      'Real-time AI fire and smoke detection pipeline processing continuous visual telemetry',
      'Automated low-latency alert dispatching triggered immediately on threshold detection',
      'Persistent incident logging and event history stored in Supabase PostgreSQL',
      'Live monitoring view built for rapid situational awareness and response tracking',
    ]
  }
  if (t.includes('ipo')) {
    return [
      'Regression modeling pipeline trained on historical data from 549 Indian IPO listings',
      'Engineered subscription, GMP, issue-size, and sector momentum features in Python',
      'Evaluated tree-based and linear estimators with cross-validation to minimize error',
      'Packaged reproducible notebook workflows in Pandas, NumPy, and Scikit-Learn',
    ]
  }
  if (t.includes('hr') || t.includes('attrition')) {
    return [
      'Classification and cohort attrition analysis across 1,470 employee records',
      'PostgreSQL window functions and CTEs computing department retention and pay bands',
      'Identified top turnover drivers via Scikit-Learn feature importance scoring',
      'Interactive Power BI executive dashboards summarizing attrition risk segments',
    ]
  }
  if (t.includes('superstore') || t.includes('zomato')) {
    return [
      'End-to-end exploratory data analysis over 9,994 retail orders and shipping records',
      'Quantified discount erosion on net margins across sub-categories and regions',
      'Uncovered seasonal demand spikes and high-performing regional fulfillment segments',
      'Visual storytelling suite built with Matplotlib, Seaborn, and Pandas',
    ]
  }

  const bullets: string[] = []
  if (p.key_metric) bullets.push(cleanText(p.key_metric))
  if (p.architecture_tags?.length) {
    bullets.push(`Architecture: ${p.architecture_tags.join(' • ')}`)
  }
  const sentences = cleanText(p.description)
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 8)
  for (const s of sentences) {
    if (bullets.length < 4) bullets.push(s)
  }
  if (p.tech_stack.length > 0 && bullets.length < 4) {
    bullets.push(`Built with ${p.tech_stack.slice(0, 5).join(', ')}`)
  }
  return bullets
}

function getPreviewMeta(p: Project) {
  const t = p.title.toLowerCase()
  if (t.includes('problempool')) return { icon: Layers, url: 'problempool.tech', tag: 'SAAS // 9 DOMAINS' }
  if (t.includes('medisense')) return { icon: Activity, url: 'medisense.ai', tag: 'LLM PIPELINE // HEALTH' }
  if (t.includes('flameguard')) return { icon: ShieldAlert, url: 'flameguard.ai', tag: 'CV SAFETY // REAL-TIME' }
  if (t.includes('ipo')) return { icon: TrendingUp, url: 'ipo-valuation-ml', tag: 'ML REGRESSION // 549 IPOS' }
  if (t.includes('hr')) return { icon: BarChart3, url: 'hr-attrition-ml', tag: 'SQL + ML // 1,470 ROWS' }
  return { icon: Cpu, url: p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), tag: 'SYSTEM ARCHITECTURE' }
}

function getAllProjectImages(p: Project): string[] {
  return Array.from(
    new Set([
      ...(p.image_url ? [p.image_url] : []),
      ...(p.gallery_images || []),
    ])
  )
}

// ── Zero-Crop Ambient Screenshot Frame ────────────────────────────────────────
function AmbientScreenshotFrame({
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
    <div className={`relative overflow-hidden bg-[var(--bg-elevated)] ${className}`}>
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10 pointer-events-none"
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

// ── Fullscreen Swipeable Lightbox Modal for Project Screenshots ───────────────
function ProjectLightbox({
  project,
  initialIndex = 0,
  onClose,
}: {
  project: Project
  initialIndex?: number
  onClose: () => void
}) {
  const [imgIdx, setImgIdx] = useState(initialIndex)
  const touchStartX = useRef<number | null>(null)
  const allImages = getAllProjectImages(project)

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
        className="w-full sm:max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative w-full h-[46vh] sm:h-[62vh] max-h-[560px] bg-[#0B0B0E] select-none overflow-hidden"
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
              <AmbientScreenshotFrame
                src={allImages[imgIdx]}
                alt={`${project.title} screenshot ${imgIdx + 1}`}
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
            aria-label="Close project preview"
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
                aria-label="Previous screenshot"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-amber-400 disabled:opacity-30"
                style={{ touchAction: 'manipulation' }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => setImgIdx((i) => Math.min(allImages.length - 1, i + 1))}
                disabled={imgIdx === allImages.length - 1}
                aria-label="Next screenshot"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-amber-400 disabled:opacity-30"
                style={{ touchAction: 'manipulation' }}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </div>

        {allImages.length > 1 && (
          <div className="px-6 pt-4 flex gap-2.5 overflow-x-auto pb-1">
            {allImages.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setImgIdx(i)}
                className={`relative w-20 h-12 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all bg-[var(--bg-elevated)] ${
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

        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-sans font-bold text-xl sm:text-2xl text-[var(--text-primary)] tracking-tight mb-1">
              {project.title}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-xl">
              {project.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 flex-shrink-0">
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noreferrer" className="pill-cta-primary">
                Live Demo <ArrowUpRight size={15} />
              </a>
            )}
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noreferrer" className="pill-cta-secondary">
                <Github size={15} /> GitHub
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Project Showcase Row Card with Inline Multi-Screenshot Switcher ───────────
function ProjectShowcaseRow({
  project,
  idx,
  onExpand,
}: {
  project: Project
  idx: number
  onExpand: (project: Project, imgIdx: number) => void
}) {
  const [activeImgIdx, setActiveImgIdx] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const category = resolveCategory(project)
  const bullets = getProjectBullets(project)
  const preview = getPreviewMeta(project)
  const PreviewIcon = preview.icon
  const mediaRight = idx % 2 === 1
  const allImages = getAllProjectImages(project)
  const currentImg = allImages[activeImgIdx] || allImages[0] || ''

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      className="studio-card p-5 sm:p-8 lg:p-10 group"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Media Column — Zero-Crop Browser / Device Frame + Thumbnail Strip */}
        <div className={`lg:col-span-6 space-y-3 ${mediaRight ? 'lg:order-2' : 'lg:order-1'}`}>
          <div className="rounded-2xl bg-[#F3EFEA] dark:bg-[#09090B] border border-[var(--border-strong)] overflow-hidden shadow-lg dark:shadow-2xl">
            {/* Browser chrome bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-card)]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 dark:bg-zinc-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 dark:bg-zinc-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              </div>
              <span className="font-mono text-[0.6875rem] text-[var(--text-muted)] truncate max-w-[200px]">
                {project.live_url
                  ? project.live_url.replace(/^https?:\/\//, '').replace(/\/$/, '')
                  : preview.url}
              </span>
              <span className="font-mono text-[0.625rem] text-amber-700 dark:text-amber-500/80 hidden sm:inline">
                0{idx + 1}
              </span>
            </div>

            {/* Screenshot Stage (aspect-[16/10] zero-crop!) or Clean Architectural Preview */}
            <div className="relative aspect-[16/10] overflow-hidden bg-[#EFEAE2] dark:bg-[#0B0B0E]">
              {currentImg ? (
                <>
                  <button
                    type="button"
                    onClick={() => onExpand(project, activeImgIdx)}
                    className="w-full h-full block text-left relative"
                    aria-label={`Expand ${project.title} screenshot`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentImg}
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.99 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="w-full h-full"
                      >
                        <AmbientScreenshotFrame
                          src={currentImg}
                          alt={`${project.title} preview ${activeImgIdx + 1}`}
                          className="w-full h-full"
                          imgClassName="transition-transform duration-500 group-hover:scale-[1.02] p-1.5 sm:p-2"
                        />
                      </motion.div>
                    </AnimatePresence>

                    {/* Expand icon cue */}
                    <span className="absolute top-3 right-3 z-20 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/90 group-hover:border-amber-400 group-hover:text-amber-300 transition-colors">
                      <Maximize2 size={14} />
                    </span>

                    {allImages.length > 1 && (
                      <span className="absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/20 font-mono text-[0.6875rem] text-white flex items-center gap-1.5">
                        <Images size={12} className="text-amber-400" />
                        <span>
                          {activeImgIdx + 1} / {allImages.length}
                        </span>
                      </span>
                    )}
                  </button>

                  {/* Quick inline arrows when multiple screenshots exist */}
                  {allImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setActiveImgIdx((i) => (i === 0 ? allImages.length - 1 : i - 1))
                        }}
                        aria-label="Previous screenshot"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-black/65 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white hover:text-amber-300 hover:border-amber-400/60 transition-colors sm:opacity-0 sm:group-hover:opacity-100"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setActiveImgIdx((i) => (i === allImages.length - 1 ? 0 : i + 1))
                        }}
                        aria-label="Next screenshot"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-black/65 backdrop-blur-sm border border-white/15 flex items-center justify-center text-white hover:text-amber-300 hover:border-amber-400/60 transition-colors sm:opacity-0 sm:group-hover:opacity-100"
                        style={{ touchAction: 'manipulation' }}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full p-6 sm:p-8 flex flex-col justify-between relative transition-transform duration-700 ease-out group-hover:scale-[1.02]">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle at 80% 20%, rgba(217, 119, 6, 0.16) 0%, transparent 60%)',
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-strong)] font-mono text-[0.6875rem] text-amber-700 dark:text-amber-400">
                      <PreviewIcon size={13} />
                      {preview.tag}
                    </span>
                    <span className="font-mono text-[0.6875rem] text-[var(--text-muted)]">
                      {category}
                    </span>
                  </div>

                  <div className="relative z-10 space-y-3 my-auto py-4">
                    <div className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                      {project.title}
                    </div>
                    {project.key_metric && (
                      <div className="font-mono text-xs text-amber-700 dark:text-amber-400/90">
                        {project.key_metric}
                      </div>
                    )}
                    <div className="grid grid-cols-3 gap-2.5 pt-2">
                      {project.tech_stack.slice(0, 3).map((tech) => (
                        <div
                          key={tech}
                          className="rounded-lg bg-[var(--bg-card)] border border-[var(--border-hairline)] px-3 py-2 font-mono text-[0.6875rem] text-[var(--text-secondary)] truncate"
                        >
                          {tech}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[var(--border-hairline)] font-mono text-[0.65rem] text-[var(--text-muted)]">
                    <span>PRODUCTION ARCHITECTURE</span>
                    <span className="text-amber-700 dark:text-amber-500/85">STATUS: READY</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Clickable Thumbnail Strip when multiple screenshots exist */}
          {allImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {allImages.map((img, i) => {
                const isActive = i === activeImgIdx
                return (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`relative w-20 sm:w-24 h-14 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                      isActive
                        ? 'border-amber-500 shadow-[0_0_18px_-6px_rgba(245,158,11,0.55)]'
                        : 'border-[var(--border-hairline)] opacity-60 hover:opacity-100'
                    }`}
                    style={{ touchAction: 'manipulation' }}
                    aria-label={`View screenshot ${i + 1} of ${project.title}`}
                  >
                    <AmbientScreenshotFrame src={img} alt="" className="w-full h-full" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Details Column */}
        <div className={`lg:col-span-6 flex flex-col ${mediaRight ? 'lg:order-1' : 'lg:order-2'}`}>
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-amber-700 dark:text-amber-500">
              {String(idx + 1).padStart(2, '0')} // {category}
            </span>
            {project.is_featured && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-600/35 font-mono text-[0.65rem] uppercase tracking-wider text-amber-800 dark:text-amber-400">
                Flagship
              </span>
            )}
          </div>

          <h3 className="font-sans font-bold text-2xl sm:text-3xl text-[var(--text-primary)] tracking-tight mb-3">
            {project.title}
          </h3>

          <p className="text-[var(--text-secondary)] text-base leading-relaxed mb-5 line-clamp-3">
            {project.description}
          </p>

          <ul className="space-y-2.5 mb-6">
            {bullets.slice(0, 4).map((b, bi) => (
              <li key={bi} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-500 flex-shrink-0" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 mb-7">
            {project.tech_stack
              .filter((t) => !/ai assisted/i.test(t))
              .map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-xs text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
          </div>

          <div className="flex flex-col xs:flex-row flex-wrap gap-3 mt-auto">
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noreferrer" className="pill-cta-primary w-full xs:w-auto">
                Live Demo
                <ArrowUpRight size={15} />
              </a>
            )}
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noreferrer" className="pill-cta-secondary w-full xs:w-auto">
                <Github size={15} />
                GitHub
              </a>
            )}
            {allImages.length > 1 && (
              <button
                type="button"
                onClick={() => onExpand(project, activeImgIdx)}
                className="pill-cta-secondary w-full xs:w-auto"
              >
                <Images size={15} className="text-amber-600 dark:text-amber-400" />
                {allImages.length} Screens
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export default function Projects({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<FilterTab>('All')
  const [lightbox, setLightbox] = useState<{ project: Project; idx: number } | null>(null)

  const ordered = useMemo(() => {
    const cleaned = projects.map((p) => ({
      ...p,
      title: cleanText(p.title),
      description: cleanText(p.description),
    }))
    cleaned.sort((a, b) => getProjectPriority(a) - getProjectPriority(b))
    if (filter === 'All') return cleaned
    return cleaned.filter((p) => resolveCategory(p) === filter)
  }, [projects, filter])

  return (
    <>
      <AnimatePresence>
        {lightbox && (
          <ProjectLightbox
            project={lightbox.project}
            initialIndex={lightbox.idx}
            onClose={() => setLightbox(null)}
          />
        )}
      </AnimatePresence>

      <section id="projects" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 sm:mb-16">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700 dark:text-amber-500/85 block mb-3">
                Selected Work
              </span>
              <h2 className="display-heading" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}>
                Crafted <span className="editorial-accent font-normal">Projects</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
              {FILTER_TABS.map((tab) => {
                const active = filter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab)}
                    className={`min-h-[44px] px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      active
                        ? 'bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#09090B] shadow-sm'
                        : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:border-amber-500/40 hover:text-[var(--text-primary)]'
                    }`}
                    style={{ touchAction: 'manipulation' }}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-14 sm:space-y-20">
            {ordered.map((project, idx) => (
              <ProjectShowcaseRow
                key={project.id}
                project={project}
                idx={idx}
                onExpand={(proj, imgIdx) => setLightbox({ project: proj, idx: imgIdx })}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
