/**
 * 首屏人像：圆形头像是琥珀色的「太阳」，青色轨道绕着它转（课件第 24 页「你」）。
 * 尺寸随所在舞台自适应：
 *   大屏：头像 + 姓名 + 四个能力标签；
 *   平板：头像 + 能力标签（舞台较矮时不显示姓名）；
 *   手机：只保留头像。
 */
import { motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import avatar from '../../assets/optimized/avatar.webp'
import { introConfig, siteMeta } from '../../content/homeContent.js'
import { EASE_OUT_EXPO } from '../../lib/hooks'

interface HeroNucleusProps {
  /** 头像元素：Hero 以它为中心绘制轨道 */
  anchorRef: RefObject<HTMLDivElement | null>
  play: boolean
  /** 头像尺寸或位置变化后通知 Hero 重新定位轨道 */
  onLayout?: () => void
}

const SPOTS = [
  { left: '0%', top: '14%' },
  { right: '0%', top: '24%' },
  { left: '2%', top: '68%' },
  { right: '2%', top: '76%' },
]

export default function HeroNucleus({ anchorRef, play, onLayout }: HeroNucleusProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })

  useLayoutEffect(() => {
    const el = boxRef.current!
    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const showName = box.h >= 330
  const showTags = box.w >= 500 && box.h >= 240
  const D = Math.round(Math.max(64, Math.min(210, box.w * 0.42, showName ? box.h * 0.48 : box.h * 0.66)))
  // 有姓名时头像略偏上，给下方姓名留位置
  const cy = showName ? 0.44 : 0.5

  useEffect(() => {
    if (box.w > 0) onLayout?.()
  }, [box.w, box.h, D, cy, onLayout])

  return (
    <div ref={boxRef} className="relative h-full w-full">
      {box.w > 0 && (
        <>
          <motion.div
            ref={anchorRef}
            className="absolute"
            style={{ width: D, height: D, left: `calc(50% - ${D / 2}px)`, top: `calc(${cy * 100}% - ${D / 2}px)` }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={play ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay: 0.2 }}
          >
            <span
              className="spin-slow absolute rounded-full border border-dashed"
              style={{ inset: -Math.round(D * 0.08), borderColor: 'var(--hu-line)' }}
            />
            <img
              src={avatar}
              alt={`${siteMeta.name}，${siteMeta.role}`}
              width={D}
              height={D}
              className="h-full w-full rounded-full object-cover"
              style={{ boxShadow: '0 0 0 2px var(--hu), 0 0 0 9px var(--hu-dim), 0 0 90px -6px var(--hu)' }}
            />
          </motion.div>

          {showName && (
            <motion.div
              className="absolute left-0 right-0 text-center"
              style={{ top: `calc(${cy * 100}% + ${D / 2 + Math.round(D * 0.16)}px)` }}
              initial={{ opacity: 0, y: 12 }}
              animate={play ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: 0.6 }}
            >
              <p className="font-serif-cn text-2xl font-black">{siteMeta.name}</p>
              <p className="eyebrow mt-1.5 normal-case tracking-[0.1em]">{siteMeta.background}</p>
            </motion.div>
          )}

          {showTags &&
            introConfig.tags.map((t, i) => (
              <motion.span
                key={t}
                className="chip chip-ai absolute"
                style={SPOTS[i % SPOTS.length]}
                initial={{ opacity: 0 }}
                animate={play ? { opacity: 1 } : undefined}
                transition={{ duration: 0.8, delay: 0.9 + i * 0.12 }}
              >
                <span className="h-1.5 w-1.5 rotate-45 border" style={{ borderColor: 'var(--ai)' }} aria-hidden />
                {t}
              </motion.span>
            ))}
        </>
      )}
    </div>
  )
}
