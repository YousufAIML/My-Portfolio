import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, Github, Linkedin, Mail, MapPin, Settings } from 'lucide-react'
import type { Profile } from '../lib/supabase'
import { emitToast } from './StudioFeedback'

const MARQUEE_TEXT =
  'MOHAMMED YOUSUF • FULL-STACK ENGINEER • AI SYSTEMS • SOFTWARE DEVELOPER • '

const FOOTER_BIO =
  'AI & Full-Stack Software Engineer building production web applications, LLM integrations, and scalable data systems.'

export default function Contact({
  profile,
  hasExperience = false,
  hasGallery = false,
}: {
  profile: Profile
  hasExperience?: boolean
  hasGallery?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const displayEmail = profile.email || 'hello@mdyousuf.me'

  const quickLinks = [
    { href: '#home', label: 'Home' },
    { href: '#projects', label: 'Projects' },
    { href: '#about', label: 'Tech Stack' },
    ...(hasExperience ? [{ href: '#experience', label: 'Experience' }] : []),
    { href: '#education', label: 'Education' },
    { href: '#certifications', label: 'Certifications' },
    ...(hasGallery ? [{ href: '#gallery', label: 'Gallery' }] : []),
  ]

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
    <footer id="contact" className="relative z-10 pt-14 pb-12 overflow-hidden">
      {/* ── Giant Kinetic Outlined Marquee ── */}
      <div
        className="w-full overflow-hidden py-7 sm:py-10 border-y border-amber-600/15 dark:border-amber-500/15 bg-[var(--bg-card)]/60 mb-16 sm:mb-20 select-none"
        aria-hidden="true"
      >
        <div className="flex w-max animate-marquee-slow">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="marquee-outline font-sans font-extrabold uppercase tracking-tight whitespace-nowrap pr-6"
              style={{ fontSize: 'clamp(2.75rem, 8vw, 6.5rem)', lineHeight: 1 }}
            >
              {MARQUEE_TEXT}
            </span>
          ))}
        </div>
      </div>

      {/* ── 3-Column Studio Contact Footer ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-[var(--border-hairline)]">
          {/* Col 1: Positioning Bio */}
          <div className="md:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[var(--bg-card)] border border-amber-600/35 dark:border-amber-500/35 flex items-center justify-center">
                <span className="font-sans font-bold text-xs text-amber-700 dark:text-amber-400">MY</span>
              </div>
              <span className="font-sans font-bold text-lg text-[var(--text-primary)] tracking-tight">
                {profile.name || 'Mohammed Yousuf'}
              </span>
            </div>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-md">
              {FOOTER_BIO}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href={`mailto:${displayEmail}`} className="pill-cta-primary">
                <Mail size={15} />
                Get in Touch
                <ArrowUpRight size={15} />
              </a>

              {profile.resume_url && (
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="pill-cta-secondary"
                >
                  <Download size={15} />
                  Resume
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Quick Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-700 dark:text-amber-500/85 mb-4">
              Navigation
            </h3>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-1">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center min-h-[44px] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Direct Social & Contact Links */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-amber-700 dark:text-amber-500/85 mb-4">
              Connect
            </h3>

            <button
              type="button"
              onClick={copyEmail}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] hover:border-amber-500/45 flex items-center justify-between gap-3 text-left transition-colors"
              style={{ touchAction: 'manipulation' }}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Mail size={15} className="text-amber-600 dark:text-amber-500 flex-shrink-0" />
                <span className="font-mono text-xs sm:text-sm text-[var(--text-primary)] truncate">
                  {copied ? 'Copied to clipboard!' : displayEmail}
                </span>
              </span>
              {copied ? (
                <Check size={15} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
              ) : (
                <Copy size={14} className="text-[var(--text-muted)] flex-shrink-0" />
              )}
            </button>

            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <a
                href={profile.github || 'https://github.com/MohammedYousufCode'}
                target="_blank"
                rel="noreferrer"
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] hover:border-amber-500/45 flex items-center justify-between gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Github size={15} className="text-amber-600 dark:text-amber-500" />
                  GitHub
                </span>
                <ArrowUpRight size={14} />
              </a>

              <a
                href={profile.linkedin || 'https://www.linkedin.com/in/mohammed-yousuf-aiml'}
                target="_blank"
                rel="noreferrer"
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] hover:border-amber-500/45 flex items-center justify-between gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Linkedin size={15} className="text-amber-600 dark:text-amber-500" />
                  LinkedIn
                </span>
                <ArrowUpRight size={14} />
              </a>
            </div>

            {profile.location && (
              <div className="flex items-center gap-2 pt-2 text-xs text-[var(--text-muted)]">
                <MapPin size={13} className="text-amber-600 dark:text-amber-500/80 flex-shrink-0" />
                <span>{profile.location}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Copyright + Discreet Admin Settings Portal Button */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-xs text-[var(--text-muted)] text-center sm:text-left">
            &copy; {new Date().getFullYear()} {profile.name || 'Mohammed Yousuf'}. All rights reserved.
          </p>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)]">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Open to SDE-1 &amp; AI Engineering
            </span>

            {/* Discreet Admin CMS Settings Icon Button */}
            <a
              href="/admin"
              title="Admin Portal"
              aria-label="Open Admin Portal"
              className="w-11 h-11 rounded-full bg-[var(--bg-card)] border border-[var(--border-hairline)] hover:border-amber-500/45 flex items-center justify-center text-[var(--text-muted)] hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
              style={{ touchAction: 'manipulation' }}
            >
              <Settings size={16} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
