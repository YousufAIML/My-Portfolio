import { GraduationCap } from 'lucide-react'
import type { Education } from '../lib/supabase'

export default function EducationSection({ education }: { education: Education[] }) {
  if (!education || education.length === 0) return null

  return (
    <section id="education" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-10">
      <div className="max-w-5xl mx-auto">
        <div className="mb-12 sm:mb-14">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700 dark:text-amber-500/85 block mb-3">
            Academic Background
          </span>
          <h2 className="display-heading" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}>
            Academic <span className="editorial-accent font-normal">Education</span>
          </h2>
        </div>

        <div className="flex items-center gap-2 mb-6">
          <GraduationCap size={16} className="text-amber-600 dark:text-amber-500" />
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            Timeline
          </span>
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

          {education.map((edu) => (
            <div key={edu.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[25px] sm:-left-[33px] top-1.5 w-4 h-4 rounded-full bg-[var(--bg-canvas)] border-2 border-amber-600 dark:border-amber-500 flex items-center justify-center shadow-[0_0_16px_rgba(217,119,6,0.4)]"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
              </span>

              <div className="studio-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs text-amber-700 dark:text-amber-400 block mb-1.5">
                    {edu.period}
                  </span>
                  <h3 className="font-sans font-bold text-lg sm:text-xl text-[var(--text-primary)] tracking-tight mb-1">
                    {edu.degree}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">{edu.institution}</p>
                </div>

                <span className="inline-flex items-center self-start sm:self-center px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-600/30 font-mono text-xs font-medium text-amber-800 dark:text-amber-300 flex-shrink-0">
                  {edu.score}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
