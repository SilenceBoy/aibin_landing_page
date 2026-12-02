/**
 * 能力模块的粒子字形场。
 *
 * 把单个汉字渲染到离屏 canvas，采样出像素点作为粒子目标位置；
 * 切换能力时，粒子从上到下依次被「弹起」，再在弹簧力作用下重组成新字。
 */

export interface GlyphFieldOptions {
  chars: string[]
  fontFamily: string
  count: number
  reduced?: boolean
  theme?: 'dark' | 'light'
}

/** 三档粒子：主色、青色强调、暗色；夜间主题下青色叠加发光 */
const PALETTES = {
  dark: { styles: ['rgba(211,220,242,0.86)', 'rgba(92,200,255,0.95)', 'rgba(211,220,242,0.3)'], glow: true },
  light: { styles: ['rgba(20,30,60,0.84)', 'rgba(10,111,168,0.95)', 'rgba(20,30,60,0.3)'], glow: false },
}

const SPRING = 0.052
const DAMPING = 0.84

function shuffle<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export class GlyphField {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private opts: GlyphFieldOptions
  private w = 1
  private h = 1
  private dpr = 1

  private n: number
  private x: Float32Array
  private y: Float32Array
  private vx: Float32Array
  private vy: Float32Array
  private tx: Float32Array
  private ty: Float32Array
  private nx: Float32Array
  private ny: Float32Array
  private switchAt: Float64Array
  private size: Float32Array
  private bucket: Uint8Array

  private targets: Float32Array[] = []
  private index = -1
  private raf = 0
  private running = false
  private time = 0
  private last = 0
  private px = -9999
  private py = -9999
  private ready = false
  private palette = PALETTES.dark

  constructor(canvas: HTMLCanvasElement, opts: GlyphFieldOptions) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.opts = opts
    this.palette = PALETTES[opts.theme ?? 'dark']
    const n = (this.n = opts.count)
    this.x = new Float32Array(n)
    this.y = new Float32Array(n)
    this.vx = new Float32Array(n)
    this.vy = new Float32Array(n)
    this.tx = new Float32Array(n)
    this.ty = new Float32Array(n)
    this.nx = new Float32Array(n)
    this.ny = new Float32Array(n)
    this.switchAt = new Float64Array(n)
    this.size = new Float32Array(n)
    this.bucket = new Uint8Array(n)
    for (let i = 0; i < n; i++) {
      const r = Math.random()
      this.bucket[i] = r < 0.22 ? 1 : r < 0.5 ? 2 : 0
      this.size[i] = this.bucket[i] === 2 ? 1 : 1.3 + Math.random() * 0.9
    }
  }

  async init() {
    this.measure()
    const family = this.opts.fontFamily
    try {
      await Promise.race([
        document.fonts.load(`600 200px ${family}`, this.opts.chars.join('')),
        new Promise((r) => setTimeout(r, 2500)),
      ])
    } catch {
      // 字体加载失败时使用系统衬线体兜底
    }
    this.sampleAll()
    // 粒子初始散落在画布四周
    for (let i = 0; i < this.n; i++) {
      const a = Math.random() * Math.PI * 2
      const rr = Math.max(this.w, this.h) * (0.35 + Math.random() * 0.5)
      this.x[i] = this.w / 2 + Math.cos(a) * rr
      this.y[i] = this.h / 2 + Math.sin(a) * rr
      this.tx[i] = this.x[i]
      this.ty[i] = this.y[i]
    }
    this.ready = true
    if (this.index >= 0) {
      const i = this.index
      this.index = -1
      this.setIndex(i)
    }
    if (this.opts.reduced) this.drawStatic()
  }

  private measure() {
    const rect = this.canvas.getBoundingClientRect()
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = Math.max(1, rect.width)
    this.h = Math.max(1, rect.height)
    this.canvas.width = Math.round(this.w * this.dpr)
    this.canvas.height = Math.round(this.h * this.dpr)
  }

  resize() {
    const ow = this.w
    const oh = this.h
    this.measure()
    if (!this.ready) return
    if (Math.abs(ow - this.w) < 2 && Math.abs(oh - this.h) < 2) return
    const sx = this.w / ow
    const sy = this.h / oh
    for (let i = 0; i < this.n; i++) {
      this.x[i] *= sx
      this.y[i] *= sy
    }
    this.retarget()
  }

  /** 字体到达后重新采样（中文衬线字体是异步加载的） */
  resample() {
    if (!this.ready) return
    this.retarget()
  }

  private retarget() {
    this.sampleAll()
    if (this.index >= 0) {
      const t = this.targets[this.index]
      for (let i = 0; i < this.n; i++) {
        this.tx[i] = t[i * 2]
        this.ty[i] = t[i * 2 + 1]
        this.nx[i] = this.tx[i]
        this.ny[i] = this.ty[i]
        this.switchAt[i] = 0
      }
      if (this.opts.reduced) {
        this.x.set(this.tx)
        this.y.set(this.ty)
      }
    }
    if (this.opts.reduced) this.drawStatic()
  }

  private sampleAll() {
    this.targets = this.opts.chars.map((c) => this.sample(c))
  }

  private sample(char: string) {
    const W = Math.round(this.w)
    const H = Math.round(this.h)
    const off = document.createElement('canvas')
    off.width = W
    off.height = H
    const g = off.getContext('2d', { willReadFrequently: true })!
    const size = Math.min(W * 0.92, H * 0.86)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `600 ${size}px ${this.opts.fontFamily}`
    g.fillText(char, W / 2, H / 2 + size * 0.03)
    const data = g.getImageData(0, 0, W, H).data

    let filled = 0
    for (let i = 3; i < data.length; i += 4 * 3) if (data[i] > 128) filled++
    filled *= 3
    const gap = Math.max(2, Math.sqrt(filled / (this.n * 1.15)))

    const pts: number[] = []
    for (let yy = 0; yy < H; yy += gap) {
      for (let xx = 0; xx < W; xx += gap) {
        const ix = Math.floor(xx)
        const iy = Math.floor(yy)
        if (data[(iy * W + ix) * 4 + 3] > 128) pts.push(xx, yy)
      }
    }

    const pairs: [number, number][] = []
    for (let i = 0; i < pts.length; i += 2) pairs.push([pts[i], pts[i + 1]])
    shuffle(pairs)

    const out = new Float32Array(this.n * 2)
    for (let i = 0; i < this.n; i++) {
      if (pairs.length === 0) {
        out[i * 2] = W / 2
        out[i * 2 + 1] = H / 2
        continue
      }
      const p = pairs[i % pairs.length]
      const jitter = i >= pairs.length ? gap * 0.5 : 0
      out[i * 2] = p[0] + (Math.random() - 0.5) * jitter
      out[i * 2 + 1] = p[1] + (Math.random() - 0.5) * jitter
    }
    return out
  }

  setIndex(i: number) {
    if (i === this.index) return
    this.index = i
    if (!this.ready) return
    const t = this.targets[i]
    const now = this.time
    for (let k = 0; k < this.n; k++) {
      this.nx[k] = t[k * 2]
      this.ny[k] = t[k * 2 + 1]
      // 从上到下依次触发，形成一道扫过的波
      this.switchAt[k] = now + (t[k * 2 + 1] / this.h) * 420 + Math.random() * 160
    }
    if (this.opts.reduced) {
      this.tx.set(this.nx)
      this.ty.set(this.ny)
      this.x.set(this.nx)
      this.y.set(this.ny)
      this.drawStatic()
    }
  }

  setTheme(theme: 'dark' | 'light') {
    this.palette = PALETTES[theme]
    if (!this.running) this.draw()
  }

  setPointer(x: number | null, y: number | null) {
    this.px = x ?? -9999
    this.py = y ?? -9999
  }

  start() {
    if (this.running || this.opts.reduced) return
    this.running = true
    this.last = performance.now()
    const loop = (now: number) => {
      if (!this.running) return
      const dt = Math.max(0, Math.min(48, now - this.last))
      this.last = now
      this.step(dt)
      this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  destroy() {
    this.stop()
  }

  private step(dt: number) {
    this.time += dt
    if (!this.ready) return
    const f = dt / 16.67
    const R = Math.min(this.w, this.h) * 0.16
    const R2 = R * R
    const t = this.time * 0.001
    for (let i = 0; i < this.n; i++) {
      if (this.switchAt[i] > 0 && this.time >= this.switchAt[i]) {
        this.switchAt[i] = 0
        this.tx[i] = this.nx[i]
        this.ty[i] = this.ny[i]
        // 跃迁的「弹起」
        this.vx[i] += (Math.random() - 0.5) * 9
        this.vy[i] += -3 - Math.random() * 6
      }
      let ax = (this.tx[i] - this.x[i]) * SPRING
      let ay = (this.ty[i] - this.y[i]) * SPRING
      ax += Math.sin(t * 1.7 + i * 0.37) * 0.05
      ay += Math.cos(t * 1.3 + i * 0.53) * 0.05

      const dx = this.x[i] - this.px
      const dy = this.y[i] - this.py
      const d2 = dx * dx + dy * dy
      if (d2 < R2 && d2 > 0.01) {
        const d = Math.sqrt(d2)
        const force = (1 - d / R) * 2.6
        ax += (dx / d) * force
        ay += (dy / d) * force
      }

      this.vx[i] = (this.vx[i] + ax * f) * Math.pow(DAMPING, f)
      this.vy[i] = (this.vy[i] + ay * f) * Math.pow(DAMPING, f)
      this.x[i] += this.vx[i] * f
      this.y[i] += this.vy[i] * f
    }
  }

  private drawStatic() {
    this.draw()
  }

  private draw() {
    const { ctx, dpr } = this
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, this.w, this.h)
    if (!this.ready) return

    const { styles, glow } = this.palette
    for (let b = 0; b < 3; b++) {
      ctx.fillStyle = styles[b]
      if (b === 1 && glow) ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < this.n; i++) {
        if (this.bucket[i] !== b) continue
        const s = this.size[i]
        // 速度越快越亮、越长：拉出一点运动残影
        const sp = Math.abs(this.vx[i]) + Math.abs(this.vy[i])
        if (sp > 2.2) {
          ctx.fillRect(this.x[i] - this.vx[i] * 1.6, this.y[i] - this.vy[i] * 1.6, s, s)
        }
        ctx.fillRect(this.x[i], this.y[i], s, s)
      }
      ctx.globalCompositeOperation = 'source-over'
    }
  }
}
