'use client'

import { animate, motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ')

/* ---------- Buttons ---------- */
type Variant = 'primary' | 'dark' | 'soft' | 'ghost' | 'white'
export function Btn({ variant = 'primary', size = 'md', className, children, ...rest }:
  { variant?: Variant; size?: 'sm' | 'md' | 'lg' } & HTMLMotionProps<'button'>) {
  const v: Record<Variant, string> = {
    primary: 'bg-coral-dark text-white shadow-coral hover:bg-[#8a3016]',
    dark: 'bg-ink text-cream hover:bg-black shadow-pop',
    soft: 'bg-sand text-ink hover:bg-[#ECDFCB]',
    ghost: 'bg-transparent text-ink hover:bg-sand',
    white: 'bg-white text-ink shadow-soft border border-line hover:bg-cream',
  }
  const s = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-5 text-[15px]', lg: 'h-14 px-7 text-base' }[size]
  return (
    <motion.button type="button" whileHover={{ y: -1.5 }} whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      className={cx('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors select-none', v[variant], s, className)} {...rest}>
      {children}
    </motion.button>
  )
}

export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & HTMLMotionProps<'div'>) {
  const hasBg = /(^|\s)bg-/.test(className || '')
  const hasBorder = /(^|\s)border-(ink|coral|iris|mint)/.test(className || '')
  return <motion.div className={cx('rounded-[28px] border shadow-soft', !hasBg && 'bg-white', !hasBorder && 'border-line', className)} {...rest}>{children}</motion.div>
}

export function Chip({ tone = 'sand', children, className }: { tone?: 'sand' | 'coral' | 'iris' | 'mint' | 'sun' | 'ink'; children: ReactNode; className?: string }) {
  const t = { sand: 'bg-sand text-ink-soft', coral: 'bg-coral-soft text-coral-dark', iris: 'bg-iris-soft text-iris', mint: 'bg-mint-soft text-mint', sun: 'bg-sun-soft text-[#7A4E00]', ink: 'bg-ink text-cream' }[tone]
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', t, className)}>{children}</span>
}

export const toneBg = { coral: 'bg-coral-soft text-coral-dark', iris: 'bg-iris-soft text-iris', mint: 'bg-mint-soft text-mint', sun: 'bg-sun-soft text-[#7A4E00]' }
export const toneHex = { coral: '#F4623A', iris: '#5B4BF0', mint: '#1FA67A', sun: '#FFB938' }

/* ---------- Motion helpers ---------- */
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } }
export const rise = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 160, damping: 20 } } }
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div variants={stagger} initial="hidden" animate="show" className={className}>{children}</motion.div>
}
export function Rise({ children, className, ...rest }: { children: ReactNode; className?: string } & HTMLMotionProps<'div'>) {
  return <motion.div variants={rise} className={className} {...rest}>{children}</motion.div>
}
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>{children}</motion.div>
}

/* ---------- CountUp ---------- */
export function CountUp({ to, decimals = 0, duration = 1.3, delay = 0, prefix = '', suffix = '' }:
  { to: number; decimals?: number; duration?: number; delay?: number; prefix?: string; suffix?: string }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const c = animate(0, to, { duration, delay, ease: [0.16, 1, 0.3, 1], onUpdate: setV })
    return () => c.stop()
  }, [to, duration, delay])
  return <span className="tabular-nums">{prefix}{v.toFixed(decimals)}{suffix}</span>
}

