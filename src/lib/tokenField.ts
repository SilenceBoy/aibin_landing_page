/**
 * 全站背景：Token 粒子场（与课件的背景同一套做法）。
 *
 * - 约一千颗小方点沿流场缓慢漂移，其中一成是漂浮的「词元」（需求、上下文、Agent、RAG……）；
 * - 指针附近的粒子被推开，快速滚动时粒子被拉出流光；
 * - 某些章节里，一部分粒子会聚成形状（「？」「✓」），离开章节后散回流场。
 * 画布固定在视口上，形状坐标也按视口计算。
 */

export type FieldTheme = 'dark' | 'light'
type ColorKey = 'paper' | 'ai' | 'hu'

export type FieldForm =
  | { type: 'glyph'; text: string; cx: number; cy: number; h: number; n: number; color: ColorKey }
  | { type: 'check'; cx: number; cy: number; w: number; h: number; n: number; color: ColorKey }
  | null

interface P {
  x: number
  y: number
  vx: number
  vy: number
  s: number
  a: number
  sp: number
  ph: number
  k: number
  c: ColorKey
  g: number
  has: boolean
  ti: number
  fc: ColorKey | null
}

const KEYS: ColorKey[] = ['paper', 'ai', 'hu']
const PALETTE: Record<FieldTheme, { col: Record<ColorKey, string>; mode: GlobalCompositeOperation; alpha: number }> = {
  dark: { col: { paper: '#D3DCF2', ai: '#5CC8FF', hu: '#FFB547' }, mode: 'lighter', alpha: 1 },
  light: { col: { paper: '#22305A', ai: '#0A6FA8', hu: '#A8610C' }, mode: 'source-over', alpha: 0.72 },
}
const WORDS =
  '需求 方案 落地 交付 验收 上下文 提示词 知识库 工作流 智能体 跃迁 复盘 多模态 增长 工程 架构 判断 记忆 工具 权限 Agent RAG MCP Prompt Skill Token Loop LLM Claude GPT Gemini → { } # ∑ 8000h'.split(
    ' ',
  )

