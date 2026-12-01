'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type ReactNode } from 'react'
import { NavProvider } from './nav'
import { PracticeProvider } from './practice'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <PracticeProvider>
      <NavProvider>
        <PageTransition>{children}</PageTransition>
      </NavProvider>
    </PracticeProvider>
  )
}

function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(false)
  useEffect(() => { setShown(true) }, [])
  if (!shown || reduce) return <>{children}</>
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
