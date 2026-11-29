import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { seedProfile, seedProjects, seedSkills, seedCertifications, seedEducation, seedHackathons } from '../lib/seed'
import type { Profile, Project, Skill, Certification, Education, Hackathon, Experience, Milestone } from '../lib/supabase'
import { Lock, LogOut, Save, Plus, Trash2, Upload, Eye, ChevronDown, ChevronUp, Lamp } from 'lucide-react'
import { useTheme } from '../lib/theme'

const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'
const hasSupabase = !!(
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  import.meta.env.VITE_SUPABASE_URL !== 'your_supabase_project_url'
)

const SKILL_CATEGORIES = ['Languages', 'Libraries', 'Databases', 'Visualization', 'Tools', 'Web']
const SKILL_PILLARS = [
  { value: '01_ai_ml_data',        label: '01 // AI, ML & Data' },
  { value: '02_fullstack_frontend', label: '02 // Full-Stack & Frontend' },
  { value: '03_cloud_backend',     label: '03 // Cloud, Backend & DevOps' },
]
const MILESTONE_CATEGORIES = [
  'Hackathons & Sprints',
  'Tech Hubs & Visits',
  'Competitions & Wins',
  'Launches & Milestones',
]
const ADMIN_TABS = ['Profile', 'Projects', 'Skills', 'Experience', 'Certifications', 'Education', 'Hackathons', 'Milestones & Events']

// ─── Login ─────────────────────────────────────────────────────────────────
function Login({ onLogin }: { onLogin: () => void }) {
  const [pass, setPass] = useState('')
  const [err, setErr] = useState(false)

  const attempt = () => {
    if (pass === ADMIN_PASS) { sessionStorage.setItem('admin', '1'); onLogin() }
    else { setErr(true); setTimeout(() => setErr(false), 1500) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--bg-canvas)]">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center bg-amber-500/15 border border-amber-600/35">
            <Lock size={22} className="text-amber-600 dark:text-amber-400" />
          </div>
          <h1 className="font-sans font-bold text-2xl text-[var(--text-primary)] tracking-tight">Admin CRM</h1>
          <p className="font-mono text-xs text-[var(--text-muted)] tracking-widest mt-1.5 uppercase">
            mdyousuf.me // Supabase Portal
          </p>
        </div>

        <div className="studio-card p-6 space-y-4">
          <input
            type="password"
            placeholder="Enter password"
            value={pass}
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && attempt()}
            className={`admin-input ${err ? 'border-red-500' : ''}`}
          />
          {err && <p className="font-mono text-xs text-red-400 tracking-wider">INCORRECT PASSWORD</p>}
          <button onClick={attempt} className="pill-cta-primary w-full">ENTER</button>
        </div>
      </div>
    </div>
  )
}

// ─── Section wrapper ────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="studio-card overflow-hidden mb-6">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-4 border-b border-white/[0.08]"
      >
        <span className="font-mono text-xs tracking-widest uppercase text-[#A1A1AA]">{title}</span>
        {open ? <ChevronUp size={16} className="text-[#71717A]" /> : <ChevronDown size={16} className="text-[#71717A]" />}
      </button>
      {open && <div className="p-4 md:p-6">{children}</div>}
    </div>
  )
}

// ─── Field ──────────────────────────────────────────────────────────────────
function Field({ label, value, onChange, type = 'text', rows, placeholder }: {
  label: string; value: string | number; onChange: (v: string) => void
  type?: string; rows?: number; placeholder?: string
}) {
  return (
    <div>
      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-1.5">{label}</label>
      {rows ? (
        <textarea
          value={String(value)}
          onChange={e => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder}
          className="admin-input"
          style={{ resize: 'vertical' }}
        />
      ) : (
        <input
          type={type}
          value={String(value)}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="admin-input"
        />
      )}
    </div>
  )
}

