import Lenis from 'lenis'

let lenis: Lenis | null = null
let lockCount = 0

export const HEADER_OFFSET = 72

/** 初始化顺滑滚动；用户偏好减少动态效果时不启用 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {}
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.095,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  })
  if (lockCount > 0) lenis.stop()
  return () => {
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToTarget(target: string | number, opts: { immediate?: boolean } = {}) {
  if (typeof target === 'string' && !target.startsWith('#')) return
  if (lenis) {
    lenis.scrollTo(target, {
      offset: typeof target === 'string' && target !== '#top' ? -HEADER_OFFSET + 8 : 0,
      duration: 1.6,
      immediate: opts.immediate,
      force: true,
    })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target })
    return
  }
  const el = document.querySelector(target)
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET + 8
    window.scrollTo({ top: y })
  }
}

/** 可嵌套的滚动锁（开场、菜单、弹窗可能叠加） */
export function lockScroll(locked: boolean) {
  lockCount = Math.max(0, lockCount + (locked ? 1 : -1))
  const isLocked = lockCount > 0
  if (lenis) {
    if (isLocked) lenis.stop()
    else lenis.start()
  }
  document.documentElement.style.overflow = isLocked ? 'hidden' : ''
}

/** 站内锚点统一走顺滑滚动 */
export function handleAnchorClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
  if (!href.startsWith('#')) return
  e.preventDefault()
  scrollToTarget(href)
  history.replaceState(null, '', href)
}
