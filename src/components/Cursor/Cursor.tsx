import { useEffect, useRef } from 'react'

/**
 * 差值混合的自定义光标：小圆点紧跟指针，外环带惯性跟随；
 * 悬停在链接/按钮上放大，带 data-cursor 的元素会在环内显示文字。
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current!
    document.documentElement.classList.add('has-cursor')
    let mx = -100
    let my = -100
    let rx = -100
    let ry = -100
    let raf = 0

    const refresh = (node: Element | null) => {
      const target = node?.closest<HTMLElement>('a, button, [data-cursor]')
      const text = target?.dataset.cursor
      el.classList.toggle('is-hover', !!target)
      el.classList.toggle('has-label', !!text)
      if (label.current && text) label.current.textContent = text
    }
    const onMove = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      el.classList.remove('is-hidden')
      refresh(e.target as Element)
    }
    // 滚动时指针下的元素会变，重新判断一次悬停状态
    let scrollRaf = 0
    const onScroll = () => {
      if (scrollRaf) return
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0
        refresh(document.elementFromPoint(mx, my))
      })
    }
    const onLeave = () => el.classList.add('is-hidden')

    const tick = () => {
      rx += (mx - rx) * 0.16
      ry += (my - ry) * 0.16
      dot.current!.style.transform = `translate3d(${mx}px, ${my}px, 0)`
      ring.current!.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(scrollRaf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <div ref={root} className="cursor is-hidden" aria-hidden>
      <div ref={ring} className="cursor-ring" style={{ position: 'absolute', top: 0, left: 0 }}>
        <span ref={label} className="cursor-label" />
      </div>
      <div ref={dot} className="cursor-dot" style={{ position: 'absolute', top: 0, left: 0 }} />
    </div>
  )
}
