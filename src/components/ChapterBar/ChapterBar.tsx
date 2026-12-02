import { useEffect, useRef } from 'react'

const IDS = ['top', 'about', 'problems', 'capabilities', 'proof', 'portfolio', 'credentials', 'cooperation', 'contact']

/**
 * 底部分段进度条（课件底部的章节进度）：每段宽度按章节高度分配，
 * 已读部分为白、当前章节为青色发光。直接改 CSS 变量，不触发 React 渲染。
 */
export default function ChapterBar() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = ref.current!
    const segs = Array.from(bar.children) as HTMLElement[]
    let raf = 0
    const update = () => {
      raf = 0
      const probe = window.scrollY + window.innerHeight * 0.5
      IDS.forEach((id, i) => {
        const el = document.getElementById(id)
        const seg = segs[i]
        if (!el || !seg) return
        const top = el.offsetTop
        const h = el.offsetHeight || 1
        seg.style.setProperty('--m', String(Math.max(0.4, h / window.innerHeight)))
        const f = Math.min(1, Math.max(0, (probe - top) / h))
        seg.style.setProperty('--f', f.toFixed(3))
        seg.classList.toggle('now', f > 0 && f < 1)
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    const t = setTimeout(update, 800)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      clearTimeout(t)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={ref} className="chapter-bar" aria-hidden>
      {IDS.map((id) => (
        <i key={id} />
      ))}
    </div>
  )
}
