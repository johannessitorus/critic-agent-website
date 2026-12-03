import { motion, useReducedMotion } from 'motion/react'
import type { HTMLMotionProps } from 'motion/react'

import { DEFAULT_TRANSITION, REVEAL_VARIANTS } from '@/constants/animation'

import type { RevealDirection } from '@/constants/animation'

export interface StaggerProps extends HTMLMotionProps<'div'> {
  staggerDelay?: number
  delayChildren?: number
  once?: boolean
  amount?: number
}

export function Stagger({
  staggerDelay = 0.08,
  delayChildren = 0,
  once = true,
  amount = 0.2,
  children,
  ...props
}: StaggerProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      {...props}
      initial={shouldReduceMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once, amount }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: shouldReduceMotion ? 0 : staggerDelay,
            delayChildren: shouldReduceMotion ? 0 : delayChildren,
          },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

export interface StaggerItemProps extends HTMLMotionProps<'div'> {
  direction?: RevealDirection
}

export function StaggerItem({ direction = 'up', children, ...props }: StaggerItemProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      {...props}
      variants={
        shouldReduceMotion
          ? {
              hidden: { opacity: 1 },
              visible: { opacity: 1 },
            }
          : REVEAL_VARIANTS[direction]
      }
      transition={{
        ...DEFAULT_TRANSITION,
        duration: shouldReduceMotion ? 0 : 0.4,
      }}
    >
      {children}
    </motion.div>
  )
}
