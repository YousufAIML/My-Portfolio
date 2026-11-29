import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  ArrowUpRight,
  Copy,
  Github,
  Linkedin,
  Download,
  Lamp,
  Compass,
  FolderGit2,
  Settings,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { Profile, Project } from '../lib/supabase'
import { useTheme } from '../lib/theme'
import { emitToast } from './StudioFeedback'

interface CommandItem {
  id: string
  group: 'Navigation' | 'Projects' | 'Actions'
  label: string
  hint?: string
  icon: LucideIcon
  action: () => void
}

export default function CommandPalette({
  profile,
  projects,
  hasExperience = false,
  hasGallery = false,
}: {
  profile: Profile
  projects: Project[]
  hasExperience?: boolean
  hasGallery?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const { theme, toggle } = useTheme()

  // Global Cmd+K / Ctrl+K shortcut + custom open event
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    const onCustomOpen = () => setOpen(true)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('open-command-palette', onCustomOpen)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('open-command-palette', onCustomOpen)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 30)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const scrollTo = (selector: string) => {
    setOpen(false)
    setTimeout(() => {
      document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
    }, 60)
  }

  const items: CommandItem[] = useMemo(() => {
    const email = profile.email || 'hello@mdyousuf.me'
    const nav: CommandItem[] = [
      { id: 'nav-home', group: 'Navigation', label: 'Go to Home', hint: 'Hero', icon: Compass, action: () => scrollTo('#home') },
      { id: 'nav-projects', group: 'Navigation', label: 'Go to Crafted Projects', hint: 'Work', icon: Compass, action: () => scrollTo('#projects') },
      { id: 'nav-stack', group: 'Navigation', label: 'Go to My Tech Stack', hint: 'Skills', icon: Compass, action: () => scrollTo('#about') },
      ...(hasExperience
        ? [{ id: 'nav-exp', group: 'Navigation' as const, label: 'Go to Experience', hint: 'Career', icon: Compass, action: () => scrollTo('#experience') }]
        : []),
      { id: 'nav-edu', group: 'Navigation', label: 'Go to Education', hint: 'Timeline', icon: Compass, action: () => scrollTo('#education') },
      { id: 'nav-certs', group: 'Navigation', label: 'Go to Certifications', hint: 'Credentials', icon: Compass, action: () => scrollTo('#certifications') },
      ...(hasGallery
        ? [{ id: 'nav-gal', group: 'Navigation' as const, label: 'Go to Field Logs & Gallery', hint: 'Events', icon: Compass, action: () => scrollTo('#gallery') }]
        : []),
      { id: 'nav-contact', group: 'Navigation', label: 'Go to Contact & Footer', hint: 'Connect', icon: Compass, action: () => scrollTo('#contact') },
    ]

    const projItems: CommandItem[] = projects.slice(0, 6).map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      hint: p.live_url ? 'Open Live ↗' : 'Jump to Projects',
      icon: FolderGit2,
      action: () => {
        setOpen(false)
        if (p.live_url) window.open(p.live_url, '_blank', 'noreferrer')
        else scrollTo('#projects')
      },
    }))

    const actions: CommandItem[] = [
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Turn On Studio Lamp (Light Mode)' : 'Turn Off Studio Lamp (Dark Mode)',
        hint: 'Theme',
        icon: Lamp,
        action: () => {
          toggle()
          emitToast(theme === 'dark' ? 'Daylight studio mode illuminated' : 'Obsidian dark mode active')
          setOpen(false)
        },
      },
      {
        id: 'act-email',
        group: 'Actions',
        label: `Copy Email (${email})`,
        hint: 'Clipboard',
        icon: Copy,
        action: async () => {
          try {
            await navigator.clipboard.writeText(email)
            emitToast(`Copied ${email}`)
          } catch {
            // ignored
          }
          setOpen(false)
        },
      },
      {
        id: 'act-github',
        group: 'Actions',
        label: 'Open GitHub Profile',
        hint: 'External ↗',
        icon: Github,
        action: () => {
          window.open(profile.github || 'https://github.com/MohammedYousufCode', '_blank', 'noreferrer')
          setOpen(false)
        },
      },
      {
        id: 'act-linkedin',
        group: 'Actions',
        label: 'Open LinkedIn Profile',
        hint: 'External ↗',
        icon: Linkedin,
        action: () => {
          window.open(profile.linkedin || 'https://www.linkedin.com/in/mohammed-yousuf-aiml', '_blank', 'noreferrer')
          setOpen(false)
        },
      },
      ...(profile.resume_url
        ? [
            {
              id: 'act-resume',
              group: 'Actions' as const,
              label: 'Open Resume PDF',
              hint: 'PDF ↗',
              icon: Download,
              action: () => {
                window.open(profile.resume_url, '_blank', 'noreferrer')
                setOpen(false)
              },
            },
          ]
        : []),
      {
        id: 'act-admin',
        group: 'Actions',
        label: 'Open Admin CRM Portal',
        hint: '/admin',
        icon: Settings,
        action: () => {
          window.location.href = '/admin'
        },
      },
    ]

    return [...actions, ...projItems, ...nav]
  }, [profile, projects, hasExperience, hasGallery, theme, toggle])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.hint || '').toLowerCase().includes(q)
    )
  }, [items, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0))
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault()
      filtered[activeIndex].action()
    }
  }

  const groups: CommandItem['group'][] = ['Actions', 'Projects', 'Navigation']

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[210] flex items-start justify-center pt-[12vh] px-4 bg-black/75 backdrop-blur-md"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-xl rounded-2xl bg-[var(--bg-card)] border border-[var(--border-strong)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Bar */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-hairline)]">
              <Search size={17} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Type a command, project, or section..."
                className="flex-1 bg-transparent text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command palette"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[54vh] overflow-y-auto p-2 space-y-3">
              {filtered.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-[var(--text-muted)]">
                  No matching commands for &ldquo;{query}&rdquo;
                </div>
              ) : (
                groups.map((grp) => {
                  const grpItems = filtered.filter((i) => i.group === grp)
                  if (grpItems.length === 0) return null
                  return (
                    <div key={grp}>
                      <div className="px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                        {grp}
                      </div>
                      <div className="space-y-0.5">
                        {grpItems.map((item) => {
                          const globalIdx = filtered.indexOf(item)
                          const isActive = globalIdx === activeIndex
                          const Icon = item.icon
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(globalIdx)}
                              onClick={item.action}
                              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors min-h-[44px] ${
                                isActive
                                  ? 'bg-amber-500/15 text-[var(--text-primary)]'
                                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                              }`}
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <Icon
                                  size={15}
                                  className={
                                    isActive
                                      ? 'text-amber-600 dark:text-amber-400 flex-shrink-0'
                                      : 'text-[var(--text-muted)] flex-shrink-0'
                                  }
                                />
                                <span className="text-sm font-medium truncate">{item.label}</span>
                              </span>
                              {item.hint && (
                                <span className="font-mono text-[0.65rem] text-[var(--text-muted)] flex items-center gap-1 flex-shrink-0">
                                  {item.hint}
                                  {item.hint.includes('↗') ? null : <ArrowUpRight size={11} className="opacity-50" />}
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Footer Shortcuts */}
            <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)]/60 flex items-center justify-between font-mono text-[0.625rem] text-[var(--text-muted)]">
              <span>↑↓ Navigate • ↵ Select</span>
              <span>ESC Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