/* ---------- Ring ---------- */
export function Ring({ value, size = 96, stroke = 10, color = '#F4623A', track = '#F1E7D6', children, delay = 0 }:
  { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode; delay?: number }) {
  const r = (size - stroke) / 2
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: Math.max(0.001, value / 100) }} transition={{ duration: 1.3, delay, ease: [0.16, 1, 0.3, 1] }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

/* ---------- Waveform (rAF driven, no re-render) ---------- */
export function Waveform({ active = true, bars = 48, color = '#F4623A', height = 72, speed = 1, className, gap = 3, rounded = true, levels }:
  { active?: boolean; bars?: number; color?: string; height?: number; speed?: number; className?: string; gap?: number; rounded?: boolean; levels?: number[] }) {
  const refs = useRef<(HTMLSpanElement | null)[]>([])
  const amp = useRef(0.1)
  const levelsRef = useRef(levels)
  const reduce = useReducedMotion()
  useEffect(() => { levelsRef.current = levels }, [levels])
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const live = levelsRef.current
      if (live && live.length && !reduce) {
        refs.current.forEach((el, i) => {
          if (!el) return
          const v = live[Math.floor((i / bars) * live.length)] ?? 0.08
          el.style.transform = `scaleY(${Math.max(0.08, Math.min(1, active ? v : 0.1)).toFixed(3)})`
        })
      } else {
        const t = (now - t0) / 1000
        amp.current += ((active ? 1 : 0.08) - amp.current) * 0.08
        const burst = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.1 * speed) * Math.sin(t * 0.7 * speed + 1))
        refs.current.forEach((el, i) => {
          if (!el) return
          const w = Math.abs(Math.sin(t * 3.2 * speed + i * 0.45) * Math.cos(t * 1.7 * speed - i * 0.19))
          const env = 0.55 + 0.45 * Math.sin((i / bars) * Math.PI)
          const v = 0.08 + amp.current * burst * (0.15 + 0.85 * w) * env
          el.style.transform = `scaleY(${reduce ? (active ? 0.5 : 0.1) : Math.min(1, v).toFixed(3)})`
        })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, bars, speed, reduce])
  return (
    <div className={cx('flex items-center justify-center w-full', className)} style={{ height, gap }} aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} ref={(el) => { refs.current[i] = el }} className={cx('block flex-1 max-w-[8px] origin-center', rounded && 'rounded-full')}
          style={{ height: '100%', background: color, transform: 'scaleY(.1)', opacity: 0.55 + 0.45 * Math.sin((i / bars) * Math.PI) }} />
      ))}
    </div>
  )
}

/* ---------- Line chart ---------- */
export function LineChart({ data, labels, color = '#F4623A', unit = '', decimals = 0, height = 240, id = 'c' }:
  { data: number[]; labels: string[]; color?: string; unit?: string; decimals?: number; height?: number; id?: string }) {
  const W = 800, H = 280, pad = { l: 8, r: 8, t: 28, b: 28 }
  const [hover, setHover] = useState<number | null>(null)
  const finite = (data.length ? data : [0]).map((n) => (Number.isFinite(n) ? n : 0))
  const series = finite.length >= 2 ? finite : [finite[0] ?? 0, finite[0] ?? 0]
  const axis = labels.length >= series.length ? labels.slice(0, series.length) : [...labels, ...Array(series.length - labels.length).fill('')]
  const min = Math.min(...series), max = Math.max(...series)
  const span = max - min || 1
  const lo = min - span * 0.25, hi = max + span * 0.25
  const pts = series.map((d, i) => [pad.l + (i / (series.length - 1)) * (W - pad.l - pad.r), pad.t + (1 - (d - lo) / (hi - lo)) * (H - pad.t - pad.b)] as const)
  const path = pts.reduce((acc, p, i, a) => {
    if (i === 0) return `M${p[0]},${p[1]}`
    const p0 = a[i - 1], cx1 = p0[0] + (p[0] - p0[0]) / 2
    return `${acc} C${cx1},${p0[1]} ${cx1},${p[1]} ${p[0]},${p[1]}`
  }, '')
  const area = `${path} L${pts[pts.length - 1][0]},${H - pad.b} L${pts[0][0]},${H - pad.b} Z`
  const key = `${id}-${series.join(',')}`
  return (
    <div className="relative w-full" data-h={height}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={`g-${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".28" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => <line key={i} x1={pad.l} x2={W - pad.r} y1={pad.t + (i / 3) * (H - pad.t - pad.b)} y2={pad.t + (i / 3) * (H - pad.t - pad.b)} stroke="#EFE5D4" strokeDasharray="3 6" />)}
        <motion.path key={key + 'a'} d={area} fill={`url(#g-${id})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }} />
        <motion.path key={key} d={path} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }} />
        {pts.map((p, i) => (
          <g key={key + i}>
            <motion.circle cx={p[0]} cy={p[1]} r={hover === i ? 8 : 5} fill="#fff" stroke={color} strokeWidth={3} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.5 + i * 0.1, type: 'spring' }} style={{ transformOrigin: `${p[0]}px ${p[1]}px` }} />
            <text x={p[0]} y={H - 6} textAnchor="middle" fontSize="12" fill="#9A9186" fontWeight="600">{axis[i]}</text>
            <rect x={p[0] - 36} y={0} width={72} height={H} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} onTouchStart={() => setHover(i)} />
          </g>
        ))}
        {hover !== null && (
          <g pointerEvents="none">
            <line x1={pts[hover][0]} x2={pts[hover][0]} y1={pad.t - 6} y2={H - pad.b} stroke={color} strokeOpacity=".35" strokeDasharray="4 4" />
            <rect x={Math.min(Math.max(pts[hover][0] - 46, 0), W - 92)} y={Math.max(pts[hover][1] - 44, 0)} width="92" height="30" rx="12" fill="#1E1A16" />
            <text x={Math.min(Math.max(pts[hover][0], 46), W - 46)} y={Math.max(pts[hover][1] - 24, 20)} textAnchor="middle" fontSize="14" fontWeight="700" fill="#FBF6EE">{series[hover].toFixed(decimals)} {unit}</text>
          </g>
        )}
      </svg>
    </div>
  )
}

