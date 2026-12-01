import { animate, useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../lib/hooks'

interface CountUpProps {
  value: string
  className?: string
  /** 单位部分（如「余年」「+ 小时」）的样式，用于把单位缩小 */
  suffixClassName?: string
  duration?: number
  play?: boolean
}

/**
 * 把 "1400w"、"8000+"、"5亿" 这类文本里的数字部分从 0 数上去；
 * 非数字值（如「全链路」）原样显示。
 */
export function CountUp({ value, className, suffixClassName, duration = 1.8, play }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduced = useReducedMotion()
  const match = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/)
  const target = match ? parseFloat(match[2]) : 0
  const [shown, setShown] = useState(match && !reduced ? 0 : target)
  const active = play ?? inView

  useEffect(() => {
    if (!match || reduced || !active) {
      if (reduced) setShown(target)
      return
    }
    const controls = animate(0, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(v),
    })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, target, reduced, duration])

  if (!match) {
    return (
      <span ref={ref} className={className}>
        {value}
      </span>
    )
  }
  const decimals = match[2].includes('.') ? match[2].split('.')[1].length : 0
  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden className="whitespace-nowrap">
        {match[1]}
        {shown.toFixed(decimals)}
        {suffixClassName ? <span className={suffixClassName}>{match[3]}</span> : match[3]}
      </span>
    </span>
  )
}
