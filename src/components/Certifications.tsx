import { Award, ExternalLink } from 'lucide-react'
import type { Certification } from '../lib/supabase'

function getIssuerBadgeStyle(issuer: string) {
  const i = issuer.toLowerCase()
  if (i.includes('freecodecamp')) {
    return 'bg-emerald-500/15 border-emerald-600/30 text-emerald-800 dark:text-emerald-300'
  }
  if (i.includes('kaggle')) {
    return 'bg-amber-500/15 border-amber-600/35 text-amber-800 dark:text-amber-300'
  }
  if (i.includes('google')) {
    return 'bg-yellow-500/15 border-yellow-600/30 text-yellow-800 dark:text-yellow-300'
  }
  if (i.includes('datacamp')) {
    return 'bg-emerald-500/15 border-emerald-600/30 text-emerald-800 dark:text-emerald-300'
  }
  return 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-secondary)]'
}

export default function Certifications({ certs }: { certs: Certification[] }) {
  if (!certs.length) return null

  return (
    <section id="certifications" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 sm:mb-14">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-amber-700 dark:text-amber-500/85 block mb-3">
              Verified Credentials
            </span>
            <h2 className="display-heading" style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}>
              Licenses &amp; <span className="editorial-accent font-normal">Certifications</span>
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {certs.length} Verified Credentials
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {certs.map((cert) => (
            <article key={cert.id} className="studio-card p-6 flex flex-col justify-between gap-5 group">
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full border font-mono text-[0.7rem] font-medium ${getIssuerBadgeStyle(
                      cert.issuer
                    )}`}
                  >
                    {cert.issuer}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">{cert.date}</span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Award size={16} className="text-amber-600 dark:text-amber-400" />
                  </div>
                  <h3 className="font-sans font-semibold text-base sm:text-lg text-[var(--text-primary)] leading-snug group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                    {cert.title}
                  </h3>
                </div>
              </div>

              {cert.credential_url ? (
                <a
                  href={cert.credential_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:border-amber-500/45 text-xs font-mono text-amber-700 dark:text-amber-300 transition-colors w-full sm:w-fit"
                  style={{ touchAction: 'manipulation' }}
                >
                  View Credential
                  <ExternalLink size={13} />
                </a>
              ) : (
                <div className="font-mono text-[0.6875rem] text-[var(--text-muted)] pt-1">
                  Issued by {cert.issuer}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