/* ---------- Small stuff ---------- */
export function Logo({ dark = false, size = 28 }: { dark?: boolean; size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="10" fill="#F4623A" />
        <rect x="7" y="13" width="3.4" height="6" rx="1.7" fill="#fff" /><rect x="12.6" y="8" width="3.4" height="16" rx="1.7" fill="#fff" />
        <rect x="18.2" y="11" width="3.4" height="10" rx="1.7" fill="#fff" /><rect x="23.8" y="14.5" width="3.4" height="3" rx="1.5" fill="#FFE4DA" />
      </svg>
      <span className={cx('display whitespace-nowrap text-[20px] sm:text-[22px] font-semibold', dark ? 'text-cream' : 'text-ink')}>Speakup</span>
    </div>
  )
}

export function CodePill({ code }: { code: string }) {
  return <span className="inline-grid place-items-center h-6 min-w-[28px] px-1.5 rounded-md bg-ink text-cream text-[10px] font-bold tracking-wider">{code}</span>
}

export function Avatar({ name, speaking = false, size = 96, tone = '#F4623A' }: { name: string; speaking?: boolean; size?: number; tone?: string }) {
  const initials = name.split(' ').map((n) => n[0]).join('').slice(0, 2)
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      {speaking && [0, 1, 2].map((i) => (
        <span key={i} className="absolute inset-0 rounded-full animate-ping2" style={{ border: `2px solid ${tone}`, animationDelay: `${i * 0.65}s` }} />
      ))}
      <motion.div animate={speaking ? { scale: [1, 1.04, 1] } : { scale: 1 }} transition={{ repeat: speaking ? Infinity : 0, duration: 1.2 }}
        className="relative rounded-full grid place-items-center text-white font-display font-semibold overflow-hidden" style={{ width: size * 0.88, height: size * 0.88, background: `radial-gradient(circle at 30% 25%, ${tone}, #2A1F3D 120%)`, fontSize: size * 0.32 }}>
        {initials}
        <svg className="absolute bottom-0 left-0 w-full opacity-30" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 40 C 20 10 80 10 100 40Z" fill="#fff" /></svg>
      </motion.div>
    </div>
  )
}

export function Meter({ value, color = '#F4623A', delay = 0, h = 8 }: { value: number; color?: string; delay?: number; h?: number }) {
  return (
    <div className="w-full rounded-full bg-sand overflow-hidden" style={{ height: h }}>
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }} />
    </div>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('text-xs font-bold uppercase tracking-[0.14em] text-coral', className)}>{children}</div>
}
