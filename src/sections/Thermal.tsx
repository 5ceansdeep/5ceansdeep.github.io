import { useEffect, useRef } from 'react'
import { usePalette } from '../palette.ts'
import s from './Thermal.module.css'

// 열화상(그라디언트 맵) 배경: 천천히 떠다니는 덩어리들의 밝기장을 작은 캔버스에 그리고,
// 밝기 → 색표(크림 → 파랑 띠 → 노랑 → 주황 → 빨강 → 고동)로 바꾼 뒤 CSS로 크게 늘려 번지게 함.
// 'thermal' 테마일 때만 켜짐. 움직임 줄이기 설정이면 한 장만 그림

// 밝기 0~1 → 색. 낮은 쪽이 바탕(크림), 파랑은 얇은 띠라서 덩어리 둘레에 테두리처럼 생김
const STOPS: [number, string][] = [
  [0.0, '#e4dfc8'], [0.2, '#dfdcbf'], [0.3, '#c9d6ad'], // 크림 → 옅은 연두
  [0.36, '#4a6ad8'], [0.43, '#3f5fd0'],                 // 파랑 띠
  [0.5, '#f4c25a'], [0.62, '#f2953f'],                  // 노랑 → 주황
  [0.78, '#d8402f'], [0.9, '#a81f33'], [1.0, '#3a0d14'], // 빨강 → 고동
]
const W = 200 // 캔버스 가로 픽셀. 크게 할수록 선명하지만 느려짐 (CSS blur로 번지게 하니 이 정도면 충분)
const SPEED = 0.05 // 덩어리 떠다니는 속도
const HAND = { s: 0.045, a: 0.62 } // 커서 = 손 하나만큼의 열. 마우스 따라다니며 그 자리를 데움
const temp = (v: number) => 18 + v * 24 // 밝기 → 화면에 찍는 온도(°C). 크림 18°, 빨강 ≈ 40°
// 덩어리: 중심이 도는 자리(cx, cy), 도는 반경(rx, ry), 크기(s), 세기(a), 위상(p). 좌표는 화면 비율(0~1)
// 가장자리에 붙여 둬서 가운데(글자 자리)는 대부분 크림. s는 화면 폭 대비 퍼짐, a가 1 가까우면 가운데가 빨강까지 달아오름
const BLOBS = [
  { cx: 0.0, cy: 0.22, rx: 0.05, ry: 0.1, s: 0.11, a: 0.95, p: 0 },
  { cx: 1.0, cy: 0.8, rx: 0.05, ry: 0.1, s: 0.12, a: 1.0, p: 2 },
  { cx: 0.93, cy: 0.05, rx: 0.06, ry: 0.04, s: 0.08, a: 0.8, p: 4 },
  { cx: 0.15, cy: 1.02, rx: 0.1, ry: 0.03, s: 0.1, a: 0.85, p: 1 },
  { cx: 0.5, cy: 0.5, rx: 0.32, ry: 0.3, s: 0.06, a: 0.52, p: 3 }, // 가운데를 떠도는 작은 것. 노랑까지만 (글자 안 가리게)
]

function lut() {
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const out = new Uint8ClampedArray(256 * 3)
  for (let i = 0; i < 256; i++) {
    const v = i / 255
    const k = STOPS.findIndex(([t]) => t >= v)
    const [t1, c1] = STOPS[Math.max(k, 1)], [t0, c0] = STOPS[Math.max(k, 1) - 1]
    const f = Math.min(1, Math.max(0, (v - t0) / (t1 - t0)))
    const a = hex(c0), b = hex(c1)
    for (let ch = 0; ch < 3; ch++) out[i * 3 + ch] = a[ch] + (b[ch] - a[ch]) * f
  }
  return out
}

