import { useEffect, useRef } from 'react'
import { usePalette } from '../palette.ts'

// 아스키 아트 테마 배경: 그림이 화면 위에서 무작위로 떨어지다 바닥에 닿으면 글자 하나하나로 부서져
// 모래처럼 흩어지고 쌓였다가 사라짐. 'ascii' 테마일 때만. 움직임 줄이기 설정이면 아무것도 안 그림

// 그림은 손으로 안 그리고 만들어 냄: 음영 있는 도형을 작은 캔버스에 그려 픽셀 밝기 → 글자 밀도로 바꿈
// (밝을수록 빽빽한 글자. 레퍼런스처럼 명암이 글자로 표현됨)
const RAMP = " .'`^,:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"
type Shape = { aspect: number; draw: (g: CanvasRenderingContext2D) => void } // 단위 정사각형(0~1)에 그림. aspect = 높이/폭
const radial = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r)
  gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#222')
  return gr
}
const SHAPES: Shape[] = [
  { aspect: 1, draw: (g) => { // 빛 받은 구 + 위도·경도선 (레퍼런스 ④)
    g.fillStyle = radial(g, 0.35, 0.3, 0.75); g.beginPath(); g.arc(0.5, 0.5, 0.48, 0, 6.283); g.fill()
    g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 0.025
    for (const k of [0.15, 0.32, 0.48]) { g.beginPath(); g.ellipse(0.5, 0.5, k, 0.48, 0, 0, 6.283); g.stroke() }
    for (const y of [0.2, 0.35, 0.5, 0.65, 0.8]) { const w = Math.sqrt(0.48 ** 2 - (y - 0.5) ** 2); g.beginPath(); g.moveTo(0.5 - w, y); g.lineTo(0.5 + w, y); g.stroke() }
  } },
  { aspect: 1.5, draw: (g) => { // 8분음표 (레퍼런스 ②)
    g.fillStyle = radial(g, 0.3, 0.8, 0.5)
    g.beginPath(); g.ellipse(0.32, 0.82, 0.22, 0.14, -0.4, 0, 6.283); g.fill()
    g.fillRect(0.47, 0.08, 0.08, 0.72)
    g.beginPath(); g.moveTo(0.55, 0.08); g.bezierCurveTo(0.6, 0.3, 0.95, 0.35, 0.82, 0.65); g.bezierCurveTo(0.85, 0.4, 0.65, 0.35, 0.55, 0.3); g.fill()
  } },
  { aspect: 1, draw: (g) => { // 플로피 디스크 (CABINET)
    const gr = g.createLinearGradient(0, 0, 1, 1); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#555'); g.fillStyle = gr
    g.beginPath(); g.moveTo(0.05, 0.05); g.lineTo(0.85, 0.05); g.lineTo(0.95, 0.15); g.lineTo(0.95, 0.95); g.lineTo(0.05, 0.95); g.fill()
    g.fillStyle = '#000'; g.fillRect(0.25, 0.05, 0.5, 0.3); g.fillStyle = '#bbb'; g.fillRect(0.55, 0.09, 0.12, 0.22)
    g.fillStyle = '#e8e8e8'; g.fillRect(0.15, 0.5, 0.7, 0.4)
  } },
  { aspect: 1, draw: (g) => { // 반짝이 별 ✦
    g.fillStyle = radial(g, 0.5, 0.5, 0.5); g.beginPath()
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? 0.1 : 0.48; g.lineTo(0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)) }
    g.fill()
  } },
  { aspect: 0.9, draw: (g) => { // 하트
    g.fillStyle = radial(g, 0.35, 0.3, 0.8); g.beginPath()
    g.moveTo(0.5, 0.95); g.bezierCurveTo(-0.1, 0.5, 0.1, -0.05, 0.5, 0.25); g.bezierCurveTo(0.9, -0.05, 1.1, 0.5, 0.5, 0.95); g.fill()
  } },
  { aspect: 1, draw: (g) => { // 초승달
    g.fillStyle = radial(g, 0.3, 0.4, 0.7); g.beginPath(); g.arc(0.5, 0.5, 0.46, 0, 6.283); g.fill()
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0.68, 0.38, 0.38, 0, 6.283); g.fill()
    g.globalCompositeOperation = 'source-over'
  } },
]
const FONT = 13 // px
const CW = FONT * 0.6, LH = FONT * 1.1 // 글자 한 칸 폭·줄 높이 (고정폭 글꼴)
const SPAWN_MS = 2200 // 새 그림 떨어뜨리는 간격
const GRAVITY = 900 // px/s²
const MAX_GRAINS = 3500 // 바닥에 남는 글자 알갱이 최대 수 (넘으면 오래된 것부터 지움)
const GRAIN_LIFE = 40 // 초, 바닥에 쌓인 알갱이가 사라지기까지 (바닥이 페이지 맨 끝이라 내려가 볼 때까지 남아 있게)
const MAX_SPEED = 260 // px/s, 그림 낙하 최고 속도. 페이지가 길어서 끝없이 빨라지지 않게
const MAX_PIECES = 14 // 동시에 떨어지는 그림 수 (화면 밖에서 떨어지는 중인 것 포함)

