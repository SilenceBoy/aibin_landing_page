import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import productImg from '../../assets/optimized/case-product-website.webp'
import knowledgeImg from '../../assets/optimized/case-knowledge-methodology.webp'
import contentImg from '../../assets/optimized/case-content-operations.webp'
import visualImg from '../../assets/optimized/case-commercial-visual.webp'
import { portfolioConfig } from '../../content/homeContent.js'
import type { PortfolioCategory, QrKind } from '../../content/homeContent'
import { EASE_OUT_EXPO, useFinePointer } from '../../lib/hooks'
import { handleAnchorClick } from '../../lib/scroll'
import { FadeIn, RevealLines, SectionLabel } from '../ui/Reveal'

const IMAGES: Record<PortfolioCategory['image'], string> = {
  product: productImg,
  knowledge: knowledgeImg,
  content: contentImg,
  visual: visualImg,
}

interface WorkProps {
  onOpenQr: (kind: QrKind) => void
}

function Row({
  cat,
  index,
  onOpenQr,
  onHover,
}: {
  cat: PortfolioCategory
  index: number
  onOpenQr: (kind: QrKind) => void
  onHover: (i: number | null) => void
}) {
  const main = cat.items[0]
  const extra = cat.items[1]
  const isExternal = cat.buttonLink.startsWith('http')
  const cursorLabel = cat.qr ? '扫码' : isExternal ? '打开' : '联系'

  const inner = (
    <>
      <span className="work-fill" aria-hidden />
      <div className="relative grid gap-5 py-9 md:grid-cols-12 md:items-start md:gap-8 md:py-12">
        <div className="md:hidden overflow-hidden rounded-xl">
          <img src={IMAGES[cat.image]} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
        </div>
        <span className="font-mono text-xs md:col-span-1 md:pt-3" style={{ color: 'var(--faint)' }}>
          ({String(index + 1).padStart(2, '0')})
        </span>
        <div className="md:col-span-5">
          <p className="eyebrow normal-case tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
            {cat.title}
          </p>
          <h3 className="work-title mt-3 font-serif-cn text-[1.9rem] font-semibold leading-[1.25] md:text-[2.6rem] xl:text-[3rem]">
            {main.title}
          </h3>
        </div>
        <div className="md:col-span-5 md:pt-2">
          <p className="leading-[1.9]" style={{ color: 'var(--dim)' }}>
            {main.shortDescription}
          </p>
          <p className="mt-3 text-sm italic leading-[1.8]" style={{ color: 'var(--faint)' }}>
            {main.proofText}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {main.tags.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
            {extra && (
              <span className="ml-1 text-xs" style={{ color: 'var(--dim)' }}>
                另：{extra.title}
              </span>
            )}
          </div>
        </div>
        <div className="hidden md:col-span-1 md:flex md:justify-end md:pt-2">
          <span
            className="work-arrow grid h-12 w-12 place-items-center rounded-full border text-lg transition-transform duration-700"
            style={{ borderColor: 'var(--line)' }}
            aria-hidden
          >
            {cat.qr ? '⌗' : '↗'}
          </span>
        </div>
      </div>
    </>
  )

  const common = {
    className: 'work-row group relative block w-full border-b text-left',
    style: { borderColor: 'var(--line)' },
    onPointerEnter: () => onHover(index),
    onPointerLeave: () => onHover(null),
    'data-cursor': cursorLabel,
  }

  if (cat.qr) {
    const kind = cat.qr
    return (
      <button type="button" {...common} onClick={() => onOpenQr(kind)} aria-label={`${cat.title}：${main.title}，查看二维码`}>
        {inner}
      </button>
    )
  }
  return (
    <a
      {...common}
      href={cat.buttonLink}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      onClick={(e) => handleAnchorClick(e, cat.buttonLink)}
    >
      {inner}
    </a>
  )
}

export default function Work({ onOpenQr }: WorkProps) {
  const fine = useFinePointer()
  const [hovered, setHovered] = useState<number | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const cats = portfolioConfig.categories

  // 预览图带惯性地跟随指针，并按水平速度轻微倾斜
  useEffect(() => {
    if (!fine) return
    // 预加载预览图，避免第一次悬停时空白
    Object.values(IMAGES).forEach((src) => {
      const img = new Image()
      img.src = src
    })
    let mx = window.innerWidth / 2
    let my = window.innerHeight / 2
    let x = mx
    let y = my
    let raf = 0
    const onMove = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
    }
    const tick = () => {
      const vx = (mx - x) * 0.12
      x += vx
      y += (my - y) * 0.12
      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${Math.max(-8, Math.min(8, vx * 0.25))}deg)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [fine])

  return (
    <section id="portfolio" className="relative py-24 md:py-40" aria-labelledby="portfolio-title">
      <div className="shell">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <SectionLabel index="05" zh="成果作品" en="Selected work" />
            <RevealLines
              lines={['我做过的一些', '实践与成果']}
              className="mt-8 font-serif-cn font-semibold leading-[1.18] text-[2.2rem] sm:text-[3rem] md:text-[3.8rem] lg:text-[4.4rem]"
            />
            <h2 id="portfolio-title" className="sr-only">
              {portfolioConfig.title}
            </h2>
          </div>
          <FadeIn className="md:col-span-4 md:pb-3" delay={0.2}>
            <p className="leading-[1.9]" style={{ color: 'var(--dim)' }}>
              {portfolioConfig.description}
            </p>
          </FadeIn>
        </div>

        <div className="mt-14 border-t md:mt-20" style={{ borderColor: 'var(--line)' }}>
          {cats.map((cat, i) => (
            <FadeIn key={cat.title} delay={i * 0.06} y={30}>
              <Row cat={cat} index={i} onOpenQr={onOpenQr} onHover={fine ? setHovered : () => {}} />
            </FadeIn>
          ))}
        </div>
      </div>

      {fine && (
        <div ref={previewRef} className="pointer-events-none fixed left-0 top-0 z-[60] hidden md:block" aria-hidden>
          <AnimatePresence>
            {hovered !== null && (
              <motion.div
                key={hovered}
                className="absolute left-0 top-0 h-[250px] w-[380px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl shadow-2xl"
                initial={{ clipPath: 'inset(50% 50% 50% 50% round 16px)', opacity: 0.6 }}
                animate={{ clipPath: 'inset(0% 0% 0% 0% round 16px)', opacity: 1 }}
                exit={{ clipPath: 'inset(50% 50% 50% 50% round 16px)', opacity: 0 }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
              >
                <motion.img
                  src={IMAGES[cats[hovered].image]}
                  alt=""
                  className="h-full w-full object-cover"
                  initial={{ scale: 1.25 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.1, ease: EASE_OUT_EXPO }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  )
}
