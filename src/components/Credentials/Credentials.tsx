import { motion } from 'framer-motion'
import { credentialsConfig } from '../../content/homeContent.js'
import { EASE_OUT_EXPO } from '../../lib/hooks'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

function RotatingSeal({ count }: { count: number }) {
  const text = 'PMP · AI AGENT · AIGC · PROMPT ENGINEER · AI CODING · '
  return (
    <div className="relative grid h-40 w-40 place-items-center md:h-48 md:w-48">
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <path id="seal-path" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
        </defs>
        <text fill="currentColor" style={{ fontFamily: 'var(--font-mono)', fontSize: 11.2, letterSpacing: '0.18em' }}>
          <textPath href="#seal-path">{text}</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle cx="100" cy="100" r="64" fill="none" stroke="var(--line)" />
        <circle cx="100" cy="100" r="96" fill="none" stroke="var(--line)" strokeDasharray="1 5" />
      </svg>
      <div className="text-center">
        <span className="font-display block text-6xl leading-none" style={{ color: 'var(--ai)', textShadow: '0 0 30px color-mix(in srgb, var(--ai) 40%, transparent)' }}>
          {count}
        </span>
        <span className="mt-1 block text-xs" style={{ color: 'var(--dim)' }}>
          项专业认证
        </span>
      </div>
    </div>
  )
}

export default function Credentials() {
  const { background, items } = credentialsConfig
  return (
    <section id="credentials" className="relative pb-24 md:pb-40" aria-labelledby="credentials-title">
      <div className="shell">
        <div className="grid gap-14 border-t pt-20 md:grid-cols-12 md:gap-10 md:pt-28" style={{ borderColor: 'var(--line)' }}>
          <div className="md:col-span-5">
            <SectionLabel index="06" zh={credentialsConfig.title} en="Credentials" />
            <RevealLines
              lines={['被大厂与第三方', '验证过的能力']}
              className="mt-8 font-serif-cn font-bold leading-[1.22] text-[2rem] sm:text-[2.6rem] md:text-[2.8rem] xl:text-[3.4rem]"
            />
            <h2 id="credentials-title" className="sr-only">
              {credentialsConfig.title}
            </h2>

            <FadeIn delay={0.15} className="mt-10">
              <div className="fr fr-hu p-7 md:p-8">
                <p className="eyebrow font-bold" style={{ color: 'var(--hu)' }}>
                  {background.label}
                </p>
                <p className="mt-4 font-serif-cn text-[1.5rem] font-bold leading-[1.4] md:text-[1.75rem]">{background.title}</p>
                <p className="mt-3 text-sm leading-[1.9]" style={{ color: 'var(--dim)' }}>
                  {background.description}
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.25} className="mt-10 hidden md:block">
              <RotatingSeal count={items.length} />
            </FadeIn>
          </div>

          <div className="md:col-span-7 md:pt-2">
            <p className="eyebrow">{credentialsConfig.description}</p>
            <ol className="mt-6 border-t" style={{ borderColor: 'var(--line)' }}>
              {items.map((c, i) => (
                  <motion.li
                    key={c.name}
                    className="cert-row relative grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 border-b py-7 md:grid-cols-[3rem_1fr_auto] md:py-8"
                    style={{ borderColor: 'var(--line)' }}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                    transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: i * 0.06 }}
                  >
                    <span className="font-mono text-xs md:pt-1.5" style={{ color: 'var(--faint)' }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="eyebrow font-bold normal-case tracking-[0.16em]" style={{ color: 'var(--ai)' }}>
                        {c.tag}
                      </p>
                      <p className="cert-name mt-2 font-serif-cn text-[1.2rem] font-bold leading-[1.5] md:text-[1.4rem]">{c.name}</p>
                      <p className="mt-2 text-sm leading-[1.85]" style={{ color: 'var(--dim)' }}>
                        {c.description}
                      </p>
                    </div>
                    <span
                      className="cert-seal hidden h-14 w-14 place-items-center self-center rounded-full border text-[0.62rem] font-mono tracking-[0.1em] md:grid"
                      style={{ borderColor: 'var(--ai-line)', color: 'var(--ai)', boxShadow: '0 0 24px -6px var(--ai)' }}
                      aria-hidden
                    >
                      认证
                    </span>
                  </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
