import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { heroConfig, siteMeta } from '../../content/homeContent.js'
import { useIntroDone, useReducedMotion } from '../../lib/hooks'
import { OrbitField } from '../../lib/orbitField'
import { useTheme } from '../../lib/theme'
import { handleAnchorClick } from '../../lib/scroll'
import { CountUp } from '../ui/CountUp'
import { Magnetic } from '../ui/Magnetic'
import { FadeIn, RevealLines } from '../ui/Reveal'
import HeroNucleus from './HeroNucleus'

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const backRef = useRef<HTMLCanvasElement>(null)
  const frontRef = useRef<HTMLCanvasElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const statsRef = useRef<HTMLDivElement>(null)
  // 人像舞台：大屏在右侧（顶端齐主标题），小屏在按钮与数据行之间
  const stageRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<OrbitField | null>(null)
  const introDone = useIntroDone()
  const reduced = useReducedMotion()
  const theme = useTheme()
  const themeRef = useRef(theme)
  themeRef.current = theme

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -140])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.65], [1, 0])
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 120])

  useMotionValueEvent(scrollYProgress, 'change', (p) =>
    engineRef.current?.setProgress(p, reduced ? 0 : portraitY.get()),
  )

  useEffect(() => {
    const section = sectionRef.current!
    // 轨道中心 = 头像中心；头像还没渲染时先用舞台中心
    const offsetIn = (el: HTMLElement) => {
      let x = 0
      let y = 0
      let n: HTMLElement | null = el
      while (n && n !== section) {
        x += n.offsetLeft
        y += n.offsetTop
        n = n.offsetParent as HTMLElement | null
      }
      return { x, y }
    }
    const getCenter = () => {
      const anchor = anchorRef.current ?? stageRef.current
      if (!anchor || !anchor.offsetHeight) {
        const s = section.getBoundingClientRect()
        return { x: s.width * 0.72, y: s.height * 0.45, unit: s.height * 0.24 }
      }
      const { x, y } = offsetIn(anchor)
      const w = anchor.offsetWidth
      const h = anchor.offsetHeight
      return { x: x + w / 2, y: y + h / 2, unit: Math.min(w, h) * 1.18 }
    }
    const engine = new OrbitField(backRef.current!, frontRef.current!, getCenter, reduced, themeRef.current)
    engineRef.current = engine

    const ro = new ResizeObserver(() => engine.resize())
    ro.observe(section)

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

  // 人像舞台按真实版面定位：
  //   ≥1024：右侧，顶端齐主标题，底端到数据行分隔线上方 36px；
  //   <1024：铺满内容宽度，从按钮下方 16px 到数据行上方 20px。
  useLayoutEffect(() => {
    const section = sectionRef.current!
    const top = (el: HTMLElement) => {
      let y = 0
      let n: HTMLElement | null = el
      while (n && n !== section) {
        y += n.offsetTop
        n = n.offsetParent as HTMLElement | null
      }
      return y
    }
    const fit = () => {
      const stage = stageRef.current
      const cta = ctaRef.current
      const stats = statsRef.current
      const h1 = section.querySelector('h1')
      if (!stage || !cta || !stats || !h1) return
      if (window.innerWidth >= 1024) {
        const h1Top = top(h1)
        stage.style.top = `${h1Top}px`
        stage.style.height = `${top(stats) - h1Top - 36}px`
        stage.style.left = 'auto'
        stage.style.width = 'min(40%, 560px)'
      } else {
        const t = top(cta) + cta.offsetHeight + 16
        stage.style.top = `${t}px`
        stage.style.height = `${Math.max(64, top(stats) - t - 20)}px`
        stage.style.left = 'var(--gutter)'
        stage.style.width = 'auto'
      }
      engineRef.current?.resize()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(section)
    window.addEventListener('resize', fit)
    // 思源宋体异步到达后标题高度会变，重新计算
    document.fonts?.addEventListener('loadingdone', fit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', fit)
      document.fonts?.removeEventListener('loadingdone', fit)
    }
  }, [])

  const relayout = useCallback(() => engineRef.current?.resize(), [])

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
      <canvas ref={backRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

      {/* 人像：圆形头像是轨道中心（课件「你」那一页的做法） */}
      <div className="pointer-events-none absolute inset-0">
        <div className="relative mx-auto h-full max-w-[1440px]">
          <motion.div ref={stageRef} className="absolute" style={{ right: 'var(--gutter)', ...(reduced ? {} : { y: portraitY }) }}>
            <HeroNucleus anchorRef={anchorRef} play={introDone} onLayout={relayout} />
          </motion.div>
        </div>
      </div>

      <canvas ref={frontRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />

      <motion.div
        className="shell relative z-10 flex min-h-[100svh] flex-col pt-[96px] pb-6 md:pt-[112px] md:pb-7"
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        <FadeIn play={introDone} delay={0.15} y={12} className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="eyebrow font-bold" style={{ color: 'var(--ai)' }}>
            {siteMeta.roleEn}
          </span>
          <span className="hidden h-px w-10 sm:block" style={{ background: 'var(--line-2)' }} />
          <span className="eyebrow normal-case tracking-[0.12em]">{siteMeta.background}</span>
        </FadeIn>

        <RevealLines
          as="h1"
          play={introDone}
          delay={0.25}
          className="mt-5 font-serif-cn font-black leading-[1.1] tracking-[0.01em] text-[2.6rem] xs:text-[2.9rem] sm:text-[3.6rem] md:text-[min(4.4rem,9svh)] lg:text-[min(5.2rem,9.8svh)] xl:text-[min(6rem,10.2svh)]"
          lines={heroConfig.titleLines.map((line, i) => {
            if (i === 0) {
              const [before, after] = line.split('AI')
              return (
                <>
                  {before}
                  <span style={{ color: 'var(--ai)', textShadow: '0 0 40px color-mix(in srgb, var(--ai) 45%, transparent)' }}>AI</span>
                  {after}
                </>
              )
            }
            // 末行空心描边（课件封面的「与岗位实战」）
            return i === heroConfig.titleLines.length - 1 ? <span className="outline-text">{line}</span> : line
          })}
        />

        <FadeIn play={introDone} delay={0.6} className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-serif-cn text-[1.05rem] font-bold md:mt-7 md:text-[1.3rem]">
          <span>{heroConfig.journey.from}</span>
          <span className="journey-line w-16 sm:w-24 md:w-32" aria-hidden>
            <span className="journey-dot" />
          </span>
          <span>{heroConfig.journey.to}</span>
        </FadeIn>

        <FadeIn play={introDone} delay={0.7} className="mt-5 max-w-[36rem]">
          {/* 矮屏手机上省掉这一行（页眉与上方标签已有身份信息），把空间留给头像 */}
          <p className="text-[0.92rem] md:text-base [@media(max-width:767px)_and_(max-height:760px)]:hidden" style={{ color: 'var(--dim)' }}>
            {heroConfig.subtitle}
          </p>
          {/* 只在足够高的屏幕上显示，保证首屏数据行不被挤到折线以下 */}
          <div className="callout mt-5 hidden [@media(min-width:1024px)_and_(min-height:880px)]:block">
            <p className="callout-label">我的做法</p>
            <p className="mt-1.5 text-[0.95rem]" style={{ color: 'var(--hu-ink)' }}>
              {heroConfig.highlights[1]}，{heroConfig.highlights[2]}。
            </p>
          </div>
        </FadeIn>

        <div ref={ctaRef}>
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
              className="pill pill-ghost"
            >
              {heroConfig.secondaryButtonText}
            </a>
          </Magnetic>
        </FadeIn>
        </div>

        <div className="mt-auto pt-8">
          <motion.div
            ref={statsRef}
            className="grid grid-cols-3 gap-3 border-t pt-4 md:max-w-[40rem] md:gap-8 md:pt-5"
            style={{ borderColor: 'var(--line-2)' }}
            initial={{ opacity: 0 }}
            animate={introDone ? { opacity: 1 } : undefined}
            transition={{ duration: 1.2, delay: 1 }}
          >
            {heroConfig.stats.map((s) => (
              <div key={s.label}>
                <CountUp
                  value={s.value}
                  play={introDone}
                  className="font-display text-[1.9rem] leading-none sm:text-[2.4rem] md:text-[2.7rem]"
                  suffixClassName="ml-1 text-[0.42em] align-[0.35em]"
                />
                <p className="mt-2 font-mono text-[0.66rem] leading-snug tracking-[0.06em] sm:text-[0.7rem]" style={{ color: 'var(--dim)' }}>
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

    </section>
  )
}
