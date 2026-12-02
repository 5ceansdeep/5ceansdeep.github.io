import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import s from './SidePanel.module.css'

// 자세한 내용은 오른쪽에서 밀려 나오는 패널로 (프로젝트 트러블슈팅, With AI 공통).
// Esc, 바깥 누르기, 닫기 버튼으로 닫힘. 열려 있는 동안 페이지 스크롤은 멈춤
export function SidePanel({ kicker, title, onClose, children }: { kicker: string; title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [out, setOut] = useState(false)
  const close = () => setOut(true)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    box.current?.focus()
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOut(true) }
    addEventListener('keydown', onKey)
    return () => { removeEventListener('keydown', onKey); html.style.overflow = prev; back?.focus() }
  }, [])
  useEffect(() => {
    if (!out) return
    const t = setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280)
    return () => clearTimeout(t)
  }, [out, onClose])
  return createPortal(
    <div className={`${s.scrim} ${out ? s.closing : ''}`} onClick={close}>
      <div ref={box} className={s.sheet} role="dialog" aria-modal="true" aria-labelledby="side-panel-title" tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className={s.sheetTop}>
          <p className={s.kicker}>{kicker}</p>
          <button type="button" className={s.close} onClick={close} aria-label="닫기">닫기</button>
        </div>
        <h3 id="side-panel-title" className={s.title}>{title}</h3>
        {children}
      </div>
    </div>,
    document.body,
  )
}
