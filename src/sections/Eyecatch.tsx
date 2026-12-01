import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePalette } from '../palette.ts'
import { drawGyaru } from './gyaru.ts'
import s from './Eyecatch.module.css'

// 비트맵 테마(ascii) 전용 '아이캐치': 섹션 사이 자리에 스크롤이 닿으면 화면 전체에
// 비스듬히 잘린 띠 두 개가 차례로 밀려 들어옴 (위는 왼쪽에서, 아래는 오른쪽에서) → 3초 뒤 사라짐.
// 그림은 코드로 그린 오리지널 갸루 소녀(gyaru.ts). 위 띠는 그대로, 아래 띠는 색 반전.
// 나중에 그림 파일로 바꾸려면 IMAGE에 public/ 경로를 넣으면 됨
const IMAGE: string | undefined = undefined
const HOLD_MS = 3000

function Band({ flip }: { flip?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (IMAGE) return
    const c = ref.current!
    const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio, 1.5)
    c.width = W * dpr; c.height = H * dpr
    const g = c.getContext('2d')!
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawGyaru(g, W, H)
  }, [])
  return (
    <div className={`${s.band} ${flip ? s.flip : ''}`}>
      {IMAGE ? <img src={IMAGE} alt="" /> : <canvas ref={ref} />}
    </div>
  )
}

export default function Eyecatch({ ep }: { ep: number }) {
  const on = usePalette() === 'ascii'
  const spot = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'idle' | 'show' | 'out' | 'done'>('idle')

  useEffect(() => {
    if (!on || phase !== 'idle') return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPhase('show'); io.disconnect() } }, { rootMargin: '0px 0px -40% 0px' })
    io.observe(spot.current!)
    return () => io.disconnect()
  }, [on, phase])

  useEffect(() => {
    if (phase === 'show') { const t = setTimeout(() => setPhase('out'), HOLD_MS); return () => clearTimeout(t) }
    if (phase === 'out') { const t = setTimeout(() => setPhase('done'), 600); return () => clearTimeout(t) }
  }, [phase])

  if (!on) return null
  return (
    <>
      <div ref={spot} className={s.spot} aria-hidden data-ep={ep} />
      {(phase === 'show' || phase === 'out') && createPortal(
        <div className={`${s.overlay} ${phase === 'out' ? s.out : ''}`} aria-hidden>
          <Band />
          <Band flip />
        </div>,
        document.body,
      )}
    </>
  )
}
