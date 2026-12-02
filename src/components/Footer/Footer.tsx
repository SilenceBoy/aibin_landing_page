import { motion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { navigationItems, siteLinks, siteMeta, socialConfig } from '../../content/homeContent.js'
import type { QrKind } from '../../content/homeContent'
import { useReducedMotion } from '../../lib/hooks'
import { handleAnchorClick } from '../../lib/scroll'

function BeijingClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const time = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now)
  return (
    <span className="tabular-nums">
      北京时间 {time}
    </span>
  )
}

export default function Footer({ onOpenQr }: { onOpenQr: (kind: QrKind) => void }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const wordY = useTransform(scrollYProgress, [0, 1], ['40%', '0%'])

  return (
    <footer ref={ref} id="footer" className="relative overflow-hidden border-t pt-20 md:pt-28" style={{ borderColor: 'var(--line)' }}>
      <div className="shell grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-serif-cn text-2xl">{siteMeta.tagline}。</p>
          <p className="mt-4 text-sm" style={{ color: 'var(--dim)' }}>
            {siteMeta.name} · {siteMeta.role}
          </p>
        </div>
        <nav className="md:col-span-2" aria-label="页脚导航">
          <p className="eyebrow">导航</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {navigationItems.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={(e) => handleAnchorClick(e, n.href)} className="link-underline" style={{ color: 'var(--dim)' }}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow">我的站点</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {siteLinks.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline" style={{ color: 'var(--dim)' }}>
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow">关注</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {(['gzh', 'xhs'] as const).map((k) => (
              <li key={k}>
                <button type="button" onClick={() => onOpenQr(k)} className="link-underline text-left" style={{ color: 'var(--dim)' }}>
                  {socialConfig[k].label} · {socialConfig[k].name}
                </button>
              </li>
            ))}
            <li>
              <a href={`mailto:${siteMeta.email}`} className="link-underline" style={{ color: 'var(--dim)' }}>
                邮箱
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="shell mt-16 flex flex-wrap items-center justify-between gap-4 border-t py-6 text-xs md:mt-24" style={{ borderColor: 'var(--line)', color: 'var(--faint)' }}>
        <span>© {new Date().getFullYear()} {siteMeta.name}. 保留所有权利。</span>
        <BeijingClock />
        <a href="#top" onClick={(e) => handleAnchorClick(e, '#top')} className="link-underline">
          回到顶部 ↑
        </a>
      </div>

      {/* 巨幅署名 */}
      <div className="pointer-events-none relative h-[25vw] select-none overflow-hidden" aria-hidden>
        <motion.p
          className="absolute inset-x-0 top-0 text-center font-serif-cn font-bold leading-[0.9]"
          style={{
            y: reduced ? 0 : wordY,
            fontSize: '29vw',
            background: 'linear-gradient(180deg, color-mix(in srgb, var(--fg) 16%, transparent), transparent 72%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          Bin哥
        </motion.p>
      </div>
    </footer>
  )
}
