/**
 * 首屏「跃迁」轨道场。
 *
 * 四条倾斜的轨道围绕人像旋转，电子拖着彗尾运行；每隔几秒会有一颗电子
 * 从一条轨道「跃迁」到相邻轨道，留下闪光与光子轨迹。
 * 画面拆成前后两层 canvas：z > 0 的部分画在人像前面，其余画在人像后面，
 * 由此得到轨道「穿过」人物的纵深感。
 */

export interface OrbitCenter {
  x: number
  y: number
  /** 轨道半径的基准长度（CSS px） */
  unit: number
}

interface OrbitDef {
  r: number
  tiltX: number
  tiltZ: number
  speed: number
  style: 'line' | 'dots' | 'dash'
}

interface OrbitParams {
  r: number
  tiltX: number
  tiltZ: number
}

interface Electron {
  orbit: number
  theta: number
  speedMul: number
  tail: number
  size: number
  warm: boolean
  leap: null | { from: number; to: number; t0: number; dur: number; sx: number; sy: number }
}

interface Dust {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  phase: number
  size: number
}

interface Flash {
  x: number
  y: number
  t0: number
  dur: number
  front: boolean
  big: boolean
}

interface Projected {
  x: number
  y: number
  z: number
  s: number
}

type RGB = string // 'r,g,b'

interface Palette {
  /** 轨道线、尘埃、冷色电子 */
  line: RGB
  /** 暖色电子的彗尾 */
  warm: RGB
  /** 跃迁中的电子、闪光 */
  hot: RGB
  lineAlpha: number
  glowAlpha: number
  glowMode: GlobalCompositeOperation
}

/** 夜：电子是青色（AI），跃迁时变琥珀（人的判断）；昼：像一张蓝图上的轨道示意 */
const PALETTES: Record<'dark' | 'light', Palette> = {
  dark: { line: '211,220,242', warm: '92,200,255', hot: '255,181,71', lineAlpha: 1, glowAlpha: 1, glowMode: 'lighter' },
  light: { line: '20,32,64', warm: '10,111,168', hot: '160,92,12', lineAlpha: 1.25, glowAlpha: 0.55, glowMode: 'source-over' },
}

const ORBITS: OrbitDef[] = [
  { r: 0.56, tiltX: 1.2, tiltZ: -0.34, speed: 0.5, style: 'line' },
  { r: 0.8, tiltX: 1.28, tiltZ: 0.16, speed: -0.34, style: 'dots' },
  { r: 1.05, tiltX: 1.33, tiltZ: -0.1, speed: 0.24, style: 'line' },
  { r: 1.38, tiltX: 1.24, tiltZ: 0.28, speed: -0.16, style: 'dash' },
]

const ELECTRONS_PER_ORBIT = [3, 3, 4, 3]
const SEGMENTS = 168
const TAIL_STEPS = 26
const PERSPECTIVE = 2.6 // 以 unit 为单位的视距

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

function makeGlowSprite(rgb: string, size = 64) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, `rgba(${rgb},1)`)
  grad.addColorStop(0.18, `rgba(${rgb},0.55)`)
  grad.addColorStop(0.5, `rgba(${rgb},0.12)`)
  grad.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  return c
}

export class OrbitField {
  private back: HTMLCanvasElement
  private front: HTMLCanvasElement
  private bctx: CanvasRenderingContext2D
  private fctx: CanvasRenderingContext2D
  private getCenter: () => OrbitCenter
  private reduced: boolean

  private w = 0
  private h = 0
  private dpr = 1
  private center: OrbitCenter = { x: 0, y: 0, unit: 300 }

  private electrons: Electron[] = []
  private dust: Dust[] = []
  private flashes: Flash[] = []
  private pal: Palette = PALETTES.dark
  private warmSprite = makeGlowSprite('255,196,120')
  private hotSprite = makeGlowSprite('255,236,205')

  private raf = 0
  private running = false
  private last = 0
  private time = 0
  private introStart = -1
  private nextLeap = 2200

  private gx = 0.06
  private gy = 0
  private tgx = 0.06
  private tgy = 0
  private progress = 0
  private offsetY = 0

  private ringPts: Projected[] = Array.from({ length: SEGMENTS + 1 }, () => ({ x: 0, y: 0, z: 0, s: 1 }))
  private tmp: Projected = { x: 0, y: 0, z: 0, s: 1 }

