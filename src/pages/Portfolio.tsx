import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import {
  seedProfile,
  seedProjects,
  seedSkills,
  seedCertifications,
  seedEducation,
  seedHackathons,
} from '../lib/seed'
import type {
  Profile,
  Project,
  Skill,
  Certification,
  Education,
  Hackathon,
  Experience,
  Milestone,
} from '../lib/supabase'

import Particles from '../components/Particles'
import Navbar from '../components/Navbar'
import { DesktopLampToggle } from '../components/LampToggle'
import StudioFeedback from '../components/StudioFeedback'
import CommandPalette from '../components/CommandPalette'
import Hero from '../components/Hero'
import Projects from '../components/Projects'
import Skills from '../components/Skills'
import ExperienceSection from '../components/Experience'
import EducationSection from '../components/Education'
import Certifications from '../components/Certifications'
import FieldLogs from '../components/FieldLogs'
import Contact from '../components/Contact'

const hasSupabase = !!(
  import.meta.env.VITE_SUPABASE_URL &&
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  import.meta.env.VITE_SUPABASE_URL !== 'your_supabase_project_url'
)

export default function Portfolio() {
  const [profile, setProfile] = useState<Profile>(seedProfile)
  const [projects, setProjects] = useState<Project[]>(seedProjects)
  const [skills, setSkills] = useState<Skill[]>(seedSkills)
  const [certs, setCerts] = useState<Certification[]>(seedCertifications)
  const [education, setEducation] = useState<Education[]>(seedEducation)
  const [hackathons, setHackathons] = useState<Hackathon[]>(seedHackathons)
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])

  useEffect(() => {
    if (!hasSupabase) return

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
      const hasDbProfile = !p.error && !!p.data
      if (p.data) setProfile(p.data)
      if (!pr.error && pr.data && (pr.data.length > 0 || hasDbProfile)) setProjects(pr.data)
      if (!sk.error && sk.data && (sk.data.length > 0 || hasDbProfile)) setSkills(sk.data)
      if (!ce.error && ce.data && (ce.data.length > 0 || hasDbProfile)) setCerts(ce.data)
      if (!ed.error && ed.data && (ed.data.length > 0 || hasDbProfile)) setEducation(ed.data)
      if (!ha.error && ha.data && (ha.data.length > 0 || hasDbProfile)) setHackathons(ha.data)
      if (!ex.error && ex.data) setExperiences(ex.data)
      if (!mi.error && mi.data) setMilestones(mi.data)
    }

    load()
  }, [])

  const hasExperience = experiences.length > 0
  const hasGallery = milestones.length > 0 || hackathons.length > 0

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-500">
      <StudioFeedback />
      <CommandPalette
        profile={profile}
        projects={projects}
        hasExperience={hasExperience}
        hasGallery={hasGallery}
      />
      <Particles />
      <DesktopLampToggle />
      <Navbar hasExperience={hasExperience} hasGallery={hasGallery} />
      <main className="relative z-10">
        <Hero profile={profile} />
        <div className="border-t border-[var(--border-hairline)]" />
        <Projects projects={projects} />
        <div className="border-t border-[var(--border-hairline)]" />
        <Skills skills={skills} />
        {hasExperience && (
          <>
            <div className="border-t border-[var(--border-hairline)]" />
            <ExperienceSection experiences={experiences} />
          </>
        )}
        <div className="border-t border-[var(--border-hairline)]" />
        <EducationSection education={education} />
        {certs.length > 0 && (
          <>
            <div className="border-t border-[var(--border-hairline)]" />
            <Certifications certs={certs} />
          </>
        )}
        {hasGallery && (
          <>
            <div className="border-t border-[var(--border-hairline)]" />
            <FieldLogs milestones={milestones} hackathons={hackathons} />
          </>
        )}
      </main>
      <Contact profile={profile} hasExperience={hasExperience} hasGallery={hasGallery} />
    </div>
  )
}
