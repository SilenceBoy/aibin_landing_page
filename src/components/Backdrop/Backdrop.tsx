import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../lib/hooks'
import { useTheme } from '../../lib/theme'
import { TokenField, type FieldForm } from '../../lib/tokenField'

/** 某些章节里，背景粒子聚成形状：问题区是「？」，联系区是「✓」（仅大屏） */
function formFor(section: string, vw: number, vh: number): FieldForm {
  if (vw < 1024) return null
  if (section === 'problems') {
    return { type: 'glyph', text: '?', cx: vw * 0.83, cy: vh * 0.5, h: vh * 0.82, n: 900, color: 'paper' }
  }
  if (section === 'contact') {
    const s = Math.min(vw * 0.3, vh * 0.58)
    return { type: 'check', cx: vw * 0.76, cy: vh * 0.5, w: s * 1.15, h: s, n: 950, color: 'hu' }
  }
  return null
}

/**
 * 全站背景三层：大气光（随章节换色）→ Token 粒子场 → 暗角。
 * 同时负责把「当前章节」写到 html[data-section]，供大气光取色。
 */
export default function Backdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fieldRef = useRef<TokenField | null>(null)
  const theme = useTheme()
  const themeRef = useRef(theme)
  themeRef.current = theme
  const reduced = useReducedMotion()

  useEffect(() => {
    const field = new TokenField(canvasRef.current!, themeRef.current, reduced)
    fieldRef.current = field
    field.start()

    let raf = 0
    let lastY = window.scrollY
    let section = ''
    const update = () => {
      raf = 0
      const y = window.scrollY
      field.scroll(y - lastY)
      lastY = y
      const probe = window.innerHeight * 0.5
      let current = 'top'
      for (const el of document.querySelectorAll<HTMLElement>('main section[id], footer[id]')) {
        const r = el.getBoundingClientRect()
        if (r.top <= probe && r.bottom > probe) {
          current = el.id
          break
        }
      }
      if (current !== section) {
        section = current
        document.documentElement.dataset.section = current
        field.form(formFor(current, window.innerWidth, window.innerHeight))
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const onResize = () => {
      field.resize()
      field.form(formFor(section, window.innerWidth, window.innerHeight))
    }
    const onPointer = (e: PointerEvent) => field.pointer(e.clientX, e.clientY)
    const onLeave = () => field.pointer(-1e5, -1e5)
    const onVis = () => (document.hidden ? field.stop() : field.start())

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)
    // 思源宋体异步到达后，「？」需要用真正的字形重新采样
    const onFonts = () => field.form(formFor(section, window.innerWidth, window.innerHeight), true)
    document.fonts?.addEventListener('loadingdone', onFonts)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
      document.fonts?.removeEventListener('loadingdone', onFonts)
      field.destroy()
      fieldRef.current = null
    }
  }, [reduced])

  useEffect(() => {
    fieldRef.current?.setTheme(theme)
  }, [theme])

  return (
    <>
      <div className="atmo" aria-hidden />
      <canvas ref={canvasRef} className="field" aria-hidden />
      <div className="veil" aria-hidden />
    </>
  )
}