  constructor(
    back: HTMLCanvasElement,
    front: HTMLCanvasElement,
    getCenter: () => OrbitCenter,
    reduced = false,
    theme: 'dark' | 'light' = 'dark',
  ) {
    this.back = back
    this.front = front
    this.bctx = back.getContext('2d')!
    this.fctx = front.getContext('2d')!
    this.getCenter = getCenter
    this.reduced = reduced
    this.applyPalette(theme)

    ORBITS.forEach((_, oi) => {
      const n = ELECTRONS_PER_ORBIT[oi]
      for (let k = 0; k < n; k++) {
        this.electrons.push({
          orbit: oi,
          theta: (k / n) * Math.PI * 2 + Math.random() * 0.8,
          speedMul: 0.85 + Math.random() * 0.35,
          tail: 0.55 + Math.random() * 0.75,
          size: 1.5 + Math.random() * 1.1,
          warm: k !== 0,
          leap: null,
        })
      }
    })

    for (let i = 0; i < 150; i++) {
      this.dust.push({
        x: (Math.random() * 2 - 1) * 1.9,
        y: (Math.random() * 2 - 1) * 1.1,
        z: (Math.random() * 2 - 1) * 1.2,
        vx: (Math.random() - 0.5) * 0.004,
        vy: -0.002 - Math.random() * 0.006,
        phase: Math.random() * Math.PI * 2,
        size: Math.random() < 0.85 ? 1 : 1.6,
      })
    }

    this.resize()
  }

  resize() {
    const rect = this.back.getBoundingClientRect()
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.w = Math.max(1, rect.width)
    this.h = Math.max(1, rect.height)
    for (const c of [this.back, this.front]) {
      c.width = Math.round(this.w * this.dpr)
      c.height = Math.round(this.h * this.dpr)
    }
    this.center = this.getCenter()
    if (!this.running) this.draw(this.reduced ? 1 : Math.max(0, this.introProgress()))
  }

  setTheme(theme: 'dark' | 'light') {
    this.applyPalette(theme)
    if (!this.running) this.draw(this.reduced ? 1 : this.introProgress())
  }

  private applyPalette(theme: 'dark' | 'light') {
    this.pal = PALETTES[theme]
    if (theme === 'dark') {
      this.warmSprite = makeGlowSprite('120,212,255')
      this.hotSprite = makeGlowSprite('255,214,150')
    } else {
      this.warmSprite = makeGlowSprite('30,130,190')
      this.hotSprite = makeGlowSprite('200,125,40')
    }
  }

  setPointer(nx: number, ny: number) {
    this.tgy = nx * 0.24
    this.tgx = 0.06 - ny * 0.16
  }

  /** 0 = 首屏完整可见，1 = 首屏已滚出；offsetY 让轨道中心跟随人像的视差位移 */
  setProgress(p: number, offsetY = 0) {
    this.progress = Math.min(1, Math.max(0, p))
    this.offsetY = offsetY
    if (!this.running) this.draw(this.reduced ? 1 : this.introProgress())
  }

  beginIntro() {
    this.introStart = this.time
  }

