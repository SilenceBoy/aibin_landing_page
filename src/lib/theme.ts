import { useSyncExternalStore } from 'react'

/**
 * 主题：dark = 墨，light = 纸。
 * 首次访问跟随系统；用户点过切换后记住选择。
 * index.html 里有一段同步脚本在首帧前写好 data-theme，避免闪烁。
 */
export type Theme = 'dark' | 'light'

const KEY = 'binge-theme'
const META_COLOR: Record<Theme, string> = { dark: '#0e0d0b', light: '#f1ece3' }
const listeners = new Set<() => void>()

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

function readStored(): Theme | null {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

function apply(theme: Theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme])
  listeners.forEach((l) => l())
}

/** 切换主题；有 View Transitions 时从点击位置以圆形扩散揭示新主题 */
export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  try {
    window.localStorage.setItem(KEY, theme)
  } catch {
    // 无法写入（隐私模式等）时仅本次生效
  }
  if (theme === getTheme()) return

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } }
  if (!doc.startViewTransition || reduced) {
    apply(theme)
    return
  }

  const root = document.documentElement
  const x = origin?.x ?? window.innerWidth - 40
  const y = origin?.y ?? 36
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  // 揭示期间关掉颜色变量的过渡，让新主题一次到位
  root.classList.add('theme-switching')
  const vt = doc.startViewTransition(() => apply(theme))
  vt.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {})
  vt.finished.finally(() => root.classList.remove('theme-switching'))
}

export function toggleTheme(origin?: { x: number; y: number }) {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark', origin)
}

/** 未手动选择时，跟随系统明暗变化 */
export function initThemeSync() {
  const mq = window.matchMedia('(prefers-color-scheme: light)')
  const onChange = (e: MediaQueryListEvent) => {
    if (!readStored()) apply(e.matches ? 'light' : 'dark')
  }
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'dark')
}