// 도형 → 글자 줄들. cols칸 폭, 줄 수는 글자 칸 비율(CW/LH)로 맞춰서 찌그러지지 않게
function toAscii(shape: Shape, cols: number) {
  const rows = Math.round((cols * shape.aspect * CW) / LH)
  const c = document.createElement('canvas'); c.width = cols; c.height = rows
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.setTransform(cols, 0, 0, rows, 0, 0)
  shape.draw(g)
  const d = g.getImageData(0, 0, cols, rows).data
  return Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => {
    const i = (y * cols + x) * 4, v = (d[i] / 255) * (d[i + 3] / 255)
    return v < 0.04 ? ' ' : RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))]
  }).join(''))
}

type Piece = { art: string[]; x: number; y: number; vy: number }
type Grain = { ch: string; x: number; y: number; vx: number; vy: number; rest: number; age: number }

export default function Ascii() {
  const on = usePalette() === 'ascii'
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const c = ref.current!
    const g = c.getContext('2d')!
    let w = 0, h = 0
    const size = () => {
      const dpr = Math.min(devicePixelRatio, 2)
      w = innerWidth; h = innerHeight
      c.width = w * dpr; c.height = h * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    addEventListener('resize', size)
    const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#eee'

    // 도형마다 크기 두 가지씩 미리 만들어 둠
    const ARTS = SHAPES.flatMap((sh) => [toAscii(sh, 40), toAscii(sh, 60)])
    const pieces: Piece[] = []
    const grains: Grain[] = []
    // 바닥 높이를 칸마다 기억 → 알갱이가 그 위에 쌓여 모래 언덕처럼
    let floor: number[] = []
    const col = (x: number) => Math.max(0, Math.min(floor.length - 1, Math.floor(x / CW)))
    // 좌표는 전부 페이지 기준(스크롤 포함). 바닥 = 마지막 섹션 끝 = 문서 맨 아래
    let bottomY = 0
    const resetFloor = () => { bottomY = document.documentElement.scrollHeight; floor = Array.from({ length: Math.ceil(w / CW) + 1 }, () => bottomY) }
    resetFloor()
    addEventListener('resize', resetFloor)

    const spawn = () => {
      const art = ARTS[Math.floor(Math.random() * ARTS.length)]
      const width = Math.max(...art.map((l) => l.length)) * CW
      // 지금 보고 있는 화면 바로 위에서 떨어지기 시작
      pieces.push({ art, x: Math.random() * Math.max(1, w - width), y: scrollY - art.length * LH, vy: 40 + Math.random() * 80 })
    }
    // 부서지기: 공백 아닌 글자마다 알갱이 하나, 위·옆으로 튀게
    const shatter = (p: Piece) => {
      p.art.forEach((line, r) => [...line].forEach((ch, k) => {
        if (ch === ' ') return
        grains.push({
          ch, x: p.x + k * CW, y: p.y + r * LH,
          vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 260 - 40, rest: 0, age: 0,
        })
      }))
      if (grains.length > MAX_GRAINS) grains.splice(0, grains.length - MAX_GRAINS)
    }

    let raf = 0, last = performance.now(), nextSpawn = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (document.documentElement.scrollHeight !== bottomY) resetFloor() // 페이지 길이가 바뀌면(이미지 로드 등) 바닥 다시
      if (now > nextSpawn && pieces.length < MAX_PIECES) { spawn(); nextSpawn = now + SPAWN_MS * (0.6 + Math.random() * 0.8) }

      g.clearRect(0, 0, w, h)
      g.font = `${FONT}px 'Courier Prime', monospace`
      g.textBaseline = 'top'
      g.fillStyle = color

      // 떨어지는 그림
      g.globalAlpha = 0.5
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i]
        p.vy = Math.min(MAX_SPEED, p.vy + GRAVITY * 0.35 * dt) // 그림은 천천히 (종이처럼)
        p.y += p.vy * dt
        const bottom = p.y + p.art.length * LH
        if (bottom >= bottomY - 2) { shatter(p); pieces.splice(i, 1); continue }
        const sy = p.y - scrollY // 화면 위치
        if (sy > h || sy + p.art.length * LH < 0) continue // 화면 밖이면 안 그림
        p.art.forEach((line, r) => g.fillText(line, p.x, sy + r * LH))
      }

      // 모래 알갱이: 튀었다가 떨어져 바닥(또는 먼저 쌓인 알갱이 위)에 멈춤, 쌓인 뒤 서서히 사라짐
      for (let i = grains.length - 1; i >= 0; i--) {
        const q = grains[i]
        if (!q.rest) {
          q.vy += GRAVITY * dt
          q.x += q.vx * dt; q.y += q.vy * dt
          q.vx *= 0.98
          if (q.x < 0 || q.x > w) q.vx *= -0.5
          const k = col(q.x)
          if (q.y + LH >= floor[k]) { // 닿음 → 그 칸 위에 얹고 칸 높이를 올림
            q.y = floor[k] - LH * 0.7
            floor[k] -= LH * 0.35
            q.rest = 1
          }
        } else {
          q.age += dt
          if (q.age > GRAIN_LIFE) { floor[col(q.x)] = Math.min(bottomY, floor[col(q.x)] + LH * 0.35); grains.splice(i, 1); continue }
        }
        const sy = q.y - scrollY
        if (sy < -LH || sy > h) continue
        g.globalAlpha = 0.4 * (q.rest ? 1 - q.age / GRAIN_LIFE : 1)
        g.fillText(q.ch, q.x, sy)
      }
      g.globalAlpha = 1
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('resize', resetFloor) }
  }, [on])

  if (!on) return null
  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', zIndex: -1, pointerEvents: 'none' }}
    />
  )
}