  start() {
    if (this.running) return
    if (this.reduced) {
      this.introStart = -1e6
      this.draw(1)
      return
    }
    this.running = true
    this.last = performance.now()
    const loop = (now: number) => {
      if (!this.running) return
      // rAF 时间戳可能早于 start() 里取的 performance.now()，需钳到非负
      const dt = Math.max(0, Math.min(64, now - this.last))
      this.last = now
      this.step(dt)
      this.draw(this.introProgress())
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

  private introProgress() {
    if (this.introStart < 0) return 0
    return Math.min(1, (this.time - this.introStart) / 2400)
  }

  private orbitParams(e: Electron): OrbitParams {
    if (!e.leap) return ORBITS[e.orbit]
    const a = ORBITS[e.leap.from]
    const b = ORBITS[e.leap.to]
    const t = easeInOutCubic(Math.min(1, (this.time - e.leap.t0) / e.leap.dur))
    return {
      r: a.r + (b.r - a.r) * t,
      tiltX: a.tiltX + (b.tiltX - a.tiltX) * t,
      tiltZ: a.tiltZ + (b.tiltZ - a.tiltZ) * t,
    }
  }

  private project(o: OrbitParams, theta: number, out: Projected) {
    const { unit } = this.center
    const scale = unit * (1 + this.progress * 0.55)
    const x0 = o.r * Math.cos(theta)
    const y0 = o.r * Math.sin(theta)
    const y1 = y0 * Math.cos(o.tiltX)
    const z1 = y0 * Math.sin(o.tiltX)
    const cz = Math.cos(o.tiltZ)
    const sz = Math.sin(o.tiltZ)
    const x2 = x0 * cz - y1 * sz
    const y2 = x0 * sz + y1 * cz
    this.rotateGlobal(x2, y2, z1, scale, out)
  }

  private rotateGlobal(x: number, y: number, z: number, scale: number, out: Projected) {
    const cy = Math.cos(this.gy)
    const sy = Math.sin(this.gy)
    const cx = Math.cos(this.gx)
    const sx = Math.sin(this.gx)
    const x3 = x * cy + z * sy
    const z3 = -x * sy + z * cy
    const y4 = y * cx - z3 * sx
    const z4 = y * sx + z3 * cx
    const s = PERSPECTIVE / (PERSPECTIVE - z4)
    out.x = this.center.x + x3 * s * scale
    out.y = this.center.y + this.offsetY + y4 * s * scale
    out.z = z4
    out.s = s
  }

  private step(dt: number) {
    this.time += dt
    const sec = dt / 1000

    // 指针视差 + 轻微的呼吸摆动
    const idleY = Math.sin(this.time * 0.00018) * 0.05
    const idleX = Math.cos(this.time * 0.00013) * 0.025
    this.gx += (this.tgx + idleX - this.gx) * 0.045
    this.gy += (this.tgy + idleY - this.gy) * 0.045

    for (const e of this.electrons) {
      const base = e.leap ? ORBITS[e.leap.to] : ORBITS[e.orbit]
      e.theta += base.speed * e.speedMul * sec
      if (e.leap && this.time - e.leap.t0 >= e.leap.dur) {
        e.orbit = e.leap.to
        e.leap = null
        this.project(ORBITS[e.orbit], e.theta, this.tmp)
        this.flashes.push({ x: this.tmp.x, y: this.tmp.y, t0: this.time, dur: 1100, front: this.tmp.z > 0, big: true })
      }
    }

    for (const d of this.dust) {
      d.x += d.vx * sec * 10
      d.y += d.vy * sec * 10
      if (d.y < -1.2) d.y = 1.2
      if (d.x > 2) d.x = -2
      if (d.x < -2) d.x = 2
    }

    // 安排下一次跃迁
    if (this.introProgress() >= 1 && this.time > this.nextLeap) {
      this.nextLeap = this.time + 1500 + Math.random() * 1900
      const candidates = this.electrons.filter((e) => !e.leap)
      const e = candidates[Math.floor(Math.random() * candidates.length)]
      if (e) {
        const dir = e.orbit === 0 ? 1 : e.orbit === ORBITS.length - 1 ? -1 : Math.random() < 0.6 ? 1 : -1
        this.project(ORBITS[e.orbit], e.theta, this.tmp)
        e.leap = { from: e.orbit, to: e.orbit + dir, t0: this.time, dur: 900, sx: this.tmp.x, sy: this.tmp.y }
        this.flashes.push({ x: this.tmp.x, y: this.tmp.y, t0: this.time, dur: 700, front: this.tmp.z > 0, big: false })
      }
    }

    this.flashes = this.flashes.filter((f) => this.time - f.t0 < f.dur)
  }

  private draw(intro: number) {
    const { bctx, fctx, dpr } = this
    for (const ctx of [bctx, fctx]) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, this.w, this.h)
    }
    if (intro <= 0) return

    const fade = 1 - this.progress * 0.85
    const introEase = easeOutExpo(intro)

    this.drawDust(introEase * fade)
    this.drawRings(intro, fade)
    this.drawElectrons(introEase * fade)
    this.drawFlashes(fade)
  }

