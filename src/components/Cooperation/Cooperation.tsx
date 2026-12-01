import { motion } from 'framer-motion'
import { audienceConfig, cooperationConfig } from '../../content/homeContent.js'
import { EASE_OUT_EXPO } from '../../lib/hooks'
import { handleAnchorClick } from '../../lib/scroll'
import { OrbitEmblem } from '../ui/OrbitEmblem'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

const OFFSETS = ['md:mt-36', 'md:mt-[4.5rem]', 'md:mt-0']

export default function Cooperation() {
  return (
    <section id="cooperation" className="relative pb-24 md:pb-40" aria-labelledby="cooperation-title">
      <div className="shell">
        <div className="grid gap-8 border-t pt-20 md:grid-cols-12 md:items-end md:pt-28" style={{ borderColor: 'var(--line)' }}>
          <div className="md:col-span-8">
            <SectionLabel index="07" zh="合作方式" en="Work with me" />
            <RevealLines
              lines={['你可以这样', '和我合作']}
              className="mt-8 font-serif-cn font-semibold leading-[1.18] text-[2.2rem] sm:text-[3rem] md:text-[3.8rem] lg:text-[4.4rem]"
            />
            <h2 id="cooperation-title" className="sr-only">
              {cooperationConfig.title}
            </h2>
          </div>
          <FadeIn className="md:col-span-4 md:pb-3" delay={0.2}>
            <p className="leading-[1.9]" style={{ color: 'var(--dim)' }}>
              {cooperationConfig.description}
            </p>
          </FadeIn>
        </div>

        <div className="relative mt-14 grid gap-5 md:mt-20 md:grid-cols-3 md:gap-6">
          {/* 跃迁路径：一条向右上方攀升的虚线 */}
          <svg className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" preserveAspectRatio="none" viewBox="0 0 300 100" aria-hidden>
            <path d="M 0 40 L 100 40 L 100 22 L 200 22 L 200 4 L 300 4" fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />
          </svg>

          {cooperationConfig.items.map((item, i) => {
            const top = i === cooperationConfig.items.length - 1
            const isExternal = item.buttonLink.startsWith('http')
            return (
              <motion.article
                key={item.title}
                className={`relative flex flex-col rounded-[1.5rem] border p-7 md:p-8 ${OFFSETS[i]} ${top ? 'coop-top' : ''}`}
                style={{ borderColor: 'var(--line)', background: 'var(--bg)', color: 'var(--fg)' }}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: i * 0.12 }}
                whileHover={{ y: -6 }}
              >
                <div className="flex items-start justify-between">
                  <OrbitEmblem level={i + 1} />
                  <div className="text-right">
                    <p className="eyebrow">能级 0{i + 1}</p>
                    <p className="mt-1 text-sm" style={{ color: 'var(--accent)' }}>
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <h3 className="mt-8 font-serif-cn text-[1.55rem] font-semibold leading-[1.35] md:text-[1.75rem]">{item.title}</h3>
                <p className="mt-4 text-[0.95rem] leading-[1.9]" style={{ color: 'var(--dim)' }}>
                  {item.description}
                </p>
                <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--line)' }}>
                  <p className="eyebrow">适合</p>
                  <p className="mt-2 text-[0.95rem] leading-[1.8]">{item.suitableFor}</p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {item.scenarios.map((s) => (
                    <span key={s} className="chip">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-auto pt-8">
                  <a
                    href={item.buttonLink}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    onClick={(e) => handleAnchorClick(e, item.buttonLink)}
                    className={`pill ${top ? 'pill-solid' : 'pill-ghost'} w-full justify-between`}
                  >
                    {item.buttonText}
                    <span aria-hidden>{isExternal ? '↗' : '→'}</span>
                  </a>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* 适合人群 */}
        <div className="mt-24 md:mt-32">
          <FadeIn>
            <h3 className="font-serif-cn text-[1.5rem] font-semibold md:text-[2rem]">{audienceConfig.title}</h3>
          </FadeIn>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4" style={{ borderColor: 'var(--line)', background: 'var(--line)' }}>
            {audienceConfig.items.map((a, i) => (
              <div key={a.title} className="p-6 md:p-7" style={{ background: 'var(--bg)' }}>
                <FadeIn delay={i * 0.07}>
                  <span className="font-display text-4xl leading-none" style={{ color: 'var(--accent)' }}>
                    0{i + 1}
                  </span>
                  <p className="mt-6 font-medium">{a.title}</p>
                  <p className="mt-2 text-sm leading-[1.85]" style={{ color: 'var(--dim)' }}>
                    {a.description}
                  </p>
                </FadeIn>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
