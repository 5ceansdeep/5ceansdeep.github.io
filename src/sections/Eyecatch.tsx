import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePalette } from '../palette.ts'
import { C as CELL, drawCell } from './Ascii.tsx'
import s from './Eyecatch.module.css'

// 섹션 사이 '아이캐치': 스크롤이 닿으면 화면 전체에 비스듬히 잘린 띠 두 개가 차례로 밀려 들어옴
// (위는 왼쪽에서, 아래는 오른쪽에서) → 3초 뒤 사라짐.
// 그림은 사용자가 준 일러스트의 얼굴 클로즈업(public/eyecatch-face.webp)을 테마 색으로 다시 칠함.
// 일반 테마는 테마 색 세 가지로 칠하고(어두운 곳 → 중간 → 밝은 곳), 아스키 테마는 배경 그림과 같은 칸 무늬로.
// 아래 띠는 색 반전
const IMAGE = '/eyecatch-face.webp'
const HOLD_MS = 3000
// 사원증 섹션 아래로 넘어갈 때 한 번만. 같은 탭(세션)에서는 다시 안 나옴
const SEEN = 'eyecatch-seen'
const seen = () => { try { return sessionStorage.getItem(SEEN) === '1' } catch { return false } }
const markSeen = () => { try { sessionStorage.setItem(SEEN, '1') } catch { /* 저장 못 해도 이 화면에선 phase로 막힘 */ } }

let imgP: Promise<HTMLImageElement> | null = null
const loadImg = () => (imgP ??= new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = IMAGE }))

const rgb = (v: string) => {
  const c = document.createElement('canvas').getContext('2d')!
  c.fillStyle = v; c.fillRect(0, 0, 1, 1)
  return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)]
}
const lum = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

// 얼빡샷: 눈이 위 띠(화면 33%), 입이 아래 띠(72%)에 오도록 크게 확대해서 가운데 놓음.
// 화면이 아주 넓어 양옆이 비면 가장자리를 부드럽게 흐려 밝은 색으로 이어 붙임
const EYE_Y = 0.54, MOUTH_Y = 0.77 // 그림 안에서 눈, 입 높이 (비율)
function placeFace(g: CanvasRenderingContext2D, img: HTMLImageElement, W: number, H: number, light: string) {
  g.fillStyle = light; g.fillRect(0, 0, W, H)
  const h = (H * (0.72 - 0.33)) / (MOUTH_Y - EYE_Y), w = img.width * (h / img.height)
  const x = (W - w) / 2, y = H * 0.33 - EYE_Y * h
  g.drawImage(img, x, y, w, h)
  if (w >= W) return
  const fade = w * 0.12
  for (const [x0, x1] of [[x, x + fade], [x + w, x + w - fade]]) {
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, light); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, fade, H)
  }
}

