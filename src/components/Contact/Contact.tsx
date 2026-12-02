import { useState } from 'react'
import { contactConfig, siteMeta, socialConfig } from '../../content/homeContent.js'
import type { QrKind } from '../../content/homeContent'
import { Magnetic } from '../ui/Magnetic'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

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
      <div className="shell relative">
        <SectionLabel index="08" zh="联系我" en="Contact" />

        {/* 右侧留给背景粒子聚成的「✓」（课件结束页） */}
        <div className="relative mt-10 md:mt-14 lg:min-h-[52svh] lg:max-w-[58%]">
          <RevealLines
            as="h2"
            lines={contactConfig.titleLines.map((l, i) =>
              i === contactConfig.titleLines.length - 1 ? <span className="outline-text hu">{l}</span> : l,
            )}
            className="font-serif-cn font-black leading-[1.14] text-[2.5rem] sm:text-[3.4rem] md:text-[4.4rem] xl:text-[5.4rem]"
          />
          <FadeIn delay={0.2}>
            <p className="mt-8 max-w-[36rem] leading-[1.95]" style={{ color: 'var(--dim)' }}>
              {contactConfig.description}
            </p>
          </FadeIn>
          <FadeIn delay={0.3} className="mt-10 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.3}>
              <a
                href={contactConfig.primaryButtonLink}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="预约"
                className="pill pill-hu h-[3.6rem] px-8 text-[1.05rem]"
              >
                <span className="font-serif-cn font-bold">{contactConfig.primaryButtonText}</span>
                <span aria-hidden>↗</span>
              </a>
            </Magnetic>
            <a href={`mailto:${email}`} className="pill pill-ghost h-[3.6rem] px-6">
              发邮件
            </a>
          </FadeIn>
        </div>

        <div className="mt-20 grid gap-4 md:mt-24 md:grid-cols-3 md:gap-5">
          <div className="fr flex flex-col justify-between gap-6 p-6 md:p-7">
            <p className="eyebrow">邮箱 · Email</p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <a href={`mailto:${email}`} className="link-underline break-all text-[1.05rem] md:text-lg">
                {email}
              </a>
              <button type="button" onClick={copy} className="chip chip-ai" aria-live="polite">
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
              className="fr fr-hover group flex flex-col justify-between gap-6 p-6 text-left md:p-7"
            >
              <p className="eyebrow">{socialConfig[k].label}</p>
              <div className="flex items-center justify-between gap-3">
                <span className="font-serif-cn text-[1.15rem] md:text-xl">{socialConfig[k].name}</span>
                <span className="text-sm transition-transform duration-500 group-hover:translate-x-1" style={{ color: 'var(--ai)' }}>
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