// ─── Main Admin ─────────────────────────────────────────────────────────────
export default function Admin() {
  const { theme, toggle } = useTheme()
  const [authed, setAuthed] = useState(sessionStorage.getItem('admin') === '1')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('Profile')

  const [profile, setProfile] = useState<Profile>(seedProfile)
  const [projects, setProjects] = useState<Project[]>(seedProjects)
  const [deletedProjectIds, setDeletedProjectIds] = useState<string[]>([])
  const [skills, setSkills] = useState<Skill[]>(seedSkills)
  const [deletedSkillIds, setDeletedSkillIds] = useState<string[]>([])
  const [certs, setCerts] = useState<Certification[]>(seedCertifications)
  const [deletedCertIds, setDeletedCertIds] = useState<string[]>([])
  const [education, setEducation] = useState<Education[]>(seedEducation)
  const [deletedEduIds, setDeletedEduIds] = useState<string[]>([])
  const [hackathons, setHackathons] = useState<Hackathon[]>(seedHackathons)
  const [deletedHackIds, setDeletedHackIds] = useState<string[]>([])
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [deletedExpIds, setDeletedExpIds] = useState<string[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [deletedMilestoneIds, setDeletedMilestoneIds] = useState<string[]>([])
  const [uploading, setUploading] = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [galleryUrlDraft, setGalleryUrlDraft] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!authed || !hasSupabase) return
    const load = async () => {
      const [p, pr, sk, ce, ed, ha, ex, mi] = await Promise.all([
        supabase.from('profile').select('*').single(),
        supabase.from('projects').select('*').order('order_index'),
        supabase.from('skills').select('*').order('order_index'),
        supabase.from('certifications').select('*').order('order_index'),
        supabase.from('education').select('*').order('order_index'),
        supabase.from('hackathons').select('*').order('order_index'),
        supabase.from('experiences').select('*').order('order_index'),
        supabase.from('milestones').select('*').order('event_date', { ascending: false }),
      ])
      if (p.data) setProfile(p.data)
      if (pr.data?.length) setProjects(pr.data)
      if (sk.data?.length) setSkills(sk.data)
      if (ce.data?.length) setCerts(ce.data)
      if (ed.data?.length) setEducation(ed.data)
      if (ha.data?.length) setHackathons(ha.data)
      if (!ex.error && ex.data?.length) setExperiences(ex.data)
      if (!mi.error && mi.data?.length) setMilestones(mi.data)
    }
    load()
  }, [authed])

  const saveAll = async () => {
    if (!hasSupabase) { alert('Add Supabase keys to .env to save data'); return }
    setSaving(true)
    setStatusError(null)
    try {
      const delResults = await Promise.all([
        ...deletedProjectIds.map(id => supabase.from('projects').delete().eq('id', id)),
        ...deletedSkillIds.map(id => supabase.from('skills').delete().eq('id', id)),
        ...deletedCertIds.map(id => supabase.from('certifications').delete().eq('id', id)),
        ...deletedEduIds.map(id => supabase.from('education').delete().eq('id', id)),
        ...deletedHackIds.map(id => supabase.from('hackathons').delete().eq('id', id)),
        ...deletedExpIds.map(id => supabase.from('experiences').delete().eq('id', id)),
        ...deletedMilestoneIds.map(id => supabase.from('milestones').delete().eq('id', id)),
      ])
      const upsertResults = await Promise.all([
        supabase.from('profile').upsert(profile),
        ...projects.map(p => supabase.from('projects').upsert(p)),
        ...skills.map(s => supabase.from('skills').upsert(s)),
        ...certs.map(c => supabase.from('certifications').upsert(c)),
        ...education.map(e => supabase.from('education').upsert(e)),
        ...hackathons.map(h => supabase.from('hackathons').upsert(h)),
        ...experiences.map(ex => supabase.from('experiences').upsert(ex)),
        ...milestones.map(m => supabase.from('milestones').upsert(m)),
      ])

      const firstErr = [...delResults, ...upsertResults].find(r => r.error)?.error
      if (firstErr) {
        setStatusError(`Save failed: ${firstErr.message}`)
        setSaving(false)
        return
      }

      setDeletedProjectIds([]); setDeletedSkillIds([]); setDeletedCertIds([])
      setDeletedEduIds([]); setDeletedHackIds([]); setDeletedExpIds([]); setDeletedMilestoneIds([])
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e) {
      setStatusError(e instanceof Error ? e.message : 'Save failed. Check console.')
      console.error(e)
    }
    setSaving(false)
  }

  // Upload helper: tries primary bucket first, automatically falls back to existing 'assets' bucket
  const uploadWithFallback = async (file: File, primaryBucket: string, path: string): Promise<string | null> => {
    setStatusError(null)
    const primary = await supabase.storage.from(primaryBucket).upload(path, file, { upsert: true })
    if (!primary.error) {
      return supabase.storage.from(primaryBucket).getPublicUrl(path).data.publicUrl
    }
    if (primaryBucket !== 'assets') {
      const fallbackPath = `milestones/${path}`
      const fallback = await supabase.storage.from('assets').upload(fallbackPath, file, { upsert: true })
      if (!fallback.error) {
        return supabase.storage.from('assets').getPublicUrl(fallbackPath).data.publicUrl
      }
      setStatusError(`Upload failed: ${fallback.error.message} (Primary bucket '${primaryBucket}': ${primary.error.message})`)
      return null
    }
    setStatusError(`Upload failed: ${primary.error.message}`)
    return null
  }

  const uploadFile = async (file: File, bucket: string, field: 'photo_url' | 'resume_url') => {
    if (!hasSupabase) { setStatusError('Supabase keys missing in .env — upload disabled'); return }
    setUploading(field)
    const ext = file.name.split('.').pop()
    const path = `${field}-${Date.now()}.${ext}`
    const url = await uploadWithFallback(file, bucket, path)
    if (url) setProfile(p => ({ ...p, [field]: url }))
    setUploading(null)
  }

  const uploadMilestoneImage = async (file: File, milestoneId: string, isCover: boolean) => {
    if (!hasSupabase) { setStatusError('Supabase keys missing in .env — upload disabled'); return }
    setUploading(`mile-${milestoneId}`)
    const path = `milestone-${milestoneId}-${Date.now()}.${file.name.split('.').pop() || 'jpg'}`
    const url = await uploadWithFallback(file, 'milestone-media', path)
    if (url) {
      setMilestones(ms => ms.map(m => {
        if (m.id !== milestoneId) return m
        if (isCover) return { ...m, cover_image_url: url }
        return { ...m, gallery_images: [...(m.gallery_images || []), url] }
      }))
    }
    setUploading(null)
  }

  const uploadMilestoneGalleryBatch = async (files: FileList, milestoneId: string) => {
    if (!hasSupabase) { setStatusError('Supabase keys missing in .env — upload disabled'); return }
    if (files.length === 0) return
    setUploading(`mile-batch-${milestoneId}`)
    const results = await Promise.all(
      Array.from(files).map(async (file, idx) => {
        const ext = file.name.split('.').pop() || 'jpg'
        const path = `milestone-${milestoneId}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}.${ext}`
        return uploadWithFallback(file, 'milestone-media', path)
      })
    )
    const uploadedUrls = results.filter((u): u is string => Boolean(u))
    if (uploadedUrls.length > 0) {
      setMilestones(ms => ms.map(m =>
        m.id === milestoneId
          ? { ...m, gallery_images: [...(m.gallery_images || []), ...uploadedUrls] }
          : m
      ))
    }
    setUploading(null)
  }

  const uploadProjectImage = async (file: File, projectId: string) => {
    if (!hasSupabase) { setStatusError('Supabase keys missing in .env — upload disabled'); return }
    setUploading(projectId)
    const path = `project-${projectId}-${Date.now()}.${file.name.split('.').pop() || 'jpg'}`
    const url = await uploadWithFallback(file, 'assets', path)
    if (url) setProjects(ps => ps.map(p => p.id === projectId ? { ...p, image_url: url } : p))
    setUploading(null)
  }

  const uploadProjectGalleryBatch = async (files: FileList, projectId: string) => {
    if (!hasSupabase) { setStatusError('Supabase keys missing in .env — upload disabled'); return }
    if (files.length === 0) return
    setUploading(`proj-batch-${projectId}`)
    const results = await Promise.all(
      Array.from(files).map(async (file, idx) => {
        const ext = file.name.split('.').pop() || 'jpg'
        const path = `project-${projectId}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}.${ext}`
        return uploadWithFallback(file, 'assets', path)
      })
    )
    const uploadedUrls = results.filter((u): u is string => Boolean(u))
    if (uploadedUrls.length > 0) {
      setProjects(ps => ps.map(p =>
        p.id === projectId
          ? { ...p, gallery_images: [...(p.gallery_images || []), ...uploadedUrls] }
          : p
      ))
    }
    setUploading(null)
  }

  if (!authed) return <Login onLogin={() => setAuthed(true)} />

  const btnAction =
    'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-amber-600/35 bg-amber-500/10 hover:bg-amber-500/20 font-mono text-xs text-amber-700 dark:text-amber-300 transition-colors cursor-pointer'

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-300">
      {/* Top bar */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-[var(--bg-glass)] border-b border-[var(--border-hairline)] px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold tracking-widest text-amber-700 dark:text-amber-400">ADMIN CRM</span>
          <span className="font-mono text-[0.65rem] text-[var(--text-muted)] tracking-widest hidden sm:inline">// mdyousuf.me</span>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={toggle}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="min-h-[40px] px-3 py-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] text-amber-600 dark:text-amber-400 hover:border-amber-500/50 flex items-center justify-center transition-colors"
          >
            <Lamp size={14} />
          </button>
          <a href="/" target="_blank" rel="noreferrer" className="pill-cta-secondary min-h-[40px] px-3.5 py-1.5 text-xs">
            <Eye size={13} /> <span className="hidden sm:inline">Preview</span>
          </a>
          <button
            type="button"
            onClick={saveAll}
            disabled={saving}
            className="pill-cta-primary min-h-[40px] px-4 py-1.5 text-xs"
          >
            <Save size={13} /> {saving ? 'Saving...' : saved ? 'Saved!' : 'Save All'}
          </button>
          <button
            type="button"
            onClick={() => { sessionStorage.removeItem('admin'); setAuthed(false) }}
            className="min-h-[40px] px-3 py-1.5 rounded-full border border-red-500/35 text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors"
            title="Log out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {/* Tab nav */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-card)]/70 px-4 flex gap-1 overflow-x-auto">
        {ADMIN_TABS.map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`font-mono text-xs tracking-wider uppercase px-4 py-3.5 border-b-2 transition-all whitespace-nowrap ${
              activeTab === tab
                ? 'border-amber-600 dark:border-amber-500 text-amber-700 dark:text-amber-400'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {!hasSupabase && (
          <div className="mb-6 p-4 rounded-xl font-mono text-xs tracking-wider bg-amber-500/10 border border-amber-500/30 text-amber-300">
            DEMO MODE — Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env to persist data
          </div>
        )}
        {statusError && (
          <div className="mb-6 p-4 rounded-xl font-mono text-xs tracking-wide bg-red-500/10 border border-red-500/35 text-red-400 flex items-center justify-between gap-3">
            <span>{statusError}</span>
            <button type="button" onClick={() => setStatusError(null)} className="underline flex-shrink-0">
              Dismiss
            </button>
          </div>
        )}

        {/* ── PROFILE TAB ── */}
        {activeTab === 'Profile' && (
          <Section title="Profile">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full Name" value={profile.name} onChange={v => setProfile(p => ({ ...p, name: v }))} />
              <Field label="Title / Role" value={profile.title} onChange={v => setProfile(p => ({ ...p, title: v }))} />
              <Field label="Email" value={profile.email} onChange={v => setProfile(p => ({ ...p, email: v }))} />
              <Field label="Phone" value={profile.phone} onChange={v => setProfile(p => ({ ...p, phone: v }))} />
              <Field label="Location" value={profile.location} onChange={v => setProfile(p => ({ ...p, location: v }))} />
              <Field label="Available From" value={profile.available_from} onChange={v => setProfile(p => ({ ...p, available_from: v }))} />
              <Field label="CGPA" value={profile.cgpa} onChange={v => setProfile(p => ({ ...p, cgpa: v }))} />
              <Field label="Hackathon Prize" value={profile.hackathon_prize} onChange={v => setProfile(p => ({ ...p, hackathon_prize: v }))} />
              <Field label="LinkedIn URL" value={profile.linkedin} onChange={v => setProfile(p => ({ ...p, linkedin: v }))} />
              <Field label="GitHub URL" value={profile.github} onChange={v => setProfile(p => ({ ...p, github: v }))} />
              <div className="sm:col-span-2">
                <Field label="Bio" value={profile.bio} onChange={v => setProfile(p => ({ ...p, bio: v }))} rows={2} />
              </div>
            </div>

            <div className="mt-6 grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-2">Profile Photo</label>
                <div className="flex gap-3 items-center mb-2">
                  {profile.photo_url && (
                    <img src={profile.photo_url} alt="Profile" className="w-12 h-12 rounded-full object-cover border-2 border-amber-500/40" />
                  )}
                  <label className={btnAction}>
                    <Upload size={13} /> {uploading === 'photo_url' ? 'Uploading...' : 'Upload Photo'}
                    <input type="file" accept="image/*" className="hidden"
                      onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0], 'assets', 'photo_url')} />
                  </label>
                </div>
                <Field label="Or paste photo URL" value={profile.photo_url} onChange={v => setProfile(p => ({ ...p, photo_url: v }))} />
              </div>
              <div>
                <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-2">Resume PDF</label>
                <label className={`${btnAction} w-fit mb-2`}>
                  <Upload size={13} /> {uploading === 'resume_url' ? 'Uploading...' : 'Upload Resume PDF'}
                  <input type="file" accept=".pdf" className="hidden"
                    onChange={e => e.target.files?.[0] && uploadFile(e.target.files[0], 'assets', 'resume_url')} />
                </label>
                <Field label="Or paste resume URL" value={profile.resume_url} onChange={v => setProfile(p => ({ ...p, resume_url: v }))} />
              </div>
            </div>
          </Section>
        )}

        {/* ── PROJECTS TAB ── */}
        {activeTab === 'Projects' && (
          <Section title="Projects">
            <div className="space-y-6">
              {projects.map((proj, i) => (
                <div key={proj.id} className="p-4 rounded-xl border border-white/[0.08] bg-[#09090B]/60 relative">
                  <button
                    type="button"
                    onClick={() => { setProjects(ps => ps.filter(p => p.id !== proj.id)); if (hasSupabase) setDeletedProjectIds(ids => [...ids, proj.id]) }}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-300 transition-colors p-2"
                  >
                    <Trash2 size={15} />
                  </button>
                  <div className="grid sm:grid-cols-2 gap-3 pr-8">
                    <Field label="Title" value={proj.title} onChange={v => setProjects(ps => ps.map((p, j) => j === i ? { ...p, title: v } : p))} />
                    <Field label="Category (AI & Full-Stack / Data & ML)" value={proj.category || ''} onChange={v => setProjects(ps => ps.map((p, j) => j === i ? { ...p, category: v } : p))} />
                    <Field label="GitHub URL" value={proj.github_url} onChange={v => setProjects(ps => ps.map((p, j) => j === i ? { ...p, github_url: v } : p))} />
                    <Field label="Live URL" value={proj.live_url} onChange={v => setProjects(ps => ps.map((p, j) => j === i ? { ...p, live_url: v } : p))} />
                    <Field label="Key Metric" value={proj.key_metric || ''} onChange={v => setProjects(ps => ps.map((p, j) => j === i ? { ...p, key_metric: v } : p))} />
                    <Field label="Featured Rank (1 = top)" value={proj.featured_rank ?? ''} type="number" onChange={v => setProjects(ps => ps.map((p, j) => j === i ? { ...p, featured_rank: v ? +v : null } : p))} />
                    <div>
                      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-1.5">Primary Cover Image</label>
                      <div className="flex gap-2 items-center mb-1.5">
                        {proj.image_url && <img src={proj.image_url} alt={proj.title} className="w-12 h-10 rounded object-contain bg-black/40" />}
                        <label className={btnAction}>
                          <Upload size={12} /> {uploading === proj.id ? 'Uploading...' : 'Upload Cover'}
                          <input type="file" accept="image/*" className="hidden"
                            onChange={e => {
                              const f = e.target.files?.[0]
                              if (f) uploadProjectImage(f, proj.id)
                              e.target.value = ''
                            }} />
                        </label>
                      </div>
                      <input type="text" placeholder="Or paste cover image URL" value={proj.image_url}
                        onChange={e => setProjects(ps => ps.map((p, j) => j === i ? { ...p, image_url: e.target.value } : p))}
                        className="admin-input text-xs" />
                    </div>
                    <div>
                      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-1.5">
                        Extra Screenshots ({(proj.gallery_images || []).length})
                      </label>
                      <label className={`${btnAction} w-fit mb-2`}>
                        <Upload size={12} /> {uploading === `proj-batch-${proj.id}` ? 'Uploading...' : 'Add Multiple Screenshots'}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={e => {
                            if (e.target.files?.length) uploadProjectGalleryBatch(e.target.files, proj.id)
                            e.target.value = ''
                          }}
                        />
                      </label>
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          placeholder="Or paste screenshot URL & click +"
                          value={galleryUrlDraft[`proj-${proj.id}`] || ''}
                          onChange={e => setGalleryUrlDraft(d => ({ ...d, [`proj-${proj.id}`]: e.target.value }))}
                          className="admin-input text-xs flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const url = (galleryUrlDraft[`proj-${proj.id}`] || '').trim()
                            if (!url) return
                            setProjects(ps => ps.map((p, j) => j === i ? { ...p, gallery_images: [...(p.gallery_images || []), url] } : p))
                            setGalleryUrlDraft(d => ({ ...d, [`proj-${proj.id}`]: '' }))
                          }}
                          className={btnAction}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      {(proj.gallery_images || []).length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {(proj.gallery_images || []).map((url, gi) => (
                            <div key={gi} className="relative group">
                              <img src={url} className="w-16 h-12 rounded object-contain bg-black/40 border border-white/10" alt={`${proj.title} screenshot ${gi + 1}`} />
                              <button
                                type="button"
                                onClick={() => setProjects(ps => ps.map((p, j) => j === i ? { ...p, gallery_images: (p.gallery_images || []).filter((_, k) => k !== gi) } : p))}
                                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <Field label="Description" value={proj.description} rows={2} onChange={v => setProjects(ps => ps.map((p, j) => j === i ? { ...p, description: v } : p))} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-1.5">Tech Stack (comma separated)</label>
                      <input type="text" value={proj.tech_stack.join(', ')}
                        onChange={e => setProjects(ps => ps.map((p, j) => j === i ? { ...p, tech_stack: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : p))}
                        className="admin-input" />
                    </div>
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase">Type:</span>
                        {(['main', 'hobby'] as const).map(t => (
                          <button type="button" key={t} onClick={() => setProjects(ps => ps.map((p, j) => j === i ? { ...p, project_type: t } : p))}
                            className={`px-3 py-1 font-mono text-xs rounded border transition-all ${proj.project_type === t ? 'border-amber-500/60 text-amber-400 bg-amber-500/10' : 'border-white/10 text-[#71717A]'}`}>
                            {t}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" id={`feat-${proj.id}`} checked={proj.is_featured}
                          onChange={e => setProjects(ps => ps.map((p, j) => j === i ? { ...p, is_featured: e.target.checked } : p))} />
                        <label htmlFor={`feat-${proj.id}`} className="font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase cursor-pointer">Flagship</label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setProjects(ps => [...ps, {
                id: Date.now().toString(), title: 'New Project', description: '',
                tech_stack: [], github_url: '', live_url: '', image_url: '', is_featured: false,
                project_type: 'main' as const, order_index: ps.length + 1,
              }])}
              className={`mt-4 ${btnAction}`}
            >
              <Plus size={13} /> Add Project
            </button>
          </Section>
        )}

        {/* ── SKILLS TAB ── */}
        {activeTab === 'Skills' && (
          <Section title="Skills">
            <p className="font-mono text-xs text-[#71717A] mb-4">
              Manage tech stack items displayed in the dark icon tile grid (percentage bars disabled on portfolio).
            </p>
            {SKILL_CATEGORIES.map(cat => {
              const catSkills = skills.filter(s => s.category === cat)
              if (catSkills.length === 0) return null
              return (
                <div key={cat} className="mb-5">
                  <div className="font-mono text-[0.65rem] tracking-widest uppercase text-amber-400/80 mb-2 pb-1 border-b border-white/[0.08]">
                    {cat}
                  </div>
                  <div className="space-y-2">
                    {catSkills.map(sk => {
                      const i = skills.findIndex(s => s.id === sk.id)
                      return (
                        <div key={sk.id} className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-3 rounded-xl border border-white/[0.08] bg-[#09090B]/50">
                          <input
                            value={sk.name}
                            onChange={e => setSkills(ss => ss.map((s, j) => j === i ? { ...s, name: e.target.value } : s))}
                            placeholder="Skill name"
                            className="admin-input flex-1 min-w-[140px]"
                          />
                          <select
                            value={sk.category}
                            onChange={e => setSkills(ss => ss.map((s, j) => j === i ? { ...s, category: e.target.value } : s))}
                            className="admin-input sm:w-32"
                          >
                            {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <select
                            value={sk.pillar || ''}
                            onChange={e => setSkills(ss => ss.map((s, j) => j === i ? { ...s, pillar: e.target.value || null } : s))}
                            className="admin-input sm:w-44"
                          >
                            <option value="">— pillar —</option>
                            {SKILL_PILLARS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                          </select>
                          <button
                            type="button"
                            onClick={() => { setSkills(ss => ss.filter(s => s.id !== sk.id)); if (hasSupabase) setDeletedSkillIds(ids => [...ids, sk.id]) }}
                            className="text-red-400 hover:text-red-300 p-2 flex-shrink-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs text-[#71717A] tracking-widest uppercase">Add to:</span>
              {SKILL_CATEGORIES.map(cat => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSkills(ss => [...ss, { id: Date.now().toString(), name: 'New Skill', category: cat, level: 80, order_index: ss.length + 1 }])}
                  className={btnAction}
                >
                  <Plus size={12} /> {cat}
                </button>
              ))}
            </div>
          </Section>
        )}

        {/* ── EXPERIENCE TAB ── */}
        {activeTab === 'Experience' && (
          <Section title="Experience (Conditional Section)">
            <p className="font-mono text-xs text-[#71717A] mb-4">
              Hidden automatically on the live portfolio while empty. Adding entries here activates the Experience section &amp; nav link.
            </p>
            <div className="space-y-4">
              {experiences.map((exp, i) => (
                <div key={exp.id} className="p-4 rounded-xl border border-white/[0.08] bg-[#09090B]/50 relative">
                  <button
                    type="button"
                    onClick={() => { setExperiences(ex => ex.filter(x => x.id !== exp.id)); if (hasSupabase) setDeletedExpIds(ids => [...ids, exp.id]) }}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-300 p-2"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="grid sm:grid-cols-2 gap-3 pr-8">
                    <Field label="Role / Title" value={exp.role}
                      onChange={v => setExperiences(ex => ex.map((x, j) => j === i ? { ...x, role: v } : x))} />
                    <Field label="Company / Org" value={exp.company}
                      onChange={v => setExperiences(ex => ex.map((x, j) => j === i ? { ...x, company: v } : x))} />
                    <Field label="Period (e.g. Jun 2026 – Present)" value={exp.period}
                      onChange={v => setExperiences(ex => ex.map((x, j) => j === i ? { ...x, period: v } : x))} />
                    <Field label="Location" value={exp.location}
                      onChange={v => setExperiences(ex => ex.map((x, j) => j === i ? { ...x, location: v } : x))} />
                    <div className="sm:col-span-2">
                      <Field label="Description" value={exp.description} rows={3}
                        onChange={v => setExperiences(ex => ex.map((x, j) => j === i ? { ...x, description: v } : x))} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-1.5">Tech Stack (comma separated)</label>
                      <input
                        type="text"
                        value={(exp.tech_stack || []).join(', ')}
                        onChange={e => setExperiences(ex => ex.map((x, j) => j === i ? { ...x, tech_stack: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : x))}
                        className="admin-input"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setExperiences(ex => [...ex, {
                id: crypto.randomUUID(),
                role: '',
                company: '',
                period: '',
                location: '',
                description: '',
                tech_stack: [],
                order_index: ex.length + 1,
              }])}
              className={`mt-4 ${btnAction}`}
            >
              <Plus size={13} /> Add Experience
            </button>
          </Section>
        )}

        {/* ── CERTIFICATIONS TAB ── */}
        {activeTab === 'Certifications' && (
          <Section title="Certifications">
            <div className="space-y-3">
              {certs.map((cert, i) => (
                <div key={cert.id} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-start p-3 rounded-xl border border-white/[0.08] bg-[#09090B]/50">
                  <input value={cert.title} onChange={e => setCerts(cs => cs.map((c, j) => j === i ? { ...c, title: e.target.value } : c))}
                    placeholder="Title" className="admin-input sm:col-span-2" />
                  <input value={cert.issuer} onChange={e => setCerts(cs => cs.map((c, j) => j === i ? { ...c, issuer: e.target.value } : c))}
                    placeholder="Issuer" className="admin-input" />
                  <input value={cert.date} onChange={e => setCerts(cs => cs.map((c, j) => j === i ? { ...c, date: e.target.value } : c))}
                    placeholder="Date" className="admin-input" />
                  <div className="flex gap-2">
                    <input value={cert.credential_url} onChange={e => setCerts(cs => cs.map((c, j) => j === i ? { ...c, credential_url: e.target.value } : c))}
                      placeholder="Credential URL" className="admin-input flex-1" />
                    <button type="button" onClick={() => { setCerts(cs => cs.filter(c => c.id !== cert.id)); if (hasSupabase) setDeletedCertIds(ids => [...ids, cert.id]) }}
                      className="text-red-400 hover:text-red-300 p-2"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setCerts(cs => [...cs, { id: Date.now().toString(), title: '', issuer: '', date: '', credential_url: '', order_index: cs.length + 1 }])}
              className={`mt-3 ${btnAction}`}>
              <Plus size={13} /> Add Certification
            </button>
          </Section>
        )}

        {/* ── EDUCATION TAB ── */}
        {activeTab === 'Education' && (
          <Section title="Education">
            <div className="space-y-4">
              {education.map((edu, i) => (
                <div key={edu.id} className="p-4 rounded-xl border border-white/[0.08] bg-[#09090B]/50 relative">
                  <button type="button" onClick={() => { setEducation(es => es.filter(e => e.id !== edu.id)); if (hasSupabase) setDeletedEduIds(ids => [...ids, edu.id]) }}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-300 p-2"><Trash2 size={14} /></button>
                  <div className="grid sm:grid-cols-2 gap-3 pr-8">
                    <div className="sm:col-span-2">
                      <Field label="Degree / Qualification" value={edu.degree}
                        onChange={v => setEducation(es => es.map((e, j) => j === i ? { ...e, degree: v } : e))} />
                    </div>
                    <Field label="Institution" value={edu.institution}
                      onChange={v => setEducation(es => es.map((e, j) => j === i ? { ...e, institution: v } : e))} />
                    <Field label="Period" value={edu.period}
                      onChange={v => setEducation(es => es.map((e, j) => j === i ? { ...e, period: v } : e))} />
                    <div className="sm:col-span-2">
                      <Field label="Score / Grade" value={edu.score}
                        onChange={v => setEducation(es => es.map((e, j) => j === i ? { ...e, score: v } : e))} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setEducation(es => [...es, { id: Date.now().toString(), degree: '', institution: '', period: '', score: '', order_index: es.length + 1 }])}
              className={`mt-4 ${btnAction}`}>
              <Plus size={13} /> Add Education
            </button>
          </Section>
        )}

        {/* ── HACKATHONS TAB ── */}
        {activeTab === 'Hackathons' && (
          <Section title="Hackathons & Achievements">
            <div className="space-y-4">
              {hackathons.map((h, i) => (
                <div key={h.id} className="p-4 rounded-xl border border-white/[0.08] bg-[#09090B]/50 relative">
                  <button type="button" onClick={() => { setHackathons(hs => hs.filter(x => x.id !== h.id)); if (hasSupabase) setDeletedHackIds(ids => [...ids, h.id]) }}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-300 p-2"><Trash2 size={14} /></button>
                  <div className="grid sm:grid-cols-2 gap-3 pr-8">
                    <div className="sm:col-span-2">
                      <Field label="Title" value={h.title}
                        onChange={v => setHackathons(hs => hs.map((x, j) => j === i ? { ...x, title: v } : x))} />
                    </div>
                    <Field label="Prize / Award" value={h.prize}
                      onChange={v => setHackathons(hs => hs.map((x, j) => j === i ? { ...x, prize: v } : x))} />
                    <Field label="Year" value={h.year}
                      onChange={v => setHackathons(hs => hs.map((x, j) => j === i ? { ...x, year: v } : x))} />
                    <div className="sm:col-span-2">
                      <Field label="Description" value={h.description} rows={2}
                        onChange={v => setHackathons(hs => hs.map((x, j) => j === i ? { ...x, description: v } : x))} />
                    </div>
                    <div className="sm:col-span-2">
                      <Field label="Live URL (optional)" value={h.live_url}
                        onChange={v => setHackathons(hs => hs.map((x, j) => j === i ? { ...x, live_url: v } : x))} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setHackathons(hs => [...hs, {
              id: Date.now().toString(), title: '', prize: '', year: new Date().getFullYear().toString(),
              description: '', live_url: '', order_index: hs.length + 1
            }])} className={`mt-4 ${btnAction}`}>
              <Plus size={13} /> Add Hackathon / Achievement
            </button>
          </Section>
        )}

        {/* ── MILESTONES & EVENTS TAB ── */}
        {activeTab === 'Milestones & Events' && (
          <Section title="Milestones & Events Gallery Manager">
            <p className="font-mono text-xs text-[#71717A] mb-5">
              Upload event photos and manage Field Log Gallery entries stored in Supabase <code>milestones</code> and <code>milestone-media</code>.
            </p>
            <div className="space-y-6">
              {milestones.map((m, i) => (
                <div key={m.id} className="p-5 rounded-xl border border-white/[0.08] bg-[#09090B]/50 relative">
                  <button
                    type="button"
                    onClick={() => { setMilestones(ms => ms.filter(x => x.id !== m.id)); if (hasSupabase) setDeletedMilestoneIds(ids => [...ids, m.id]) }}
                    className="absolute top-3 right-3 text-red-400 hover:text-red-300 p-2"
                  >
                    <Trash2 size={14} />
                  </button>
                  <div className="grid sm:grid-cols-2 gap-3 pr-8">
                    <div className="sm:col-span-2">
                      <Field label="Title" value={m.title}
                        onChange={v => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, title: v } : x))} />
                    </div>
                    <div>
                      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-1.5">Category</label>
                      <select
                        value={m.event_category}
                        onChange={e => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, event_category: e.target.value as Milestone['event_category'] } : x))}
                        className="admin-input"
                      >
                        {MILESTONE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <Field label="Event Date" value={m.event_date} type="date"
                      onChange={v => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, event_date: v } : x))} />
                    <Field label="Location" value={m.location}
                      onChange={v => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, location: v } : x))} />
                    <Field label="Highlight Badge (optional)" value={m.highlight_badge || ''}
                      onChange={v => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, highlight_badge: v || null } : x))} />
                    <div className="sm:col-span-2">
                      <Field label="Summary / Story" value={m.summary} rows={3}
                        onChange={v => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, summary: v } : x))} />
                    </div>

                    <div>
                      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-2">Cover Image</label>
                      <div className="flex gap-2 items-center mb-2">
                        {m.cover_image_url && (
                          <img src={m.cover_image_url} className="w-16 h-12 rounded object-cover" alt="cover" />
                        )}
                        <label className={btnAction}>
                          <Upload size={12} /> {uploading === `mile-${m.id}` ? 'Uploading...' : 'Upload Cover'}
                          <input type="file" accept="image/*" className="hidden"
                            onChange={e => {
                              const f = e.target.files?.[0]
                              if (f) uploadMilestoneImage(f, m.id, true)
                              e.target.value = ''
                            }} />
                        </label>
                      </div>
                      <input type="text" placeholder="Or paste cover URL" value={m.cover_image_url}
                        onChange={e => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, cover_image_url: e.target.value } : x))}
                        className="admin-input text-xs" />
                    </div>

                    <div>
                      <label className="block font-mono text-[0.65rem] text-[#71717A] tracking-widest uppercase mb-2">
                        Gallery Images ({(m.gallery_images || []).length})
                      </label>
                      <label className={`${btnAction} w-fit mb-2`}>
                        <Upload size={12} /> {uploading === `mile-batch-${m.id}` ? 'Uploading...' : 'Add Multiple Photos'}
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={e => {
                            if (e.target.files?.length) uploadMilestoneGalleryBatch(e.target.files, m.id)
                            e.target.value = ''
                          }}
                        />
                      </label>
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          placeholder="Or paste gallery image URL & click +"
                          value={galleryUrlDraft[m.id] || ''}
                          onChange={e => setGalleryUrlDraft(d => ({ ...d, [m.id]: e.target.value }))}
                          className="admin-input text-xs flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const url = (galleryUrlDraft[m.id] || '').trim()
                            if (!url) return
                            setMilestones(ms => ms.map((x, j) => j === i ? { ...x, gallery_images: [...(x.gallery_images || []), url] } : x))
                            setGalleryUrlDraft(d => ({ ...d, [m.id]: '' }))
                          }}
                          className={btnAction}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(m.gallery_images || []).map((url, gi) => (
                          <div key={gi} className="relative group">
                            <img src={url} className="w-16 h-12 rounded object-cover" alt={`gallery ${gi}`} />
                            <button
                              type="button"
                              onClick={() => setMilestones(ms => ms.map((x, j) => j === i ? { ...x, gallery_images: x.gallery_images.filter((_, k) => k !== gi) } : x))}
                              className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMilestones(ms => [...ms, {
                id: crypto.randomUUID(),
                title: 'New Event',
                event_category: 'Launches & Milestones' as const,
                event_date: new Date().toISOString().slice(0, 10),
                location: '',
                summary: '',
                cover_image_url: '',
                gallery_images: [],
                highlight_badge: null,
                created_at: new Date().toISOString(),
              }])}
              className={`mt-4 ${btnAction}`}
            >
              <Plus size={13} /> Add Milestone / Event
            </button>
          </Section>
        )}

        <div className="flex justify-end mt-4 pb-10">
          <button
            type="button"
            onClick={saveAll}
            disabled={saving}
            className="pill-cta-primary"
          >
            <Save size={15} /> {saving ? 'Saving...' : saved ? 'Saved!' : 'Save All Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