function paint(c: HTMLCanvasElement, img: HTMLImageElement, ascii: boolean) {
  const W = innerWidth, H = innerHeight
  const css = getComputedStyle(document.documentElement)
  const paper = css.getPropertyValue('--paper').trim(), accent = css.getPropertyValue('--accent').trim(), pop = css.getPropertyValue('--pop').trim()
  const [a, b] = [rgb(paper), rgb(accent)]
  const [dark, light] = lum(a) < lum(b) ? [a, b] : [b, a]
  const g = c.getContext('2d', { willReadFrequently: true })!

  if (ascii) {
    // 칸 하나 = 픽셀 하나로 줄여 밝기를 읽고, 어두울수록 촘촘한 무늬
    const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL)
    const sm = document.createElement('canvas'); sm.width = cols; sm.height = rows
    const sg = sm.getContext('2d', { willReadFrequently: true })!
    placeFace(sg, img, cols, rows, '#ffffff')
    const d = sg.getImageData(0, 0, cols, rows).data
    const dpr = Math.min(devicePixelRatio, 1.5)
    c.width = W * dpr; c.height = H * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.fillStyle = paper; g.fillRect(0, 0, W, H)
    g.fillStyle = accent
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const v = 1 - lum([d[i], d[i + 1], d[i + 2]]) / 255
      const lv = Math.round(Math.min(1, v * 1.4) * 7)
      if (lv > 0) drawCell(g, Math.min(7, lv), x * CELL, y * CELL)
    }
    return
  }

  // 일반 테마: 밝기에 따라 어두운 테마색 → 포인트색 → 밝은 테마색 (세 가지 색 그라데이션)
  c.width = W; c.height = H
  placeFace(g, img, W, H, '#ffffff')
  const im = g.getImageData(0, 0, W, H), d = im.data
  const mid = rgb(pop)
  const lut = new Uint8ClampedArray(256 * 3)
  for (let i = 0; i < 256; i++) {
    const t = i / 255
    const [p, q, f] = t < 0.5 ? [dark, mid, t / 0.5] : [mid, light, (t - 0.5) / 0.5]
    for (let k = 0; k < 3; k++) lut[i * 3 + k] = p[k] + (q[k] - p[k]) * f
  }
  // 밝기 대비를 늘림 (밝은 그림이라 그대로 칠하면 한 색으로 뭉침): 아래 3%, 위 3%를 끝으로 잡아 늘림
  const hist = new Uint32Array(256)
  for (let i = 0; i < d.length; i += 16) hist[Math.round(lum([d[i], d[i + 1], d[i + 2]]))]++
  const total = d.length / 16
  let lo = 0, hi = 255, acc = 0
  for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc > total * 0.03) { lo = i; break } }
  acc = 0
  for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc > total * 0.03) { hi = i; break } }
  for (let i = 0; i < d.length; i += 4) {
    const l = Math.max(0, Math.min(255, Math.round(((lum([d[i], d[i + 1], d[i + 2]]) - lo) / Math.max(1, hi - lo)) * 255)))
    d[i] = lut[l * 3]; d[i + 1] = lut[l * 3 + 1]; d[i + 2] = lut[l * 3 + 2]
  }
  g.putImageData(im, 0, 0)
}

function Band({ flip, img }: { flip?: boolean; img: HTMLImageElement }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const ascii = usePalette() === 'ascii'
  useEffect(() => { paint(ref.current!, img, ascii) }, [img, ascii])
  return (
    <div className={`${s.band} ${flip ? s.flip : ''}`}>
      <canvas ref={ref} />
    </div>
  )
}

export default function Eyecatch({ ep }: { ep: number }) {
  const spot = useRef<HTMLDivElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [phase, setPhase] = useState<'idle' | 'show' | 'out' | 'done'>('idle')

  useEffect(() => {
    if (phase !== 'idle') return
    if (seen()) { setPhase('done'); return }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || seen()) return
      io.disconnect()
      markSeen()
      loadImg().then((i) => { setImg(i); setPhase('show') }).catch(() => setPhase('done'))
    }, { rootMargin: '0px 0px -40% 0px' })
    io.observe(spot.current!)
    // 화면 근처에 오면 그림을 미리 받아 둠
    const pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { loadImg().catch(() => {}); pre.disconnect() } }, { rootMargin: '100% 0px' })
    pre.observe(spot.current!)
    return () => { io.disconnect(); pre.disconnect() }
  }, [phase])

  useEffect(() => {
    if (phase === 'show') { const t = setTimeout(() => setPhase('out'), HOLD_MS); return () => clearTimeout(t) }
    if (phase === 'out') { const t = setTimeout(() => setPhase('done'), 600); return () => clearTimeout(t) }
  }, [phase])

  return (
    <>
      <div ref={spot} className={s.spot} aria-hidden data-ep={ep} />
      {img && (phase === 'show' || phase === 'out') && createPortal(
        <div className={`${s.overlay} ${phase === 'out' ? s.out : ''}`} aria-hidden>
          <Band img={img} />
          <Band img={img} flip />
        </div>,
        document.body,
      )}
    </>
  )
}