  private drawDust(alpha: number) {
    const scale = this.center.unit * (1 + this.progress * 0.55)
    for (const d of this.dust) {
      this.rotateGlobal(d.x, d.y, d.z, scale, this.tmp)
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 0.0009 + d.phase))
      const ctx = this.tmp.z > 0 ? this.fctx : this.bctx
      ctx.fillStyle = `rgba(${this.pal.line},${(0.08 + 0.32 * tw) * alpha * Math.min(1.2, this.tmp.s) * this.pal.lineAlpha})`
      const s = d.size * this.tmp.s
      ctx.fillRect(this.tmp.x, this.tmp.y, s, s)
    }
  }

  private drawRings(intro: number, fade: number) {
    const sweep = easeInOutCubic(Math.min(1, intro * 1.25))
    ORBITS.forEach((o, oi) => {
      const lag = Math.max(0, Math.min(1, sweep * 1.4 - oi * 0.12))
      const maxSeg = Math.floor(SEGMENTS * lag)
      if (maxSeg < 2) return
      const start = oi * 0.9 // 每条轨道从不同角度开始描绘
      for (let i = 0; i <= maxSeg; i++) {
        this.project(o, start + (i / SEGMENTS) * Math.PI * 2, this.ringPts[i])
      }

      if (o.style === 'dots') {
        for (let i = 0; i <= maxSeg; i += 2) {
          const p = this.ringPts[i]
          const ctx = p.z > 0 ? this.fctx : this.bctx
          ctx.fillStyle = `rgba(${this.pal.line},${(p.z > 0 ? 0.34 : 0.16) * fade * this.pal.lineAlpha})`
          const s = 1.1 * p.s
          ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s)
        }
        return
      }

      for (const layer of [0, 1] as const) {
        const ctx = layer ? this.fctx : this.bctx
        ctx.beginPath()
        let pen = false
        for (let i = 0; i <= maxSeg; i++) {
          const p = this.ringPts[i]
          const inLayer = layer ? p.z > 0 : p.z <= 0
          if (inLayer) {
            if (!pen) ctx.moveTo(p.x, p.y)
            else ctx.lineTo(p.x, p.y)
            pen = true
          } else pen = false
        }
        const a = (layer ? 0.2 : 0.09) * fade * (o.style === 'dash' ? 1.3 : 1) * this.pal.lineAlpha
        ctx.strokeStyle = `rgba(${this.pal.line},${a})`
        ctx.lineWidth = layer ? 0.9 : 0.7
        ctx.setLineDash(o.style === 'dash' ? [2, 7] : [])
        ctx.stroke()
      }
      this.fctx.setLineDash([])
      this.bctx.setLineDash([])
    })
  }

  private drawElectrons(alpha: number) {
    const p = this.tmp
    for (const e of this.electrons) {
      const o = this.orbitParams(e)
      const dir = Math.sign((e.leap ? ORBITS[e.leap.to] : ORBITS[e.orbit]).speed)
      const leaping = !!e.leap
      let px = 0
      let py = 0
      for (let k = TAIL_STEPS; k >= 0; k--) {
        const th = e.theta - dir * (k / TAIL_STEPS) * e.tail
        this.project(o, th, p)
        if (k < TAIL_STEPS) {
          const t = 1 - k / TAIL_STEPS
          const ctx = p.z > 0 ? this.fctx : this.bctx
          const depth = p.z > 0 ? 1 : 0.55
          ctx.strokeStyle = e.warm || leaping
            ? `rgba(${leaping ? this.pal.hot : this.pal.warm},${t * t * 0.9 * alpha * depth})`
            : `rgba(${this.pal.line},${t * t * 0.75 * alpha * depth})`
          ctx.lineWidth = Math.max(0.3, e.size * t * p.s * (leaping ? 1.3 : 1))
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(px, py)
          ctx.lineTo(p.x, p.y)
          ctx.stroke()
        }
        px = p.x
        py = p.y
      }

      // 电子头部的辉光
      const ctx = p.z > 0 ? this.fctx : this.bctx
      const glow = (e.warm ? 26 : 20) * p.s * (leaping ? 1.6 : 1)
      ctx.globalCompositeOperation = this.pal.glowMode
      ctx.globalAlpha = alpha * (p.z > 0 ? 0.95 : 0.5) * this.pal.glowAlpha
      ctx.drawImage(leaping ? this.hotSprite : this.warmSprite, p.x - glow / 2, p.y - glow / 2, glow, glow)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'

      // 跃迁中的光子轨迹
      if (e.leap) {
        const t = Math.min(1, (this.time - e.leap.t0) / e.leap.dur)
        const g = this.fctx.createLinearGradient(e.leap.sx, e.leap.sy, p.x, p.y)
        g.addColorStop(0, `rgba(${this.pal.hot},0)`)
        g.addColorStop(1, `rgba(${this.pal.hot},${0.75 * (1 - t * 0.6) * alpha})`)
        this.fctx.strokeStyle = g
        this.fctx.lineWidth = 0.8
        this.fctx.setLineDash([1, 4])
        this.fctx.beginPath()
        this.fctx.moveTo(e.leap.sx, e.leap.sy)
        this.fctx.lineTo(p.x, p.y)
        this.fctx.stroke()
        this.fctx.setLineDash([])
      }
    }
  }

  private drawFlashes(fade: number) {
    for (const f of this.flashes) {
      const t = Math.min(1, Math.max(0, (this.time - f.t0) / f.dur))
      const ctx = f.front ? this.fctx : this.bctx
      const r = (f.big ? 46 : 26) * easeOutExpo(t)
      const a = (1 - t) * fade
      ctx.strokeStyle = `rgba(${this.pal.hot},${a * (f.big ? 0.75 : 0.5)})`
      ctx.lineWidth = f.big ? 1.1 : 0.8
      ctx.beginPath()
      ctx.arc(f.x, f.y, r, 0, Math.PI * 2)
      ctx.stroke()
      if (f.big) {
        ctx.strokeStyle = `rgba(${this.pal.hot},${a * 0.3})`
        ctx.beginPath()
        ctx.arc(f.x, f.y, r * 1.7, 0, Math.PI * 2)
        ctx.stroke()
      }
      const gs = (f.big ? 90 : 54) * (1 - t * 0.5)
      ctx.globalCompositeOperation = this.pal.glowMode
      ctx.globalAlpha = a * this.pal.glowAlpha
      ctx.drawImage(this.hotSprite, f.x - gs / 2, f.y - gs / 2, gs, gs)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
  }
}
