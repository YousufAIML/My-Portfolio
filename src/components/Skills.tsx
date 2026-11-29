import { motion } from 'framer-motion'
import {
  SiPython,
  SiTypescript,
  SiJavascript,
  SiReact,
  SiNextdotjs,
  SiTailwindcss,
  SiGreensock,
  SiPostgresql,
  SiPandas,
  SiScikitlearn,
  SiSupabase,
  SiGit,
  SiGithub,
  SiMysql,
  SiNumpy,
  SiJupyter,
  SiVercel,
} from 'react-icons/si'
import { BarChart3, Database, Globe, Boxes } from 'lucide-react'
import type { IconType } from 'react-icons'
import type { Skill } from '../lib/supabase'

const CORE_STACK_ORDER = [
  'Python',
  'TypeScript',
  'JavaScript',
  'React',
  'Next.js',
  'Tailwind CSS',
  'GSAP',
  'SQL',
  'PostgreSQL',
  'Pandas',
  'NumPy',
  'Scikit-Learn',
  'Power BI',
  'Supabase',
  'REST APIs',
  'Git',
  'GitHub',
  'Jupyter',
]

function OpenAIBrandIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  )
}

function PowerBIIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
      <rect x="4" y="13" width="3.5" height="7" rx="1" />
      <rect x="10.25" y="9" width="3.5" height="11" rx="1" />
      <rect x="16.5" y="4" width="3.5" height="16" rx="1" />
    </svg>
  )
}

interface BrandMeta {
  Icon: IconType | React.ComponentType<{ className?: string; size?: number; style?: React.CSSProperties }>
  color: string
  glow: string
}

function getBrandMeta(name: string): BrandMeta {
  const n = name.toLowerCase()
  if (n.includes('python'))       return { Icon: SiPython,        color: '#D97706', glow: 'rgba(217, 119, 6, 0.24)' }
  if (n.includes('typescript'))   return { Icon: SiTypescript,    color: '#D97706', glow: 'rgba(217, 119, 6, 0.22)' }
  if (n.includes('javascript'))   return { Icon: SiJavascript,    color: '#CA8A04', glow: 'rgba(202, 138, 4, 0.22)' }
  if (n.includes('react'))        return { Icon: SiReact,         color: '#D97706', glow: 'rgba(217, 119, 6, 0.24)' }
  if (n.includes('next'))         return { Icon: SiNextdotjs,     color: 'var(--icon-mono)', glow: 'rgba(217, 119, 6, 0.18)' }
  if (n.includes('tailwind'))     return { Icon: SiTailwindcss,   color: '#B45309', glow: 'rgba(180, 83, 9, 0.22)' }
  if (n.includes('gsap'))         return { Icon: SiGreensock,     color: '#65A30D', glow: 'rgba(101, 163, 13, 0.22)' }
  if (n.includes('postgres'))     return { Icon: SiPostgresql,    color: '#D97706', glow: 'rgba(217, 119, 6, 0.22)' }
  if (n.includes('mysql'))        return { Icon: SiMysql,         color: '#D97706', glow: 'rgba(217, 119, 6, 0.22)' }
  if (n === 'sql')                return { Icon: Database,        color: '#B45309', glow: 'rgba(180, 83, 9, 0.22)' }
  if (n.includes('pandas'))       return { Icon: SiPandas,        color: 'var(--icon-mono)', glow: 'rgba(217, 119, 6, 0.18)' }
  if (n.includes('numpy'))        return { Icon: SiNumpy,         color: '#D97706', glow: 'rgba(217, 119, 6, 0.22)' }
  if (n.includes('scikit'))       return { Icon: SiScikitlearn,   color: '#EA580C', glow: 'rgba(234, 88, 12, 0.24)' }
  if (n.includes('power bi'))     return { Icon: PowerBIIcon,     color: '#CA8A04', glow: 'rgba(202, 138, 4, 0.24)' }
  if (n.includes('supabase'))     return { Icon: SiSupabase,      color: '#10B981', glow: 'rgba(16, 185, 129, 0.22)' }
  if (n.includes('github'))       return { Icon: SiGithub,        color: 'var(--icon-mono)', glow: 'rgba(217, 119, 6, 0.18)' }
  if (n === 'git' || n.includes('git &')) return { Icon: SiGit,   color: '#EA580C', glow: 'rgba(234, 88, 12, 0.22)' }
  if (n.includes('jupyter'))      return { Icon: SiJupyter,       color: '#EA580C', glow: 'rgba(234, 88, 12, 0.22)' }
  if (n.includes('llm') || n.includes('openai')) return { Icon: OpenAIBrandIcon, color: 'var(--icon-mono)', glow: 'rgba(217, 119, 6, 0.18)' }
  if (n.includes('vercel'))       return { Icon: SiVercel,        color: 'var(--icon-mono)', glow: 'rgba(217, 119, 6, 0.18)' }
  if (n.includes('rest') || n.includes('api')) return { Icon: Globe, color: '#D97706', glow: 'rgba(217, 119, 6, 0.22)' }
  if (n.includes('matplotlib') || n.includes('seaborn') || n.includes('excel')) {
    return { Icon: BarChart3, color: '#B45309', glow: 'rgba(180, 83, 9, 0.2)' }
  }
  return { Icon: Boxes, color: '#D97706', glow: 'rgba(217, 119, 6, 0.18)' }
}

