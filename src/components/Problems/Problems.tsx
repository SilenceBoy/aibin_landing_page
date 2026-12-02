import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { problemConfig } from '../../content/homeContent.js'
import { useReducedMotion } from '../../lib/hooks'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

function Typed({ text, start, delay }: { text: string; start: boolean; delay: number }) {
  const reduced = useReducedMotion()
  const [n, setN] = useState(reduced ? text.length : 0)
  useEffect(() => {
    if (reduced) {
      setN(text.length)
      return
    }
    if (!start) return
    let i = 0
    let timer = 0
    const tick = () => {
      i += 1
      setN(i)
      if (i < text.length) timer = window.setTimeout(tick, 34 + Math.random() * 40)
    }
    timer = window.setTimeout(tick, delay)
    return () => clearTimeout(timer)
  }, [start, text, delay, reduced])
  const typing = n < text.length
  return (
    <span>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.slice(0, n)}
        {start && typing && <span className="caret" />}
        <span style={{ opacity: 0 }}>{text.slice(n)}</span>
      </span>
    </span>
  )
}

export default function Problems() {
  const gridRef = useRef<HTMLDivElement>(null)
  const inView = useInView(gridRef, { once: true, margin: '0px 0px -20% 0px' })

  return (
    <section id="problems" className="relative py-24 md:py-36" aria-labelledby="problems-title">
      <div className="shell">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <SectionLabel index="02" zh="解决问题" en="Problems" />
            <RevealLines
              lines={['我能帮你把 AI', '用到真实场景里']}
              className="mt-8 font-serif-cn font-bold leading-[1.18] text-[2.2rem] sm:text-[3rem] md:text-[3.8rem] lg:text-[4.4rem]"
            />
            <h2 id="problems-title" className="sr-only">
              {problemConfig.title}
            </h2>
          </div>
          <FadeIn className="md:col-span-4 md:pb-3" delay={0.2}>
            <p className="leading-[1.9]" style={{ color: 'var(--dim)' }}>
              {problemConfig.description}
            </p>
          </FadeIn>
        </div>

        <div ref={gridRef} className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 md:gap-5">
          {problemConfig.items.map((item, i) => (
            <FadeIn key={item.title} delay={i * 0.08} y={30} className="h-full">
              <article
                className="fr fr-hover spotlight group flex h-full flex-col p-7 md:p-9"
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
                  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="eyebrow font-bold" style={{ color: 'var(--ai)' }}>
                    Q.0{i + 1}
                  </span>
                  <span className="chip chip-ai">{item.tag}</span>
                </div>
                <h3 className="mt-8 font-serif-cn text-[1.45rem] font-bold leading-[1.45] md:mt-10 md:text-[1.85rem]">
                  {item.title}
                </h3>
                <div className="mt-8 flex gap-3 border-t border-dashed pt-6 md:mt-9" style={{ borderColor: 'var(--line-2)' }}>
                  <span className="who-dot mt-[0.55em] h-2.5 w-2.5 flex-none rounded-full" style={{ background: 'var(--hu)' }} aria-hidden />
                  <p className="min-h-[3.4em] text-[0.98rem] leading-[1.8]" style={{ color: 'var(--hu-ink)' }}>
                    <Typed text={item.description} start={inView} delay={400 + i * 550} />
                  </p>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
