import { motion } from 'framer-motion'
import { metricsConfig } from '../../content/homeContent.js'
import { EASE_OUT_EXPO } from '../../lib/hooks'
import { CountUp } from '../ui/CountUp'
import { OrbitEmblem } from '../ui/OrbitEmblem'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

/**
 * 硬指标：三组工程时代的数据并排，经由「跃迁」节点，
 * 汇入一张发光的 AI 原生大卡片——从千万级交易系统到 AI 原生工作方式。
 */
export default function Leap() {
  const groups = metricsConfig.groups
  const engineering = groups.filter((g) => g.era !== 'AI')
  const ai = groups.find((g) => g.era === 'AI')

  return (
    <section id="proof" className="relative py-24 md:py-40" aria-labelledby="proof-title">
      <div className="shell">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <SectionLabel index="04" zh="硬指标" en="Proof of work" />
            <RevealLines
              lines={['从千万级交易系统，', '到 AI 原生工作方式']}
              className="mt-8 font-serif-cn font-semibold leading-[1.18] text-[2rem] sm:text-[2.8rem] md:text-[3.4rem] lg:text-[4rem]"
            />
            <h2 id="proof-title" className="sr-only">
              {metricsConfig.title}
            </h2>
          </div>
          <FadeIn className="md:col-span-4 md:pb-3" delay={0.2}>
            <p className="leading-[1.9]" style={{ color: 'var(--dim)' }}>
              {metricsConfig.description}
            </p>
          </FadeIn>
        </div>

        {/* 工程时代 */}
        <FadeIn className="mt-16 flex items-center justify-between eyebrow md:mt-24">
          <span>工程 · 规模化交付</span>
          <span>E1 — E{engineering.length}</span>
        </FadeIn>
        <div
          className="mt-4 grid gap-px overflow-hidden rounded-[1.25rem] border md:grid-cols-3"
          style={{ borderColor: 'var(--line)', background: 'var(--line)' }}
        >
          {engineering.map((g, i) => {
            const [lead, ...rest] = g.values
            return (
              <div key={g.title} style={{ background: 'var(--bg)' }}>
                <FadeIn delay={i * 0.1} y={30} className="flex h-full flex-col p-7 md:p-8 lg:p-10">
                  <div className="flex items-center justify-between eyebrow">
                    <span>
                      E{i + 1} · {g.context}
                    </span>
                    <span style={{ color: 'var(--accent)' }}>0{i + 1}</span>
                  </div>
                  <p className="mt-8 font-serif-cn text-lg md:mt-10">{g.title}</p>
                  <CountUp
                    value={lead.value}
                    duration={2.2}
                    className="mt-3 block font-display leading-[0.86] tracking-[-0.02em] text-[4.6rem] md:text-[3.8rem] lg:text-[5.8rem] xl:text-[7rem]"
                  />
                  <p className="mt-3 text-sm" style={{ color: 'var(--dim)' }}>
                    {lead.label}
                  </p>
                  <div className="mt-auto pt-10">
                    <div className="flex flex-wrap gap-x-8 gap-y-4 border-t pt-6" style={{ borderColor: 'var(--line)' }}>
                      {rest.map((v) => (
                        <div key={v.label}>
                          <CountUp value={v.value} className="font-display text-[2rem] leading-none md:text-[2.3rem]" />
                          <p className="mt-1.5 text-xs" style={{ color: 'var(--dim)' }}>
                            {v.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </FadeIn>
              </div>
            )
          })}
        </div>

        {/* 跃迁节点 */}
        <div className="flex flex-col items-center py-8 md:py-10" aria-hidden>
          <span className="h-12 w-px md:h-16" style={{ background: 'linear-gradient(180deg, transparent, var(--line))' }} />
          <FadeIn y={10}>
            <div className="relative grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full border" style={{ borderColor: 'var(--accent)' }}>
              <span className="absolute inset-[-7px] rounded-full border border-dashed spin-slow" style={{ borderColor: 'var(--line)' }} />
              <span className="font-serif-cn text-lg" style={{ color: 'var(--accent)' }}>
                跃迁
              </span>
            </div>
          </FadeIn>
          <span className="leap-rail h-16 w-px md:h-20" style={{ background: 'linear-gradient(180deg, var(--line), var(--accent))' }} />
        </div>

        {/* AI 原生 */}
        {ai && (
          <motion.div
            className="ai-card relative overflow-hidden rounded-[1.75rem] border p-7 sm:p-10 md:p-14"
            style={{ borderColor: 'var(--line)' }}
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '0px 0px -12% 0px' }}
            transition={{ duration: 1.2, ease: EASE_OUT_EXPO }}
          >
            <div className="grid gap-10 md:grid-cols-12 md:items-center">
              <div className="md:col-span-7">
                <div className="flex flex-wrap items-center gap-3 eyebrow">
                  <span style={{ color: 'var(--accent)' }}>E∞ · 04</span>
                  <span className="h-px w-8" style={{ background: 'var(--line)' }} />
                  <span className="normal-case tracking-[0.16em]" style={{ color: 'var(--fg)' }}>
                    {ai.title}
                  </span>
                </div>
                <CountUp
                  value={ai.values[0].value}
                  duration={2.4}
                  className="ai-number mt-8 block font-display leading-[0.84] tracking-[-0.02em] text-[6rem] sm:text-[8rem] md:text-[9rem] lg:text-[11.5rem]"
                />
                <p className="mt-4 font-serif-cn text-xl md:text-2xl" style={{ color: 'var(--accent)' }}>
                  {ai.values[0].label}
                </p>
                <div className="mt-10 flex flex-wrap items-end gap-x-12 gap-y-6">
                  {ai.values.slice(1).map((v) => (
                    <div key={v.label}>
                      <CountUp value={v.value} className="font-display text-[2.6rem] leading-none md:text-[3.2rem]" />
                      <p className="mt-2 text-xs" style={{ color: 'var(--dim)' }}>
                        {v.label}
                      </p>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2">
                    {ai.context.split('/').map((m) => (
                      <span key={m} className="chip">
                        {m.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="hidden justify-center md:col-span-5 md:flex" style={{ color: 'var(--fg)' }}>
                <OrbitEmblem level={3} size={340} className="opacity-80" />
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