const R = (a: number, b: number) => a + Math.random() * (b - a)
function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export class TokenField {
  private cv: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private vw = 0
  private vh = 0
  private dpr = 1
  private dots: P[] = []
  private glyphs: P[] = []
  private atlas: Partial<Record<ColorKey, { c: HTMLCanvasElement; cells: { x: number; w: number }[]; h: number }>> = {}
  private theme: FieldTheme
  private reduced: boolean
  private raf = 0
  private running = false
  private last = 0
  private t0 = performance.now()
  private mx = -1e5
  private my = -1e5
  private scrollV = 0
  private formSpec: FieldForm = null
  private formKey = ''
  private pts: { x: number; y: number }[] = []
  /** 形状需要的粒子比场里多时临时补充的粒子，形状解除后移除 */
  private extra = 0
  private formColor: ColorKey | null = null
  private buckets: Record<ColorKey, P[][]> = { paper: [[], [], [], []], ai: [[], [], [], []], hu: [[], [], [], []] }

  constructor(cv: HTMLCanvasElement, theme: FieldTheme, reduced: boolean) {
    this.cv = cv
    this.ctx = cv.getContext('2d')!
    this.theme = theme
    this.reduced = reduced
    this.resize()
    this.buildAtlas()
  }

  private mk(isGlyph: boolean): P {
    const r = Math.random()
    return {
      x: R(0, this.vw),
      y: R(0, this.vh),
      vx: 0,
      vy: 0,
      s: isGlyph ? R(0.42, 0.62) : r < 0.78 ? R(1.1, 1.9) : R(2, 2.8),
      a: isGlyph ? R(0.1, 0.24) : R(0.16, 0.52),
      sp: R(0.5, 1.3),
      ph: R(0, Math.PI * 2),
      k: R(0.01, 0.02),
      c: isGlyph ? (r < 0.8 ? 'paper' : r < 0.95 ? 'ai' : 'hu') : r < 0.86 ? 'paper' : r < 0.97 ? 'ai' : 'hu',
      g: (Math.random() * WORDS.length) | 0,
      has: false,
      ti: 0,
      fc: null,
    }
  }

  private populate() {
    const area = (this.vw * this.vh) / 1250
    const cap = this.vw < 768 ? 520 : 1400
    const n = Math.round(Math.min(cap, Math.max(380, area)))
    this.dots = Array.from({ length: n }, () => this.mk(false))
    this.glyphs = Array.from({ length: Math.round(n * 0.1) }, () => this.mk(true))
  }

  buildAtlas() {
    const pal = PALETTE[this.theme].col
    for (const k of KEYS) {
      const fs = 22
      const h = 30
      const c = document.createElement('canvas')
      const g = c.getContext('2d')!
      const font = `500 ${fs}px "Geist Variable","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif`
      g.font = font
      const cells: { x: number; w: number }[] = []
      let x = 0
      for (const s of WORDS) {
        const w = Math.ceil(g.measureText(s).width) + 6
        cells.push({ x, w })
        x += w
      }
      c.width = x
      c.height = h
      g.font = font
      g.fillStyle = pal[k]
      g.textBaseline = 'middle'
      WORDS.forEach((s, i) => g.fillText(s, cells[i].x + 3, h / 2 + 1))
      this.atlas[k] = { c, cells, h }
    }
  }

  resize() {
    const w = window.innerWidth
    const h = window.innerHeight
    if (w === this.vw && Math.abs(h - this.vh) < 120 && this.dots.length) {
      // 移动端地址栏伸缩只改高度，不重建粒子
      this.vh = h
      this.cv.height = Math.round(h * this.dpr)
      return
    }
    const first = !this.vw
    this.vw = w
    this.vh = h
    this.dpr = Math.min(2, window.devicePixelRatio || 1)
    this.cv.width = Math.round(w * this.dpr)
    this.cv.height = Math.round(h * this.dpr)
    if (first || !this.dots.length) this.populate()
    if (this.formSpec) this.applyForm(this.formSpec, true)
    if (!this.running) this.draw(0)
  }

  setTheme(theme: FieldTheme) {
    this.theme = theme
    this.buildAtlas()
    if (!this.running) this.draw(0)
  }

  pointer(x: number, y: number) {
    this.mx = x
    this.my = y
  }

  /** 滚动速度（px/帧），用于拉出流光 */
  scroll(dy: number) {
    this.scrollV = Math.max(-60, Math.min(60, dy))
  }

  /** force：字体加载完成等情况下，同一形状也重新采样 */
  form(spec: FieldForm, force = false) {
    this.applyForm(spec, force)
  }

  private applyForm(spec: FieldForm, force: boolean) {
    const key = spec ? JSON.stringify(spec) : ''
    if (!force && key === this.formKey) return
    this.formKey = key
    this.formSpec = spec
    this.pts = spec ? this.sample(spec) : []
    this.formColor = spec ? spec.color : null
    if (this.extra) {
      this.dots.splice(this.dots.length - this.extra, this.extra)
      this.extra = 0
    }
    if (spec && this.pts.length > this.dots.length) {
      this.extra = this.pts.length - this.dots.length
      for (let i = 0; i < this.extra; i++) this.dots.push(this.mk(false))
    }
    for (const p of this.dots) {
      p.has = false
      p.fc = null
    }
    if (spec) {
      const n = Math.min(this.pts.length, this.dots.length)
      shuffle(this.dots.map((_, i) => i))
        .slice(0, n)
        .forEach((di, j) => {
          const p = this.dots[di]
          p.has = true
          p.ti = j
          p.fc = this.formColor
          p.k = R(0.008, 0.02)
        })
    }
    if (this.reduced) this.still()
  }

  private sample(spec: NonNullable<FieldForm>) {
    const W = Math.max(1, Math.round(this.vw / 2))
    const H = Math.max(1, Math.round(this.vh / 2))
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d', { willReadFrequently: true })!
    g.scale(0.5, 0.5)
    g.fillStyle = '#fff'
    g.strokeStyle = '#fff'
    if (spec.type === 'glyph') {
      g.font = `900 ${spec.h}px "Noto Serif SC","Songti SC","STSong",Georgia,serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(spec.text, spec.cx, spec.cy)
    } else {
      g.lineWidth = spec.h * 0.17
      g.lineCap = 'round'
      g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(spec.cx - spec.w * 0.5, spec.cy + spec.h * 0.02)
      g.lineTo(spec.cx - spec.w * 0.14, spec.cy + spec.h * 0.38)
      g.lineTo(spec.cx + spec.w * 0.5, spec.cy - spec.h * 0.46)
      g.stroke()
    }
    const d = g.getImageData(0, 0, W, H).data
    const pts: { x: number; y: number }[] = []
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 128) pts.push({ x: (x + Math.random() * 2) * 2, y: (y + Math.random() * 2) * 2 })
    return shuffle(pts).slice(0, spec.n)
  }

  start() {
    if (this.running) return
    if (this.reduced) {
      this.still()
      return
    }
    this.running = true
    this.last = performance.now()
    const frame = (now: number) => {
      if (!this.running) return
      this.raf = requestAnimationFrame(frame)
      const dt = Math.max(0, Math.min(3, (now - this.last) / 16.67))
      this.last = now
      const t = (now - this.t0) / 1000
      for (const p of this.dots) this.step(p, dt, t)
      for (const p of this.glyphs) this.step(p, dt, t)
      this.scrollV *= Math.pow(0.86, dt)
      this.draw(t)
    }
    this.raf = requestAnimationFrame(frame)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  destroy() {
    this.stop()
  }

  private step(p: P, dt: number, t: number) {
    let ax: number
    let ay: number
    let damp: number
    if (p.has && this.pts.length) {
      const q = this.pts[p.ti]
      const tx = q.x + Math.sin(t * 1.1 + p.ph) * 1.3
      const ty = q.y + Math.cos(t * 1.3 + p.ph) * 1.3
      ax = (tx - p.x) * p.k
      ay = (ty - p.y) * p.k
      damp = 0.87
    } else {
      const ang = Math.sin(p.x * 0.0017 + t * 0.13) * 1.15 + Math.cos(p.y * 0.0021 - t * 0.11) * 1.05
      const sp = 0.03 * p.sp
      ax = Math.cos(ang) * sp + 0.008
      ay = Math.sin(ang) * sp - this.scrollV * 0.035 * p.sp
      damp = 0.965
    }
    const dx = p.x - this.mx
    const dy = p.y - this.my
    const d2 = dx * dx + dy * dy
    if (d2 < 12100) {
      const d = Math.sqrt(d2) || 1
      const f = (1 - d / 110) * 1.2
      ax += (dx / d) * f
      ay += (dy / d) * f
    }
    const dm = Math.pow(damp, dt)
    p.vx = (p.vx + ax * dt) * dm
    p.vy = (p.vy + ay * dt) * dm
    const v2 = p.vx * p.vx + p.vy * p.vy
    const cap = p.has ? 22 : 34
    if (v2 > cap * cap) {
      const f = cap / Math.sqrt(v2)
      p.vx *= f
      p.vy *= f
    }
    p.x += p.vx * dt
    p.y += p.vy * dt
    if (!p.has) {
      if (p.x < -40) p.x = this.vw + 40
      else if (p.x > this.vw + 40) p.x = -40
      if (p.y < -40) p.y = this.vh + 40
      else if (p.y > this.vh + 40) p.y = -40
    }
  }

  private still() {
    if (!this.vw) return
    for (const p of this.dots) {
      if (p.has && this.pts.length) {
        const q = this.pts[p.ti]
        p.x = q.x
        p.y = q.y
      }
      p.vx = 0
      p.vy = 0
    }
    this.draw(0)
  }

  private draw(t: number) {
    const { ctx } = this
    const pal = PALETTE[this.theme]
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, this.vw, this.vh)
    ctx.globalCompositeOperation = pal.mode
    for (const k of KEYS) for (const b of this.buckets[k]) b.length = 0
    for (const p of this.dots) {
      const a = p.has ? 0.5 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2 + p.ph)) : p.a * (0.62 + 0.38 * Math.sin(t * 0.9 + p.ph))
      this.buckets[p.fc || p.c][Math.min(3, (a * 4) | 0)].push(p)
    }
    ctx.lineWidth = 1.6
    for (const k of KEYS) {
      ctx.fillStyle = pal.col[k]
      ctx.strokeStyle = pal.col[k]
      for (let b = 0; b < 4; b++) {
        const arr = this.buckets[k][b]
        if (!arr.length) continue
        ctx.globalAlpha = ((b + 0.7) / 4) * pal.alpha
        ctx.beginPath()
        let anyFast = false
        for (const p of arr) {
          if (Math.abs(p.vx) + Math.abs(p.vy) > 3.5) {
            anyFast = true
            continue
          }
          ctx.rect(p.x, p.y, p.s, p.s)
        }
        ctx.fill()
        if (anyFast) {
          ctx.beginPath()
          for (const p of arr) {
            if (Math.abs(p.vx) + Math.abs(p.vy) > 3.5) {
              ctx.moveTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2)
              ctx.lineTo(p.x, p.y)
            }
          }
          ctx.stroke()
        }
      }
    }
    for (const p of this.glyphs) {
      const A = this.atlas[p.c]
      if (!A) continue
      const cell = A.cells[p.g]
      ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t * 0.7 + p.ph)) * pal.alpha
      ctx.drawImage(A.c, cell.x, 0, cell.w, A.h, p.x, p.y, cell.w * p.s, A.h * p.s)
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
}
