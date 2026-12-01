import { useState } from 'react'
import { contactConfig, siteMeta, socialConfig } from '../../content/homeContent.js'
import type { QrKind } from '../../content/homeContent'
import { Magnetic } from '../ui/Magnetic'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

function BigOrbits() {
  return (
    <svg viewBox="0 0 800 800" className="h-full w-full overflow-visible" aria-hidden>
      <g style={{ transformOrigin: '400px 400px' }} className="spin-slower">
        <ellipse cx="400" cy="400" rx="390" ry="150" fill="none" stroke="var(--line)" transform="rotate(-18 400 400)" />
        <circle r="3" fill="var(--ember)" className="electron">
          <animateMotion dur="26s" repeatCount="indefinite" path="M 10,400 a 390,150 0 1,0 780,0 a 390,150 0 1,0 -780,0" rotate="0" />
        </circle>
      </g>
      <g style={{ transformOrigin: '400px 400px' }} className="spin-slow">
        <ellipse cx="400" cy="400" rx="300" ry="110" fill="none" stroke="var(--line)" strokeDasharray="2 8" transform="rotate(24 400 400)" />
      </g>
      <ellipse cx="400" cy="400" rx="210" ry="80" fill="none" stroke="rgb(234 180 92 / 0.16)" transform="rotate(-40 400 400)" />
      <g transform="rotate(-40 400 400)">
        <circle r="2.4" fill="var(--ember-hot)">
          <animateMotion dur="9s" repeatCount="indefinite" path="M 190,400 a 210,80 0 1,0 420,0 a 210,80 0 1,0 -420,0" />
        </circle>
      </g>
    </svg>
  )
}

export default function Contact({ onOpenQr }: { onOpenQr: (kind: QrKind) => void }) {
  const [copied, setCopied] = useState(false)
  const email = siteMeta.email

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <section id="contact" className="relative overflow-hidden py-28 md:py-44" aria-label={contactConfig.title}>
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: 'radial-gradient(60% 50% at 72% 55%, rgb(234 180 92 / 0.12), transparent 70%)' }}
      />
      <div className="shell relative">
        <SectionLabel index="08" zh="联系我" en="Contact" />

        <div className="relative mt-10 grid gap-14 md:mt-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <RevealLines
              as="h2"
              lines={contactConfig.titleLines}
              className="font-serif-cn font-semibold leading-[1.16] text-[2.5rem] sm:text-[3.4rem] md:text-[4.6rem] xl:text-[5.6rem]"
            />
            <FadeIn delay={0.2}>
              <p className="mt-8 max-w-[36rem] leading-[1.95]" style={{ color: 'var(--dim)' }}>
                {contactConfig.description}
              </p>
            </FadeIn>
          </div>

          <div className="relative flex items-center justify-center lg:col-span-5">
            <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[150%] max-w-[760px] -translate-x-1/2 -translate-y-1/2 lg:w-[170%]">
              <BigOrbits />
            </div>
            <FadeIn delay={0.3}>
              <Magnetic strength={0.4}>
                <a
                  href={contactConfig.primaryButtonLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="预约"
                  className="group relative grid h-48 w-48 place-items-center rounded-full text-center md:h-60 md:w-60"
                  style={{ background: 'var(--ember)', color: 'var(--ink)', boxShadow: '0 0 80px -10px rgb(234 180 92 / 0.55)' }}
                >
                  <span className="absolute inset-0 rounded-full transition-transform duration-700 group-hover:scale-110" style={{ border: '1px solid rgb(234 180 92 / 0.4)' }} />
                  <span>
                    <span className="block font-serif-cn text-xl font-semibold md:text-2xl">预约 15 分钟</span>
                    <span className="mt-1 block text-sm">和我聊聊 ↗</span>
                  </span>
                </a>
              </Magnetic>
            </FadeIn>
          </div>
        </div>

        <div className="mt-20 grid gap-px overflow-hidden rounded-2xl border md:mt-28 md:grid-cols-3" style={{ borderColor: 'var(--line)', background: 'var(--line)' }}>
          <div className="flex flex-col justify-between gap-6 p-6 md:p-8" style={{ background: 'var(--bg)' }}>
            <p className="eyebrow">邮箱 · Email</p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <a href={`mailto:${email}`} className="link-underline break-all text-[1.05rem] md:text-lg">
                {email}
              </a>
              <button type="button" onClick={copy} className="chip transition-colors hover:border-current" aria-live="polite">
                {copied ? '已复制 ✓' : '复制'}
              </button>
            </div>
          </div>
          {(['gzh', 'xhs'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onOpenQr(k)}
              data-cursor="扫码"
              className="group flex flex-col justify-between gap-6 p-6 text-left transition-colors md:p-8"
              style={{ background: 'var(--bg)' }}
            >
              <p className="eyebrow">{socialConfig[k].label}</p>
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif-cn text-[1.15rem] md:text-xl">{socialConfig[k].name}</span>
                <span className="text-sm transition-transform duration-500 group-hover:translate-x-1" style={{ color: 'var(--accent)' }}>
                  扫码关注 →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
