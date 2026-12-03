import { motion, useReducedMotion } from 'motion/react'
import type { HTMLMotionProps } from 'motion/react'

import { DEFAULT_TRANSITION, REVEAL_VARIANTS } from '@/constants/animation'

import type { RevealDirection } from '@/constants/animation'

export interface RevealProps extends HTMLMotionProps<'div'> {
  direction?: RevealDirection
  delay?: number
  duration?: number
  once?: boolean
  amount?: number
}

export default function Reveal({
  direction = 'up',
  delay = 0,
  duration = 0.4,
  once = true,
  amount = 0.2,
  children,
  ...props
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      {...props}
      variants={REVEAL_VARIANTS[direction]}
      initial={shouldReduceMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{
        once,
        amount,
      }}
      transition={{
        ...DEFAULT_TRANSITION,
        duration: shouldReduceMotion ? 0 : duration,
        delay: shouldReduceMotion ? 0 : delay,
      }}
    >
      {children}
    </motion.div>
  )
}
