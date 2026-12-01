import { MotionConfig, motion, useScroll } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import About from '../components/About/About'
import Capabilities from '../components/Capabilities/Capabilities'
import Contact from '../components/Contact/Contact'
import Cooperation from '../components/Cooperation/Cooperation'
import Credentials from '../components/Credentials/Credentials'
import Cursor from '../components/Cursor/Cursor'
import Footer from '../components/Footer/Footer'
import Header from '../components/Header/Header'
import Hero from '../components/Hero/Hero'
import Leap from '../components/Leap/Leap'
import Preloader from '../components/Preloader/Preloader'
import Problems from '../components/Problems/Problems'
import QrModal from '../components/QrModal/QrModal'
import Work from '../components/Work/Work'
import { navigationItems } from '../content/homeContent.js'
import type { QrKind } from '../content/homeContent'
import { IntroContext, useFinePointer, useReducedMotion } from '../lib/hooks'
import { initSmoothScroll } from '../lib/scroll'
import { initThemeSync } from '../lib/theme'

const INTRO_KEY = 'binge-intro-seen'
const NAV_IDS = navigationItems.map((n) => n.href.slice(1))

function shouldPlayIntro() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (window.location.hash) return false
  try {
    return !window.sessionStorage.getItem(INTRO_KEY)
  } catch {
    return true
  }
}

/** 给导航标记当前所在章节 */
function useSectionWatcher() {
  const [active, setActive] = useState('')
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const probe = window.innerHeight * 0.5
      let current = ''
      for (const id of NAV_IDS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= probe) current = id
      }
      setActive((prev) => (prev === current ? prev : current))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return active
}

export default function HomePage() {
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const [playIntro] = useState(shouldPlayIntro)
  const [introDone, setIntroDone] = useState(!playIntro)
  const [preloaderMounted, setPreloaderMounted] = useState(playIntro)
  const [qr, setQr] = useState<QrKind | null>(null)
  const active = useSectionWatcher()
  const { scrollYProgress } = useScroll()

  useEffect(() => initSmoothScroll(), [])
  useEffect(() => initThemeSync(), [])

  useEffect(() => {
    // 带锚点打开页面时，等布局稳定后再定位
    if (!window.location.hash) return
    const id = window.location.hash
    const t = setTimeout(() => document.querySelector(id)?.scrollIntoView(), 120)
    return () => clearTimeout(t)
  }, [])

  const closeQr = useCallback(() => setQr(null), [])

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext.Provider value={introDone}>
        {preloaderMounted && (
          <Preloader
            onExitStart={() => {
              setIntroDone(true)
              try {
                window.sessionStorage.setItem(INTRO_KEY, '1')
              } catch {
                // 隐私模式下无法写入时忽略，下次再播一次开场即可
              }
            }}
            onDone={() => setPreloaderMounted(false)}
          />
        )}

        {fine && !reduced && <Cursor />}
        <div className="grain" aria-hidden />
        <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} aria-hidden />

        <Header active={active} visible={introDone} />

        <main>
          <Hero />
          <About />
          <Problems />
          <Capabilities />
          <Leap />
          <Work onOpenQr={setQr} />
          <Credentials />
          <Cooperation />
          <Contact onOpenQr={setQr} />
        </main>
        <Footer onOpenQr={setQr} />

        <QrModal kind={qr} onClose={closeQr} />
      </IntroContext.Provider>
    </MotionConfig>
  )
}
