import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import gzhImg from '../../assets/wxgzh.JPG'
import xhsImg from '../../assets/xhs.JPG'
import { socialConfig } from '../../content/homeContent.js'
import type { QrKind } from '../../content/homeContent'
import { EASE_OUT_EXPO } from '../../lib/hooks'
import { lockScroll } from '../../lib/scroll'

const IMAGES: Record<QrKind, string> = { gzh: gzhImg, xhs: xhsImg }

export default function QrModal({ kind, onClose }: { kind: QrKind | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!kind) return
    lockScroll(true)
    const prev = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
      prev?.focus?.()
    }
  }, [kind, onClose])

  return (
    <AnimatePresence>
      {kind && (
        <motion.div
          className="fixed inset-0 z-[130] flex items-center justify-center p-5"
          style={{ background: 'rgb(14 13 11 / 0.72)', backdropFilter: 'blur(10px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-title"
          data-lenis-prevent
        >
          <motion.div
            className="relative w-full max-w-sm overflow-hidden rounded-[1.5rem] p-7 text-center"
            style={{ background: 'var(--paper)', color: 'var(--ink)' }}
            initial={{ y: 40, scale: 0.94, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border text-lg transition-colors hover:bg-black hover:text-white"
              style={{ borderColor: 'rgb(14 13 11 / 0.15)' }}
              aria-label="关闭弹窗"
            >
              ×
            </button>
            <p className="eyebrow" style={{ color: 'var(--copper)' }}>
              {socialConfig[kind].label}
            </p>
            <h3 id="qr-title" className="mt-2 font-serif-cn text-xl font-semibold">
              {socialConfig[kind].modalTitle}
            </h3>
            <p className="mt-1 text-sm" style={{ color: 'rgb(14 13 11 / 0.6)' }}>
              「{socialConfig[kind].name}」
            </p>
            <img
              src={IMAGES[kind]}
              alt={`${socialConfig[kind].label}二维码`}
              className="mx-auto mt-6 max-h-[52vh] rounded-xl border object-contain"
              style={{ borderColor: 'rgb(14 13 11 / 0.1)' }}
            />
            <p className="mt-4 text-xs" style={{ color: 'rgb(14 13 11 / 0.55)' }}>
              {socialConfig[kind].hint}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