export default function Skills({ skills }: { skills: Skill[] }) {
  const seen = new Set<string>()
  const displaySkills: string[] = []

  const addSkill = (rawName: string) => {
    const clean = rawName.replace(/\(ai assisted\)/gi, '').trim()
    if (!clean) return
    if (clean.toLowerCase() === 'git & github') {
      addSkill('Git')
      addSkill('GitHub')
      return
    }
    const key = clean.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      displaySkills.push(clean)
    }
  }

  CORE_STACK_ORDER.forEach(addSkill)
  skills.forEach((s) => addSkill(s.name))

  return (
    <section id="about" className="relative z-10 py-20 sm:py-28 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        {/* Centered Header over Dark Amber Geometric Glow */}
        <div className="relative text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <div
            aria-hidden="true"
            className="absolute -top-10 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(217, 119, 6, 0.18) 0%, transparent 72%)',
              filter: 'blur(36px)',
            }}
          />

          <span className="relative font-mono text-xs uppercase tracking-[0.2em] text-amber-700 dark:text-amber-500/85 block mb-3">
            Capabilities &amp; Craft
          </span>

          <h2
            className="relative display-heading mb-5"
            style={{ fontSize: 'clamp(2rem, 4.5vw, 3.5rem)' }}
          >
            My Tech <span className="editorial-accent font-normal">Stack</span>
          </h2>

          <p className="relative text-[var(--text-secondary)] text-base sm:text-lg leading-relaxed">
            Production languages, frameworks, and data infrastructure I use to ship full-stack
            applications and AI systems.
          </p>
        </div>

        {/* Staggered Spring Brand Icon Tile Grid */}
        <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {displaySkills.map((skillName, idx) => {
            const { Icon, color, glow } = getBrandMeta(skillName)
            return (
              <motion.div
                key={skillName}
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 22,
                  delay: Math.min(idx * 0.035, 0.45),
                }}
                whileHover={{
                  y: -4,
                  scale: 1.03,
                  boxShadow: `0 16px 34px -14px rgba(0,0,0,0.22), 0 0 24px -6px ${glow}`,
                }}
                className="studio-card px-4 py-4 flex items-center gap-3 group cursor-default min-h-[62px]"
              >
                <div className="w-9 h-9 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)] group-hover:border-amber-500/45 flex items-center justify-center flex-shrink-0 transition-colors">
                  <Icon
                    className="w-4 h-4 transition-transform duration-200 group-hover:scale-110"
                    style={{ color }}
                  />
                </div>
                <span className="font-sans font-medium text-sm text-[var(--text-primary)] truncate transition-colors">
                  {skillName}
                </span>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
