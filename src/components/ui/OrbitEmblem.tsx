import { useReducedMotion } from '../../lib/hooks'

/** n 条轨道的徽记：能级越高，轨道越多。核心琥珀（人），电子青色（AI）；线宽不随尺寸缩放 */
export function OrbitEmblem({ level, size = 92, className }: { level: number; size?: number; className?: string }) {
  const reduced = useReducedMotion()
  // 72 单位的 viewBox 被放大到 size 像素；电子与核按比例缩小，保持屏幕上的视觉尺寸稳定
  const k = Math.min(1, 92 / size)
  const electronR = Math.max(0.42, 1.9 * k * 1.6)
  const nucleusR = Math.max(1.1, 3.2 * k * 1.5)
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" className={`orbit-emblem overflow-visible ${className ?? ''}`} aria-hidden>
      <circle cx="36" cy="36" r={nucleusR} fill="var(--hu)" />
      {Array.from({ length: level }).map((_, i) => {
        const rx = 20 + i * 7.5
        const ry = rx * 0.38
        const rot = -24 + i * 38
        const path = `M ${36 - rx},36 a ${rx},${ry} 0 1,0 ${rx * 2},0 a ${rx},${ry} 0 1,0 ${-rx * 2},0`
        return (
          <g key={i} transform={`rotate(${rot} 36 36)`}>
            <path d={path} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <circle className="electron" r={electronR} fill="var(--ai)" cx={reduced ? 36 - rx : undefined} cy={reduced ? 36 : undefined}>
              {!reduced && <animateMotion dur={`${3.2 + i * 1.6}s`} repeatCount="indefinite" path={path} />}
            </circle>
          </g>
        )
      })}
    </svg>
  )
}