export default function Thermal() {
  const on = usePalette() === 'thermal'
  const ref = useRef<HTMLCanvasElement>(null)
  const probe = useRef<HTMLDivElement>(null) // 커서 십자선 + 온도

  useEffect(() => {
    if (!on) return
    const c = ref.current!
    const g = c.getContext('2d')!
    const colors = lut()
    let H = 0, img: ImageData
    const size = () => {
      H = Math.max(1, Math.round((W * innerHeight) / innerWidth))
      c.width = W
      c.height = H
      img = g.createImageData(W, H)
    }
    size()
    addEventListener('resize', size)
    // 커서: 목표 위치(mx,my)를 따라 손 열점(hx,hy)이 살짝 늦게 따라감. 화면 밖으로 나가면 식음
    const hand = { mx: 0.5, my: 0.5, hx: 0.5, hy: 0.5, heat: 0, inside: false }
    const onMove = (e: PointerEvent) => { hand.mx = e.clientX / innerWidth; hand.my = e.clientY / innerHeight; hand.inside = true }
    const onLeave = () => { hand.inside = false }
    addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)

    const draw = (time: number) => {
      const t = time * 0.001 * SPEED * 6.283
      const aspect = H / W
      const pts = BLOBS.map((b) => ({
        x: b.cx + b.rx * Math.cos(t + b.p),
        y: b.cy + b.ry * Math.sin(t * 0.8 + b.p * 1.3),
        k: 1 / (2 * b.s * b.s),
        a: b.a,
      }))
      hand.hx += (hand.mx - hand.hx) * 0.18
      hand.hy += (hand.my - hand.hy) * 0.18
      hand.heat += ((hand.inside ? 1 : 0) - hand.heat) * 0.06
      pts.push({ x: hand.hx, y: hand.hy, k: 1 / (2 * HAND.s * HAND.s), a: HAND.a * hand.heat })
      const d = img.data
      for (let y = 0; y < H; y++) {
        const fy = (y / H) * aspect // 세로를 가로와 같은 단위로 (원이 찌그러지지 않게)
        for (let x = 0; x < W; x++) {
          const fx = x / W
          let v = 0
          for (const p of pts) {
            const dx = fx - p.x, dy = fy - p.y * aspect
            v += p.a * Math.exp(-(dx * dx + dy * dy) * p.k)
          }
          const i = Math.min(255, (v * 255) | 0) * 3, o = (y * W + x) * 4
          d[o] = colors[i]; d[o + 1] = colors[i + 1]; d[o + 2] = colors[i + 2]; d[o + 3] = 255
        }
      }
      g.putImageData(img, 0, 0)
      // 커서 자리 온도 읽기 (같은 식으로 한 점만)
      const el = probe.current
      if (el) {
        let v = 0
        for (const p of pts) {
          const dx = hand.mx - p.x, dy = (hand.my - p.y) * aspect
          v += p.a * Math.exp(-(dx * dx + dy * dy) * p.k)
        }
        el.style.transform = `translate(${hand.mx * innerWidth}px, ${hand.my * innerHeight}px)`
        el.style.opacity = hand.inside ? '1' : '0'
        el.lastElementChild!.textContent = `${temp(Math.min(v, 1)).toFixed(1)}°C`
      }
    }

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(0)
      return () => { removeEventListener('resize', size); removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave) }
    }
    // 30fps면 충분 (천천히 움직여서 차이 안 남). 탭을 숨기면 rAF가 멈춤
    let raf = 0, last = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 50) return // 20fps
      last = now
      draw(now)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave) }
  }, [on])

  if (!on) return null
  return (
    <>
      <canvas ref={ref} aria-hidden className={s.field} />
      {/* 열화상 카메라 화면 장식: 커서 십자선 온도계, 왼쪽 아래 온도 눈금 */}
      <div ref={probe} className={s.probe} aria-hidden><span className={s.cross} /><span className={s.reading} /></div>
      {/* 왼쪽 아래 온도 눈금은 뺌
      <div className={s.scale} aria-hidden>
        <span>{temp(1).toFixed(0)}°C</span>
        <i />
        <span>{temp(0).toFixed(0)}°C</span>
        <b>IR · ε 0.95</b>
      </div> */}
    </>
  )
}
