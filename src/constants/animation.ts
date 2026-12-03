import type { Transition, Variants } from 'motion/react'

export const ANIMATION_DURATION = {
  fast: 0.2,
  normal: 0.4,
  slow: 0.6,
} as const

export const ANIMATION_DISTANCE = 20

export const ANIMATION_EASE = [0.22, 1, 0.36, 1] as const

export const DEFAULT_TRANSITION: Transition = {
  duration: ANIMATION_DURATION.normal,
  ease: ANIMATION_EASE,
}

export const REVEAL_VARIANTS = {
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },

  up: {
    hidden: {
      opacity: 0,
      y: ANIMATION_DISTANCE,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  },

  down: {
    hidden: {
      opacity: 0,
      y: -ANIMATION_DISTANCE,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  },

  left: {
    hidden: {
      opacity: 0,
      x: -ANIMATION_DISTANCE,
    },
    visible: {
      opacity: 1,
      x: 0,
    },
  },

  right: {
    hidden: {
      opacity: 0,
      x: ANIMATION_DISTANCE,
    },
    visible: {
      opacity: 1,
      x: 0,
    },
  },

  scale: {
    hidden: {
      opacity: 0,
      scale: 0.96,
    },
    visible: {
      opacity: 1,
      scale: 1,
    },
  },
} satisfies Record<string, Variants>

export type RevealDirection = keyof typeof REVEAL_VARIANTS
