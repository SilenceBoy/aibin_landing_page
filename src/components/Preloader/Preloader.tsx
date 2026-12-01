import { animate, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { EASE_IN_OUT, EASE_OUT_EXPO } from '../../lib/hooks'
import { lockScroll } from '../../lib/scroll'

interface PreloaderProps {
  onExitStart: () => void
  onDone: () => void
}

const TARGET = 8000

/** 开场：从 0000 数到 8000 小时，然后整块幕布向上掀开 */
export default function Preloader({ onExitStart, onDone }: PreloaderProps) {
  const [count, setCount] = useState(0)
  const [leaving, setLeaving] = useState(false)

  // 挂载期间锁定滚动；与卸载成对出现，StrictMode 下重复执行也不会漏解锁
  useEffect(() => {
    lockScroll(true)
    return () => lockScroll(false)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    const controls = animate(0, TARGET, {
      duration: 1.9,
      ease: [0.7, 0, 0.2, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => {
        setTimeout(() => {
          setLeaving(true)
          onExitStart()
        }, 260)
      },
    })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const digits = String(count).padStart(4, '0').split('')

  return (
    <motion.div
      className="fixed inset-0 z-[110] flex flex-col justify-between overflow-hidden"
      style={{ background: 'var(--bg)', color: 'var(--fg)' }}
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={leaving ? { clipPath: 'inset(0% 0% 100% 0%)' } : undefined}
      transition={{ duration: 1.1, ease: EASE_IN_OUT }}
      onAnimationComplete={() => {
        if (leaving) onDone()
      }}
      aria-hidden
    >
      <div className="shell flex items-center justify-between pt-6 eyebrow">
        <span>Bin哥 · AI 跃迁</span>
        <span>Loading the leap</span>
      </div>

      <motion.div
        className="shell"
        animate={leaving ? { y: -80, opacity: 0 } : undefined}
        transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
      >
        <div className="flex items-end gap-4 md:gap-8">
          <div className="font-display leading-[0.8] tracking-[-0.02em] flex" style={{ fontSize: 'clamp(6rem, 24vw, 22rem)' }}>
            {digits.map((d, i) => (
              <span key={i} className="inline-block w-[0.5em] text-center tabular-nums">
                {d}
              </span>
            ))}
            <span style={{ color: 'var(--accent)' }}>+</span>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
          <p className="font-serif-cn text-lg md:text-2xl">
            小时 · AI 深度研究与实践
          </p>
          <p className="eyebrow">
            {Math.round((count / TARGET) * 100)}%
          </p>
        </div>
      </motion.div>

      <div className="relative h-px w-full" style={{ background: 'var(--line)' }}>
        <div
          className="absolute inset-y-0 left-0"
          style={{ width: `${(count / TARGET) * 100}%`, background: 'var(--accent)', boxShadow: '0 0 12px var(--accent)' }}
        />
      </div>
    </motion.div>
  )
}
