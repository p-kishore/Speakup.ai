'use client'

import { motion } from 'framer-motion'
import { useNav } from '@/components/nav'
import type { Screen } from '@/lib/types'
import { cx } from './ui'

type Tab = { label: string; to: Screen; screens: Screen[]; isNew?: boolean }
const groups: Record<'learn' | 'practice' | 'progress', Tab[]> = {
  learn: [
    { label: 'Frameworks', to: 'frameworks', screens: ['frameworks', 'framework'] },
    { label: 'Videos', to: 'videos', screens: ['videos', 'video'], isNew: true },
    { label: 'Grammar', to: 'grammar', screens: ['grammar'], isNew: true },
    { label: 'Say it senior', to: 'senior', screens: ['senior'], isNew: true },
    { label: 'Plain language', to: 'plain', screens: ['plain'], isNew: true },
    { label: 'Stakeholders', to: 'stakeholders', screens: ['stakeholders'], isNew: true },
  ],
  practice: [
    { label: 'Scenarios', to: 'scenarios', screens: ['scenarios'] },
    { label: 'For the listener', to: 'audiences', screens: ['audiences'], isNew: true },
    { label: 'Culture drills', to: 'culture', screens: ['culture'], isNew: true },
    { label: '30-sec explain', to: 'elevator', screens: ['elevator'], isNew: true },
  ],
  progress: [
    { label: 'Overview', to: 'progress', screens: ['progress'] },
    { label: 'Before & after', to: 'compare', screens: ['compare'], isNew: true },
    { label: 'Weekly report', to: 'weekly', screens: ['weekly'] },
  ],
}

export default function SubTabs({ group, className }: { group: keyof typeof groups; className?: string }) {
  const { screen, go } = useNav()
  return (
    <div className={cx('-mx-5 px-5 overflow-x-auto no-scrollbar mb-6', className)}>
      <div className="inline-flex gap-1 rounded-full bg-sand/70 p-1 w-max">
        {groups[group].map((t) => {
          const active = t.screens.includes(screen)
          return (
            <button key={t.label} onClick={() => go(t.to)} className={cx('relative h-9 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors', active ? 'text-ink' : 'text-ink-soft hover:text-ink')}>
              {active && <motion.span layoutId={`sub-${group}`} className="absolute inset-0 rounded-full bg-white shadow-soft" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="relative flex items-center gap-1.5">{t.label}{t.isNew && !active && <span className="h-1.5 w-1.5 rounded-full bg-coral" />}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
