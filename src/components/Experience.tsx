import { Briefcase, MapPin } from 'lucide-react'
import type { Experience } from '../lib/supabase'

export default function ExperienceSection({ experiences }: { experiences: Experience[] }) {
  if (!experiences || experiences.length === 0) return null

  return (
    <section id="experience" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-14 sm:mb-16">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700 dark:text-amber-500/85 block mb-3">
            Career Timeline
          </span>
          <h2 className="display-heading" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}>
            Engineering <span className="editorial-accent font-normal">Experience</span>
          </h2>
        </div>

        <div className="relative pl-7 sm:pl-9 space-y-6">
          <div
            aria-hidden="true"
            className="absolute left-2.5 top-2 bottom-2 w-px"
            style={{
              background:
                'linear-gradient(180deg, #D97706 0%, rgba(217,119,6,0.35) 65%, transparent 100%)',
            }}
          />

          {experiences.map((exp) => (
            <div key={exp.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[25px] sm:-left-[33px] top-1.5 w-4 h-4 rounded-full bg-[var(--bg-canvas)] border-2 border-amber-600 dark:border-amber-500 flex items-center justify-center shadow-[0_0_16px_rgba(217,119,6,0.4)]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
              </span>

              <div className="studio-card p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    <Briefcase size={14} />
                    {exp.company}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">{exp.period}</span>
                </div>

                <h3 className="font-sans font-bold text-xl text-[var(--text-primary)] tracking-tight mb-2">
                  {exp.role}
                </h3>

                {exp.location && (
                  <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)] mb-3">
                    <MapPin size={12} className="text-amber-600 dark:text-amber-500/80" />
                    {exp.location}
                  </p>
                )}

                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-4">
                  {exp.description}
                </p>

                {exp.tech_stack && exp.tech_stack.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {exp.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-xs text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
