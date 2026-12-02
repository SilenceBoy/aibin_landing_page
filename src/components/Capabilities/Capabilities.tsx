import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { capabilityConfig } from '../../content/homeContent.js'
import { EASE_OUT_EXPO, useMediaQuery, useReducedMotion } from '../../lib/hooks'
import { GlyphField } from '../../lib/glyphField'
import { useTheme } from '../../lib/theme'
import { CountUp } from '../ui/CountUp'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

const GLYPH_NOTES: Record<string, string> = {
  思: 'sī · think',
  造: 'zào · build',
  传: 'chuán · spread',
  象: 'xiàng · image',
}

export default function Capabilities() {
  const items = capabilityConfig.items
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<GlyphField | null>(null)
  const stepRefs = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const desktop = useMediaQuery('(min-width: 1024px)')
  const theme = useTheme()
  const themeRef = useRef(theme)
  themeRef.current = theme

  useEffect(() => {
    const canvas = canvasRef.current!
    const engine = new GlyphField(canvas, {
      chars: items.map((i) => i.glyph),
      fontFamily: '"Noto Serif SC", "Songti SC", "STSong", serif',
      count: window.innerWidth >= 1024 ? 3400 : 1600,
      reduced,
      theme: themeRef.current,
    })
    engineRef.current = engine
    let disposed = false
    engine.init().then(() => {
      if (!disposed) engine.setIndex(0)
    })

    const ro = new ResizeObserver(() => engine.resize())
    ro.observe(canvas)
    // 思源宋体异步到达后，用真正的字形重新采样
    const onFonts = () => engine.resample()
    document.fonts?.addEventListener('loadingdone', onFonts)
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? engine.start() : engine.stop()))
    io.observe(canvas)

    return () => {
      disposed = true
      document.fonts?.removeEventListener('loadingdone', onFonts)
      ro.disconnect()
      io.disconnect()
      engine.destroy()
      engineRef.current = null
    }
  }, [items, reduced])

  useEffect(() => {
    engineRef.current?.setIndex(active)
  }, [active])

  useEffect(() => {
    engineRef.current?.setTheme(theme)
  }, [theme])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { rootMargin: desktop ? '-48% 0px -48% 0px' : '-62% 0px -30% 0px' },
    )
    stepRefs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [desktop])

  const current = items[active]

  return (
    <section id="capabilities" className="relative pt-24 md:pt-36" aria-labelledby="capabilities-title">
      <div className="shell">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <SectionLabel index="03" zh="能力模块" en="Capabilities" />
            <RevealLines
              lines={['思 · 造 · 传 · 象', capabilityConfig.title]}
              className="mt-8 font-serif-cn font-bold leading-[1.18] text-[2.2rem] sm:text-[3rem] md:text-[3.8rem] lg:text-[4.4rem]"
            />
            <h2 id="capabilities-title" className="sr-only">
              {capabilityConfig.title}
            </h2>
          </div>
          <FadeIn className="md:col-span-4 md:pb-3" delay={0.2}>
            <p className="leading-[1.9]" style={{ color: 'var(--dim)' }}>
              {capabilityConfig.description}
            </p>
          </FadeIn>
        </div>

        <div className="relative mt-10 lg:mt-0 lg:grid lg:grid-cols-12 lg:gap-12">
          {/* 粘性的粒子字形舞台 */}
          <div
            ref={stageRef}
            className="sticky top-0 z-10 -mx-[var(--gutter)] h-[48svh] bg-[linear-gradient(180deg,var(--bg)_86%,transparent)] px-[var(--gutter)] lg:col-span-6 lg:mx-0 lg:h-[100svh] lg:self-start lg:bg-none lg:px-0"
          >
            <div className="relative flex h-full items-center justify-center pb-6 pt-16 lg:py-[12svh]">
              <div className="relative h-full w-full max-w-[640px]">
                <canvas
                  ref={canvasRef}
                  className="absolute inset-0 h-full w-full"
                  aria-hidden
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    engineRef.current?.setPointer(e.clientX - r.left, e.clientY - r.top)
                  }}
                  onPointerLeave={() => engineRef.current?.setPointer(null, null)}
                />
                {/* 取景框角标 */}
                {['left-0 top-0 border-l border-t', 'right-0 top-0 border-r border-t', 'left-0 bottom-0 border-l border-b', 'right-0 bottom-0 border-r border-b'].map((c) => (
                  <span key={c} className={`pointer-events-none absolute h-4 w-4 ${c}`} style={{ borderColor: 'var(--ai)' }} />
                ))}
                <div className="pointer-events-none absolute left-4 top-3 eyebrow lg:left-5 lg:top-4">
                  <span className="font-bold" style={{ color: 'var(--ai)' }}>0{active + 1}</span> / 0{items.length}
                </div>
                <motion.div
                  key={current.glyph}
                  className="pointer-events-none absolute right-4 top-3 eyebrow normal-case lg:right-5 lg:top-4"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                >
                  {GLYPH_NOTES[current.glyph] ?? current.glyph}
                </motion.div>
                <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex gap-1.5 lg:bottom-4 lg:left-5 lg:right-5">
                  {items.map((it, i) => (
                    <span key={it.glyph} className="relative h-px flex-1 overflow-hidden" style={{ background: 'var(--line)' }}>
                      <span
                        className="absolute inset-0 origin-left transition-transform duration-700"
                        style={{ background: 'var(--accent)', transform: `scaleX(${i <= active ? 1 : 0})` }}
                      />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 滚动的能力章节 */}
          <div className="relative lg:col-span-6">
            {items.map((item, i) => (
              <article
                key={item.title}
                ref={(el) => {
                  stepRefs.current[i] = el
                }}
                data-index={i}
                className="flex min-h-[72svh] flex-col justify-center py-14 transition-opacity duration-700 lg:min-h-[100svh] lg:py-0"
                style={{ opacity: i === active ? 1 : 0.22 }}
              >
                <div className="flex items-center gap-3 eyebrow">
                  <span className="font-bold" style={{ color: 'var(--ai)' }}>能力 0{i + 1}</span>
                  <span className="h-px w-8" style={{ background: 'var(--line)' }} />
                  <span>{item.metric}</span>
                </div>
                <h3 className="mt-6 font-serif-cn text-[1.85rem] font-bold leading-[1.3] md:text-[2.5rem]">
                  {item.title}
                </h3>
                <p className="mt-5 max-w-[34rem] leading-[1.95]" style={{ color: 'var(--dim)' }}>
                  {item.description}
                </p>

                <div className="mt-9 flex flex-wrap gap-x-10 gap-y-6 border-t pt-7" style={{ borderColor: 'var(--line)' }}>
                  {item.metrics.map((m) => (
                    <div key={m.label}>
                      <CountUp value={m.value} className="font-display text-[2.6rem] leading-none md:text-[3.2rem]" />
                      <p className="mt-2 text-xs" style={{ color: 'var(--dim)' }}>
                        {m.label}
                      </p>
                    </div>
                  ))}
                </div>

                <ul className="mt-8 space-y-2.5">
                  {item.bulletPoints.map((b) => (
                    <li key={b} className="flex gap-3 text-[0.95rem] leading-[1.8]" style={{ color: 'var(--dim)' }}>
                      <span className="mt-[0.62em] h-2 w-2 flex-none rotate-45 border" style={{ borderColor: 'var(--ai)' }} />
                      {b}
                    </li>
                  ))}
                </ul>

                {item.buttonLink && (
                  <a
                    href={item.buttonLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline mt-8 w-fit text-sm"
                    style={{ color: 'var(--fg)' }}
                  >
                    {item.buttonText} ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
