import { motion, useInView } from 'framer-motion'
import { useRef, type ElementType, type ReactNode } from 'react'
import { EASE_OUT_EXPO } from '../../lib/hooks'

interface RevealLinesProps {
  lines: ReactNode[]
  as?: ElementType
  className?: string
  lineClassName?: string
  delay?: number
  stagger?: number
  /** 传入后由外部控制触发，否则进入视口时触发 */
  play?: boolean
}

/** 逐行从遮罩下方升起的标题 */
export function RevealLines({
  lines,
  as: Tag = 'h2',
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  play,
}: RevealLinesProps) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  const active = play ?? inView
  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={i} className={`line-mask ${lineClassName ?? ''}`}>
          <motion.span
            initial={{ y: '112%', rotate: 2.5 }}
            animate={active ? { y: '0%', rotate: 0 } : undefined}
            transition={{ duration: 1.15, ease: EASE_OUT_EXPO, delay: delay + i * stagger }}
            style={{ transformOrigin: '0% 100%' }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

interface FadeInProps {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  play?: boolean
}

export function FadeIn({ children, className, delay = 0, y = 24, play }: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  const active = play ?? inView
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={active ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 1, ease: EASE_OUT_EXPO, delay }}
    >
      {children}
    </motion.div>
  )
}

interface SectionLabelProps {
  index: string
  zh: string
  en: string
  className?: string
}

/** 章节标签（课件页眉的「03  AI 常用术语」）：青色编号 + 中文名 + 英文 */
export function SectionLabel({ index, zh, en, className }: SectionLabelProps) {
  return (
    <FadeIn className={`flex items-center gap-3 eyebrow ${className ?? ''}`} y={10}>
      <span className="font-bold" style={{ color: 'var(--ai)' }}>
        {index}
      </span>
      <span className="normal-case tracking-[0.12em]" style={{ color: 'var(--fg)' }}>
        {zh}
      </span>
      <span className="h-px w-8" style={{ background: 'var(--line-2)' }} />
      <span>{en}</span>
    </FadeIn>
  )
}
