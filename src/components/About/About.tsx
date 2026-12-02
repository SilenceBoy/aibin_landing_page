import { useEffect, useMemo, useRef } from 'react'
import { introConfig } from '../../content/homeContent.js'
import { useReducedMotion } from '../../lib/hooks'
import { FadeIn, SectionLabel } from '../ui/Reveal'

/** 把自述切成单字，并标记哪些字属于强调片段 */
function splitStatement(text: string, highlights: string[]) {
  const marks = new Array(text.length).fill(false)
  for (const h of highlights) {
    let idx = text.indexOf(h)
    while (idx !== -1) {
      for (let i = idx; i < idx + h.length; i++) marks[i] = true
      idx = text.indexOf(h, idx + h.length)
    }
  }
  return Array.from(text).map((ch, i) => ({ ch, hl: marks[i] }))
}

export default function About() {
  const reduced = useReducedMotion()
  const textRef = useRef<HTMLParagraphElement>(null)
  const chars = useMemo(() => splitStatement(introConfig.statement, introConfig.highlights), [])

  // 随滚动逐字点亮（直接改 DOM，避免每帧触发 React 渲染）
  useEffect(() => {
    const el = textRef.current
    if (!el) return
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>('[data-c]'))
    if (reduced) {
      spans.forEach((s) => (s.style.opacity = '1'))
      return
    }
    let raf = 0
    let lastLit = -1
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const start = vh * 0.85
      const end = vh * 0.3
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.75)))
      const lit = p * spans.length
      if (Math.abs(lit - lastLit) < 0.2) return
      lastLit = lit
      spans.forEach((s, i) => {
        const v = Math.min(1, Math.max(0, lit - i + 1))
        s.style.opacity = String(0.16 + v * 0.84)
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduced])

  return (
    <section id="about" className="relative py-28 md:py-44" aria-labelledby="about-title">
      <div className="shell">
        <SectionLabel index="01" zh={introConfig.title} en="About" />
        <h2 id="about-title" className="sr-only">
          {introConfig.title}
        </h2>

        <p
          ref={textRef}
          className="mt-10 max-w-[68rem] font-serif-cn font-normal leading-[1.55] tracking-[0.01em] text-[1.65rem] sm:text-[2.1rem] md:mt-14 md:text-[2.9rem] lg:text-[3.35rem]"
        >
          {chars.map((c, i) => (
            <span
              key={i}
              data-c
              style={{
                opacity: reduced ? 1 : 0.16,
                color: c.hl ? 'var(--hu)' : undefined,
                transition: 'opacity 0.25s linear',
              }}
            >
              {c.ch}
            </span>
          ))}
        </p>

        <div className="mt-16 grid gap-10 border-t pt-10 md:mt-24 md:grid-cols-12 md:gap-8" style={{ borderColor: 'var(--line)' }}>
          <FadeIn className="md:col-span-5">
            <p className="eyebrow">What I do</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {introConfig.tags.map((t) => (
                <span key={t} className="chip chip-ai">
                  {t}
                </span>
              ))}
            </div>
          </FadeIn>
          <FadeIn className="md:col-span-7" delay={0.1}>
            <p className="text-[1rem] leading-[2] md:text-[1.06rem]" style={{ color: 'var(--dim)' }}>
              {introConfig.paragraphs[1]}
            </p>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
