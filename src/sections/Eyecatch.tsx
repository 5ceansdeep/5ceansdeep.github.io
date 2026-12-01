import { useEffect, useRef, useState } from 'react'
import { usePalette } from '../palette.ts'
import s from './Eyecatch.module.css'

// 비트맵 테마(ascii) 전용 '아이캐치': 섹션 들어가기 전, 비스듬히 잘린 띠 두 개가 스크롤할 때 하나씩 밀려 들어옴.
// 위 띠는 눈 클로즈업, 아래 띠는 같은 소녀를 색 반전해서. 그림은 코드로 그린 오리지널 소녀를 네모 망점(하프톤)으로

type Expr = 'smile' | 'wink' | 'surprised' | 'calm'
const CELL = 6 // 망점 한 칸(px)
const INK = '#1c1ca8'

// ── 소녀 그리기 (회색조. 어두울수록 망점이 커짐 = 파랗게). 좌표: 폭 1, 높이 1.5 ──
function drawGirl(g: CanvasRenderingContext2D, expr: Expr) {
  const gray = (v: number) => `rgb(${v * 255},${v * 255},${v * 255})`
  const DARK = gray(0.08), BG = gray(0.22), HAIR = gray(0.5), HAIR_D = gray(0.32), SKIN = gray(0.98), WHITE = gray(1)
  g.lineJoin = 'round'; g.lineCap = 'round'
  g.fillStyle = BG; g.fillRect(-1, -1, 3, 3)
  const outline = (w = 0.012) => { g.strokeStyle = DARK; g.lineWidth = w; g.stroke() }

  // 트윈테일 (머리 양옆 뒤로 길게)
  for (const side of [-1, 1]) {
    g.beginPath()
    g.moveTo(0.5 + side * 0.22, 0.3)
    g.bezierCurveTo(0.5 + side * 0.48, 0.32, 0.5 + side * 0.5, 0.8, 0.5 + side * 0.4, 1.25)
    g.bezierCurveTo(0.5 + side * 0.36, 0.95, 0.5 + side * 0.3, 0.6, 0.5 + side * 0.2, 0.48)
    g.closePath(); g.fillStyle = HAIR; g.fill(); outline()
    // 머리끈
    g.beginPath(); g.ellipse(0.5 + side * 0.24, 0.3, 0.035, 0.05, side * 0.4, 0, 6.283); g.fillStyle = DARK; g.fill()
  }
  // 뒷머리
  g.beginPath(); g.ellipse(0.5, 0.42, 0.29, 0.3, 0, 0, 6.283); g.fillStyle = HAIR; g.fill(); outline()

  // 몸: 세일러복 (어깨 + 칼라 + 리본)
  g.beginPath(); g.moveTo(0.18, 1.5); g.quadraticCurveTo(0.2, 0.88, 0.5, 0.84); g.quadraticCurveTo(0.8, 0.88, 0.82, 1.5); g.closePath()
  g.fillStyle = WHITE; g.fill(); outline()
  g.beginPath(); g.moveTo(0.27, 0.95); g.lineTo(0.5, 1.12); g.lineTo(0.73, 0.95); g.lineTo(0.7, 0.9); g.lineTo(0.5, 1.02); g.lineTo(0.3, 0.9); g.closePath()
  g.fillStyle = HAIR_D; g.fill(); outline(0.008) // 칼라
  g.beginPath(); g.moveTo(0.5, 1.08); g.lineTo(0.42, 1.2); g.lineTo(0.47, 1.22); g.lineTo(0.5, 1.12); g.lineTo(0.53, 1.22); g.lineTo(0.58, 1.2); g.closePath()
  g.fillStyle = DARK; g.fill() // 리본
  // 목
  g.beginPath(); g.rect(0.45, 0.72, 0.1, 0.16); g.fillStyle = SKIN; g.fill()
  g.beginPath(); g.moveTo(0.45, 0.8); g.lineTo(0.45, 0.88); g.moveTo(0.55, 0.8); g.lineTo(0.55, 0.88); outline(0.008)

  // 얼굴: 위는 둥글고 턱은 뾰족하게
  g.beginPath(); g.moveTo(0.27, 0.42)
  g.bezierCurveTo(0.27, 0.2, 0.73, 0.2, 0.73, 0.42)
  g.bezierCurveTo(0.73, 0.6, 0.6, 0.74, 0.5, 0.77)
  g.bezierCurveTo(0.4, 0.74, 0.27, 0.6, 0.27, 0.42)
  g.fillStyle = SKIN; g.fill(); outline()

  // 눈
  const eye = (x: number, closed: boolean) => {
    if (closed) { g.beginPath(); g.moveTo(x - 0.06, 0.5); g.quadraticCurveTo(x, 0.46, x + 0.06, 0.5); outline(0.016); return }
    const ry = expr === 'surprised' ? 0.085 : 0.075
    g.beginPath(); g.ellipse(x, 0.51, 0.052, ry, 0, 0, 6.283); g.fillStyle = DARK; g.fill()
    g.beginPath(); g.ellipse(x, 0.53, 0.034, ry * 0.6, 0, 0, 6.283); g.fillStyle = HAIR_D; g.fill() // 눈동자 안쪽 밝게
    g.fillStyle = WHITE
    g.beginPath(); g.ellipse(x - 0.018, 0.48, 0.016, 0.022, 0, 0, 6.283); g.fill() // 큰 반짝
    g.beginPath(); g.arc(x + 0.02, 0.56, 0.008, 0, 6.283); g.fill() // 작은 반짝
    g.beginPath(); g.moveTo(x - 0.065, 0.45); g.quadraticCurveTo(x, 0.415, x + 0.065, 0.45); outline(0.02) // 윗속눈썹
  }
  eye(0.4, false)
  eye(0.6, expr === 'wink')
  // 눈썹
  g.beginPath(); g.moveTo(0.35, 0.39); g.lineTo(0.44, 0.38); g.moveTo(0.56, 0.38); g.lineTo(0.65, 0.39); outline(0.008)
  // 볼 터치(빗금)
  for (const x of [0.34, 0.66]) for (let i = 0; i < 3; i++) {
    g.beginPath(); g.moveTo(x - 0.03 + i * 0.022, 0.62); g.lineTo(x - 0.04 + i * 0.022, 0.64); outline(0.007)
  }
  // 입
  g.beginPath()
  if (expr === 'surprised') { g.ellipse(0.5, 0.67, 0.018, 0.024, 0, 0, 6.283); g.fillStyle = DARK; g.fill() }
  else if (expr === 'calm') { g.moveTo(0.48, 0.67); g.lineTo(0.52, 0.67); outline(0.009) }
  else { g.moveTo(0.46, 0.66); g.quadraticCurveTo(0.48, 0.69, 0.5, 0.665); g.quadraticCurveTo(0.52, 0.69, 0.54, 0.66); outline(0.009) } // ω

  // 앞머리: 뾰족한 다발들
  g.beginPath(); g.moveTo(0.24, 0.46)
  g.bezierCurveTo(0.22, 0.15, 0.78, 0.15, 0.76, 0.46)
  const tips = [[0.7, 0.36], [0.66, 0.44], [0.6, 0.33], [0.54, 0.42], [0.5, 0.31], [0.45, 0.43], [0.4, 0.32], [0.34, 0.44], [0.3, 0.34]]
  for (let i = 0; i < tips.length; i++) {
    const [x, y] = tips[i]
    g.lineTo(x, y)
  }
  g.closePath(); g.fillStyle = HAIR; g.fill(); outline()
  // 머리 결
  for (const x of [0.36, 0.46, 0.56, 0.64]) { g.beginPath(); g.moveTo(x, 0.22); g.quadraticCurveTo(x - 0.02, 0.28, x - 0.01, 0.34); outline(0.006) }
  // 바보털
  g.beginPath(); g.moveTo(0.5, 0.18); g.bezierCurveTo(0.52, 0.08, 0.62, 0.06, 0.6, 0.12); g.bezierCurveTo(0.58, 0.1, 0.54, 0.12, 0.51, 0.18); g.fillStyle = HAIR; g.fill(); outline(0.008)
}

