import { animate, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { heroConfig, siteMeta } from '../../content/homeContent.js'
import { EASE_IN_OUT, EASE_OUT_EXPO } from '../../lib/hooks'
import { lockScroll } from '../../lib/scroll'

interface PreloaderProps {
  onExitStart: () => void
  onDone: () => void
}

const TARGET = 8000
const BARS = 9
const CHAPTERS = ['首屏', '关于我', '解决问题', '能力模块', '硬指标', '成果作品', '专业认证', '合作方式', '联系我']

/**
 * 开场（课件的章节卡）：空心青色数字从 0000 数到 8000，底部章节地图随之点亮；
 * 结束后横向遮挡条依次向右退开，露出首屏。
 */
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
        }, 300)
      },
    })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const progress = count / TARGET
  const digits = String(count).padStart(4, '0')

  return (
    <div className="fixed inset-0 z-[110] overflow-hidden" aria-hidden>
      <div className="cc-bars">
        {Array.from({ length: BARS }).map((_, i) => (
          <motion.i
            key={i}
            initial={{ scaleX: 1 }}
            animate={leaving ? { scaleX: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE_IN_OUT, delay: 0.25 + i * 0.045 }}
            onAnimationComplete={() => {
              if (leaving && i === BARS - 1) onDone()
            }}
          />
        ))}
      </div>

      <motion.div
        className="absolute inset-0 flex flex-col justify-center"
        animate={leaving ? { opacity: 0, x: -40 } : undefined}
        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      >
        <div className="shell flex flex-col gap-8 md:flex-row md:items-center md:gap-[4vw]">
          <div className="cc-num font-mono font-semibold leading-[0.8] tabular-nums" style={{ fontSize: 'min(24vw, 34vh)' }}>
            {digits}
          </div>
          <div className="max-w-[40rem]">
            <p className="eyebrow font-bold" style={{ color: 'var(--ai)' }}>
              AI 深度研究与实践 · 小时
            </p>
            <p className="mt-4 font-serif-cn font-black leading-[1.12]" style={{ fontSize: 'clamp(2rem, 4.6vw, 4.4rem)' }}>
              {siteMeta.name}的 AI 跃迁
            </p>
            <p className="mt-5 text-[0.95rem] leading-[1.7] md:text-lg" style={{ color: 'var(--dim)' }}>
              <span style={{ color: 'var(--hu)' }}>带走：</span>
              {heroConfig.title}
            </p>
          </div>
        </div>

        {/* 章节地图 */}
        <div className="shell absolute inset-x-0 bottom-[8vh] flex gap-1.5">
          {CHAPTERS.map((c, i) => {
            const f = Math.min(1, Math.max(0, progress * CHAPTERS.length - i))
            const now = f > 0 && f < 1
            return (
              <div key={c} className="flex min-w-0 flex-1 flex-col gap-2.5">
                <i className="relative block h-[3px] overflow-hidden" style={{ background: 'color-mix(in srgb, var(--line-2) 55%, transparent)' }}>
                  <span
                    className="absolute inset-0 origin-left"
                    style={{
                      transform: `scaleX(${f})`,
                      background: now ? 'var(--ai)' : 'color-mix(in srgb, var(--fg) 50%, transparent)',
                      boxShadow: now ? '0 0 12px var(--ai)' : undefined,
                    }}
                  />
                </i>
                <span className="hidden font-mono text-[0.7rem] font-bold sm:block" style={{ color: f > 0 ? 'var(--ai)' : 'var(--faint)' }}>
                  {String(i).padStart(2, '0')}
                </span>
                <span className="hidden truncate text-[0.72rem] sm:block" style={{ color: f >= 1 ? 'var(--fg)' : 'var(--faint)' }}>
                  {c}
                </span>
              </div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
