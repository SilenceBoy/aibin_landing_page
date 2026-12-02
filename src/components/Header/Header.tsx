import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useEffect, useState } from 'react'
import { navigationItems, siteMeta, socialConfig } from '../../content/homeContent.js'
import { EASE_IN_OUT, EASE_OUT_EXPO } from '../../lib/hooks'
import { handleAnchorClick, lockScroll, scrollToTarget } from '../../lib/scroll'
import { toggleTheme, useTheme } from '../../lib/theme'

interface HeaderProps {
  active: string
  visible: boolean
}

export function OrbitMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <ellipse cx="12" cy="12" rx="10.5" ry="4.2" stroke="var(--ai)" strokeWidth="1" transform="rotate(-24 12 12)" />
      <ellipse cx="12" cy="12" rx="10.5" ry="4.2" stroke="var(--ai)" strokeWidth="1" opacity="0.45" transform="rotate(36 12 12)" />
      <circle cx="12" cy="12" r="2.2" fill="var(--hu)" />
      <circle cx="21.2" cy="8" r="1.3" fill="var(--ai)" />
    </svg>
  )
}

/** 主题切换：半实心圆，切换时旋转半圈 */
function ThemeToggle() {
  const theme = useTheme()
  const next = theme === 'dark' ? '昼色（浅色）' : '夜色（深色）'
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
      }}
      className="group grid h-10 w-10 place-items-center rounded-[3px] border transition-colors duration-500 hover:border-[var(--ai)] hover:text-[var(--ai)]"
      style={{ borderColor: 'var(--line-2)', background: 'var(--panel)' }}
      aria-label={`切换到${next}主题`}
      title={`切换到${next}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px] transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:scale-110"
        style={{ transform: `rotate(${theme === 'light' ? 180 : 0}deg)` }}
        aria-hidden
      >
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
      </svg>
    </button>
  )
}

export default function Header({ active, visible }: HeaderProps) {
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > 240 && y > prev + 2)
    if (y < prev - 2) setHidden(false)
  })

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[80]"
        style={{
          color: 'var(--fg)',
          background: 'linear-gradient(180deg, color-mix(in srgb, var(--bg) 88%, transparent) 0%, color-mix(in srgb, var(--bg) 55%, transparent) 70%, transparent)',
        }}
        initial={{ y: '-100%' }}
        animate={{ y: !visible || (hidden && !open) ? '-100%' : '0%' }}
        transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-6">
          <a
            href="#top"
            onClick={(e) => handleAnchorClick(e, '#top')}
            className="flex items-center gap-2.5"
            aria-label="回到顶部"
          >
            <OrbitMark />
            <span className="font-serif-cn text-[1.35rem] leading-none tracking-wide">{siteMeta.name}</span>
          </a>

          <nav className="hidden lg:flex items-center gap-8 text-[0.88rem]" aria-label="主导航">
            {navigationItems.map((item, i) => {
              const isActive = active === item.href.slice(1)
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleAnchorClick(e, item.href)}
                  className="group relative flex items-baseline gap-1.5"
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className="font-mono text-[0.62rem] font-bold" style={{ color: isActive ? 'var(--ai)' : 'var(--faint)' }}>
                    0{i + 1}
                  </span>
                  <span className={`transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}>
                    {item.label}
                  </span>
                  <span
                    className="absolute -bottom-1.5 left-0 right-0 h-px origin-left transition-transform duration-500"
                    style={{ transform: `scaleX(${isActive ? 1 : 0})`, background: 'var(--ai)', boxShadow: '0 0 8px var(--ai)' }}
                  />
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            <a
              href={siteMeta.bookingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="pill pill-solid hidden h-10 px-5 text-[0.85rem] sm:inline-flex"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40" style={{ background: 'var(--on-accent)' }} />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: 'var(--on-accent)' }} />
              </span>
              预约沟通
            </a>
            <button
              type="button"
              className="lg:hidden flex h-10 items-center gap-2.5 pl-2 text-[0.85rem]"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? '关闭菜单' : '打开菜单'}
            >
              <span>{open ? '关闭' : '菜单'}</span>
              <span className="relative block h-3 w-6">
                <span
                  className="absolute left-0 right-0 h-px transition-all duration-500"
                  style={{ top: open ? '50%' : '15%', transform: open ? 'rotate(45deg)' : 'none', background: 'currentColor' }}
                />
                <span
                  className="absolute left-0 right-0 h-px transition-all duration-500"
                  style={{ top: open ? '50%' : '85%', transform: open ? 'rotate(-45deg)' : 'none', background: 'currentColor' }}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-[75] flex flex-col justify-between pt-24 pb-10"
            style={{ background: 'var(--bg-2)', color: 'var(--fg)' }}
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.9, ease: EASE_IN_OUT }}
          >
            <nav className="shell flex flex-col" aria-label="移动端导航">
              {navigationItems.map((item, i) => (
                <span key={item.href} className="line-mask">
                  <motion.a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(false)
                      // 等菜单关闭、滚动锁解除后再滚动，否则 Lenis 重新启动时会取消这次滚动
                      setTimeout(() => {
                        scrollToTarget(item.href)
                        history.replaceState(null, '', item.href)
                      }, 120)
                    }}
                    className="flex items-baseline gap-4 border-b py-3.5"
                    style={{ borderColor: 'var(--line)' }}
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.25 + i * 0.06 }}
                  >
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--ai)' }}>
                      0{i + 1}
                    </span>
                    <span className="font-serif-cn text-[2.1rem] leading-tight">{item.label}</span>
                  </motion.a>
                </span>
              ))}
            </nav>
            <motion.div
              className="shell flex flex-col gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <a href={siteMeta.bookingLink} target="_blank" rel="noopener noreferrer" className="pill pill-solid w-fit">
                预约 15 分钟沟通 <span aria-hidden>↗</span>
              </a>
              <p className="eyebrow normal-case tracking-[0.08em]">
                {socialConfig.gzh.label} · {socialConfig.gzh.name} &nbsp;/&nbsp; {socialConfig.xhs.label} · {socialConfig.xhs.name}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