// 소녀 그림의 일부(crop: 중심 x·y, 폭)를 띠 크기 망점으로. 분홍 바탕 + 파란 망점 (키치하게)
const BG = '#ff6fae'
function render(canvas: HTMLCanvasElement, expr: Expr, crop: [number, number, number]) {
  const W = canvas.clientWidth, H = canvas.clientHeight
  if (!W || !H) return
  const dpr = Math.min(devicePixelRatio, 1.5)
  canvas.width = W * dpr; canvas.height = H * dpr
  const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL)
  // 1) 칸 수만큼 작은 캔버스에 해당 부분을 그림 → 픽셀 하나 = 망점 한 칸 밝기
  const src = document.createElement('canvas'); src.width = cols; src.height = rows
  const sg = src.getContext('2d', { willReadFrequently: true })!
  const [cx, cy, cw] = crop, ch = (cw * rows) / cols
  sg.setTransform(cols / cw, 0, 0, rows / ch, -(cx - cw / 2) * (cols / cw), -(cy - ch / 2) * (rows / ch))
  drawGirl(sg, expr)
  const d = sg.getImageData(0, 0, cols, rows).data
  // 2) 어두운 칸일수록 큰 파란 네모
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.fillStyle = BG
  g.fillRect(0, 0, W, H)
  g.fillStyle = INK
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const dark = 1 - d[(y * cols + x) * 4] / 255
    const size = Math.round((CELL - 1) * Math.sqrt(dark))
    if (size < 1) continue
    const o = (CELL - size) / 2
    g.fillRect(x * CELL + o, y * CELL + o, size, size)
  }
}

// 섹션별 표정
const EXPR: Record<number, Expr> = { 1: 'smile', 2: 'wink', 3: 'surprised', 4: 'calm' }
// 띠 두 개의 구도 (crop: 중심 x, 중심 y, 폭). 위 = 눈, 아래 = 얼굴 아래쪽(볼, 입, 리본)
const SHOTS: [number, number, number][] = [[0.5, 0.5, 0.62], [0.5, 0.72, 0.9]]

function Band({ expr, shot, flip }: { expr: Expr; shot: [number, number, number]; flip?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current!
    const c = el.querySelector('canvas')!
    const draw = () => render(c, expr, shot)
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    // 띠마다 따로: 화면에 40% 들어오면 밀려 들어옴 (한 번만)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => { ro.disconnect(); io.disconnect() }
  }, [expr, shot])
  return (
    <div ref={ref} className={`${s.band} ${flip ? s.flip : ''} ${seen ? s.in : ''}`}>
      <canvas />
    </div>
  )
}

export default function Eyecatch({ ep }: { ep: number }) {
  const on = usePalette() === 'ascii'
  if (!on) return null
  const expr = EXPR[ep]
  return (
    <div className={s.eyecatch} aria-hidden>
      <Band expr={expr} shot={SHOTS[0]} />
      <Band expr={expr} shot={SHOTS[1]} flip />
    </div>
  )
}
