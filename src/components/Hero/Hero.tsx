import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import portrait from '../../assets/optimized/portrait-cutout.webp'
import { heroConfig, siteMeta } from '../../content/homeContent.js'
import { EASE_OUT_EXPO, useIntroDone, useReducedMotion } from '../../lib/hooks'
import { OrbitField } from '../../lib/orbitField'
import { useTheme } from '../../lib/theme'
import { handleAnchorClick } from '../../lib/scroll'
import { CountUp } from '../ui/CountUp'
import { Magnetic } from '../ui/Magnetic'
import { FadeIn, RevealLines } from '../ui/Reveal'

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const backRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const engineRef = useRef<OrbitField | null>(null)
  const introDone = useIntroDone()
  const reduced = useReducedMotion()
  const theme = useTheme()
  const themeRef = useRef(theme)
  themeRef.current = theme

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -140])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0])
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 180])
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])

  useMotionValueEvent(scrollYProgress, 'change', (p) =>
    engineRef.current?.setProgress(p, reduced ? 0 : portraitY.get()),
  )

  useEffect(() => {
    const section = sectionRef.current!
    const getCenter = () => {
      const s = section.getBoundingClientRect()
      const img = imgRef.current
      if (!img || !img.offsetHeight) return { x: s.width * 0.68, y: s.height * 0.5, unit: s.height * 0.42 }
      // 用 offset 系列避开视差 transform 的影响
      let left = 0
      let top = 0
      let el: HTMLElement | null = img
      while (el && el !== section) {
        left += el.offsetLeft
        top += el.offsetTop
        el = el.offsetParent as HTMLElement | null
      }
      const w = img.offsetWidth
      const h = img.offsetHeight
      const mobile = s.width < 768
      return { x: left + w * 0.47, y: top + h * 0.43, unit: h * (mobile ? 0.56 : 0.5) }
    }
    const engine = new OrbitField(backRef.current!, frontRef.current!, getCenter, reduced, themeRef.current)
    engineRef.current = engine

    const ro = new ResizeObserver(() => engine.resize())
    ro.observe(section)
    if (imgRef.current) ro.observe(imgRef.current)

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) engine.start()
      else engine.stop()
    })
    io.observe(section)

    const onPointer = (e: PointerEvent) => {
      engine.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    const onVis = () => (document.hidden ? engine.stop() : engine.start())
    document.addEventListener('visibilitychange', onVis)

    return () => {
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVis)
      engine.destroy()
      engineRef.current = null
    }
  }, [reduced])

  useEffect(() => {
    if (introDone) engineRef.current?.beginIntro()
  }, [introDone])

  useEffect(() => {
    engineRef.current?.setTheme(theme)
  }, [theme])

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative isolate min-h-[100svh] overflow-hidden"
      aria-label="首屏"
    >
      {/* 背景：地平线处的一抹琥珀光 */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(80% 60% at 70% 110%, rgb(234 180 92 / 0.10), transparent 60%), radial-gradient(50% 50% at 15% 0%, color-mix(in srgb, var(--fg) 4%, transparent), transparent 70%)',
        }}
      />

      <canvas ref={backRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

      <motion.div
        className="pointer-events-none absolute bottom-0 right-[-18%] h-[50svh] xs:right-[-10%] md:right-[2%] md:h-[86svh] lg:right-[5%] lg:h-[92svh] max-h-[1000px]"
        style={reduced ? undefined : { y: portraitY, scale: portraitScale, transformOrigin: '50% 100%' }}
      >
        <motion.div
          className="hero-halo absolute left-[47%] top-[40%] aspect-square w-[150%] -translate-x-1/2 -translate-y-1/2"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={introDone ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 2.4, ease: EASE_OUT_EXPO, delay: 0.2 }}
        />
        <svg
          className="absolute left-[47%] top-[40%] w-[118%] -translate-x-1/2 -translate-y-1/2 overflow-visible"
          viewBox="0 0 100 100"
          aria-hidden
        >
          <g className="spin-slower" style={{ transformOrigin: '50px 50px' }}>
            <circle cx="50" cy="50" r="49.5" fill="none" stroke="var(--line)" strokeWidth="0.15" strokeDasharray="0.4 1.6" />
          </g>
          <circle cx="50" cy="50" r="36" fill="none" stroke="rgb(234 180 92 / 0.1)" strokeWidth="0.12" />
        </svg>
        <div className="portrait-shadow relative h-full">
        <motion.img
          ref={imgRef}
          src={portrait}
          alt={`${siteMeta.name}，${siteMeta.role}`}
          className="hero-portrait relative h-full w-auto max-w-none select-none"
          draggable={false}
          initial={{ opacity: 0, filter: 'blur(18px) saturate(0.82) contrast(1.04) brightness(0.96)', y: 40 }}
          animate={introDone ? { opacity: 1, filter: 'blur(0px) saturate(0.82) contrast(1.04) brightness(0.96)', y: 0 } : undefined}
          transition={{ duration: 1.8, ease: EASE_OUT_EXPO, delay: 0.1 }}
        />
        </div>
      </motion.div>

      <canvas ref={frontRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

      {/* 小屏：人像底部渐隐到背景色，保证数据可读 */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[24svh] md:hidden"
        style={{ background: 'linear-gradient(0deg, var(--bg) 30%, transparent)' }}
        aria-hidden
      />

      <motion.div
        className="shell relative z-10 flex min-h-[100svh] flex-col pt-[96px] pb-6 md:pt-[112px] md:pb-7"
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <FadeIn play={introDone} delay={0.15} y={12} className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>
            {siteMeta.roleEn}
          </span>
          <span className="hidden h-px w-10 sm:block" style={{ background: 'var(--line)' }} />
          <span className="eyebrow normal-case tracking-[0.12em]">{siteMeta.background}</span>
        </FadeIn>

        <RevealLines
          as="h1"
          play={introDone}
          delay={0.25}
          className="mt-6 font-serif-cn font-semibold leading-[1.12] tracking-[-0.01em] text-[2.6rem] xs:text-[2.9rem] sm:text-[3.6rem] md:text-[min(4.6rem,9.5svh)] lg:text-[min(5.4rem,10.4svh)] xl:text-[min(6.4rem,10.8svh)]"
          lines={heroConfig.titleLines.map((line, i) =>
            i === 0 ? (
              <>
                把{' '}
                <span className="font-display italic font-normal" style={{ color: 'var(--accent)' }}>
                  AI
                </span>{' '}
                变成
              </>
            ) : (
              line
            ),
          )}
        />

        <FadeIn play={introDone} delay={0.65} className="mt-6 max-w-[34rem] md:mt-8">
          <p className="text-[0.95rem] md:text-lg" style={{ color: 'var(--fg)' }}>
            {heroConfig.subtitle}
          </p>
          <p className="mt-3 hidden text-[0.95rem] leading-[1.9] md:block" style={{ color: 'var(--dim)' }}>
            {heroConfig.description}
          </p>
        </FadeIn>

        <FadeIn play={introDone} delay={0.8} className="mt-7 flex flex-wrap items-center gap-3 md:mt-8">
          <Magnetic>
            <a
              href={heroConfig.primaryButtonLink}
              onClick={(e) => handleAnchorClick(e, heroConfig.primaryButtonLink)}
              className="pill pill-solid"
            >
              {heroConfig.primaryButtonText}
              <span aria-hidden>↘</span>
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={heroConfig.secondaryButtonLink}
              onClick={(e) => handleAnchorClick(e, heroConfig.secondaryButtonLink)}
              className="pill pill-ghost backdrop-blur-sm"
            >
              {heroConfig.secondaryButtonText}
            </a>
          </Magnetic>
        </FadeIn>

        <div className="mt-auto pt-8">
          <motion.div
            className="grid grid-cols-3 gap-3 border-t pt-4 md:max-w-[40rem] md:gap-8 md:pt-6"
            style={{ borderColor: 'var(--line)' }}
            initial={{ opacity: 0 }}
            animate={introDone ? { opacity: 1 } : undefined}
            transition={{ duration: 1.2, delay: 1 }}
          >
            {heroConfig.stats.map((s) => (
              <div key={s.label}>
                <CountUp
                  value={s.value}
                  play={introDone}
                  className="font-display text-[2rem] leading-none sm:text-[2.6rem] md:text-[3.1rem]"
                  suffixClassName="ml-1 font-serif-cn text-[0.42em] align-[0.35em]"
                />
                <p className="mt-2 text-[0.7rem] leading-snug sm:text-xs" style={{ color: 'var(--dim)' }}>
                  {s.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* 竖排署名 */}
      <motion.div
        className="vertical-text pointer-events-none absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 font-serif-cn text-sm tracking-[0.5em] xl:block"
        style={{ color: 'var(--faint)' }}
        initial={{ opacity: 0 }}
        animate={introDone ? { opacity: 1 } : undefined}
        transition={{ duration: 1.5, delay: 1.2 }}
      >
        Bin哥的AI跃迁 · 二〇二六
      </motion.div>

      {/* 向下滚动提示 */}
      <motion.a
        href="#about"
        onClick={(e) => handleAnchorClick(e, '#about')}
        className="absolute bottom-8 right-[var(--gutter)] z-10 hidden items-center gap-3 eyebrow md:flex"
        initial={{ opacity: 0 }}
        animate={introDone ? { opacity: 1 } : undefined}
        transition={{ duration: 1, delay: 1.4 }}
        aria-label="向下滚动"
      >
        <span>Scroll</span>
        <span className="relative block h-10 w-px overflow-hidden" style={{ background: 'var(--line)' }}>
          <motion.span
            className="absolute left-0 top-0 block h-1/2 w-px"
            style={{ background: 'var(--accent)' }}
            animate={reduced ? undefined : { y: ['-100%', '200%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </motion.a>
    </section>
  )
}
