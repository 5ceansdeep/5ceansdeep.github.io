import { useEffect, useRef } from 'react'
import { usePalette } from '../palette.ts'
import s from './Ocean.module.css'

// 바닷속 테마 배경. 'ocean' 테마일 때만. 깊이 = 스크롤 비율, 바탕 그라디언트(수면 → 심해)는 index.css
// - 빛그물(코스틱)·햇빛 줄기·수면 일렁임: WebGL 셰이더 한 장. 얕을수록 밝고, 깊어지면 사라짐
// - 커서 자리는 빛이 모이고, 누르면 그 자리에서 물결이 퍼지며 빛그물이 휘어짐
// - 중층에선 빛나는 물고기 떼, 심해에선 발광 플랑크톤 (2D 캔버스)

const MAX_DEPTH = 4000 // 페이지 맨 아래 = 수심 4,000m
const ZONES: [number, string][] = [[0, '표층'], [200, '중층'], [1000, '심해'], [4000, '초심해']]
const RES = 0.5 // 셰이더 해상도 배율 (화면 픽셀의 절반으로 그리고 늘림 → 가볍고 물빛이 부드러움)
const FISH = 7
const PLANKTON = 90

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`
// 빛그물: 반복 사인 왜곡으로 만든 물결 코스틱 (shadertoy의 널리 쓰이는 tileable water caustic 방식)
const FRAG = `
precision highp float; // mediump면 코스틱 계산이 넘쳐서 화면이 하얗게 됨
uniform vec2 res; uniform float time, depth; uniform vec2 mouse; uniform vec3 click; // click = x, y, 누른 시각
#define TAU 6.28318530718
float caustic(vec2 uv, float t) {
  vec2 p = mod(uv * TAU, TAU) - 250.0, i = p;
  float c = 1.0, k = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - 3.5 / float(n + 1));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / k), p.y / (cos(i.y + tt) / k)));
  }
  c = 1.17 - pow(c / 5.0, 1.4);
  return pow(abs(c), 8.0);
}
void main() {
  vec2 px = gl_FragCoord.xy, uv = px / res.y; // 세로 기준 정사각 좌표
  float y = 1.0 - px.y / res.y;              // 0 = 화면 위
  // 누른 자리 물결: 퍼지는 고리가 빛그물을 밀어냄
  vec2 cp = vec2(click.x, 1.0 - click.y) * res / res.y;
  float age = time - click.z, dist = length(uv - cp);
  float rd = (dist - age * 0.35) * 18.0; // GLSL pow는 음수 밑이 정의 안 돼서(NaN → 화면 하얘짐) 직접 제곱
  float ring = exp(-rd * rd) * exp(-age * 1.2);
  uv += normalize(uv - cp + 1e-4) * ring * 0.04;
  // 빛그물: 두 겹(크기 다름)을 겹쳐 깊이감
  float c = caustic(uv * 0.55, time * 0.35) * 0.9 + caustic(uv * 0.9 + 3.1, time * 0.28) * 0.5;
  // 햇빛 줄기: 위에서 비스듬히, 천천히 흔들림
  float sx = px.x / res.y + y * 0.22;
  float rays = 0.0;
  rays += smoothstep(0.55, 1.0, sin(sx * 7.0 + time * 0.15)) * 0.6;
  rays += smoothstep(0.6, 1.0, sin(sx * 13.0 - time * 0.11 + 1.7)) * 0.4;
  rays += smoothstep(0.7, 1.0, sin(sx * 23.0 + time * 0.07 + 4.0)) * 0.25;
  rays *= pow(1.0 - y, 1.6);
  // 커서 자리에 빛이 모임
  vec2 mp = vec2(mouse.x, 1.0 - mouse.y) * res / res.y;
  float spot = exp(-dot(uv - mp, uv - mp) * 12.0);
  float shallow = clamp(1.0 - depth * 2.6, 0.0, 1.0);   // 빛그물·수면은 얕은 곳만
  float sun = clamp(1.0 - depth * 1.7, 0.0, 1.0);       // 햇빛 줄기는 조금 더 깊이까지
  // 수면 일렁임: 맨 꼭대기(수심 0 근처)에서만, 화면 위쪽 띠
  float surface = smoothstep(0.28, 0.0, y) * clamp(1.0 - depth * 12.0, 0.0, 1.0) * (0.35 + c * 0.8);
  float L = c * (0.28 + 0.5 * (1.0 - y)) * shallow * (1.0 + spot * 1.5) + rays * 0.32 * sun + surface * 0.55 + ring * 0.25;
  L = clamp(L, 0.0, 0.85);
  gl_FragColor = vec4(vec3(0.82, 0.97, 1.0) * L, L); // 미리 곱한 알파: 뒤 바다색 위에 빛을 얹음
}`

type Fish = { x: number; y: number; s: number; v: number; phase: number }
type Dot = { x: number; y: number; r: number; phase: number; drift: number }
const rand = (a: number, b: number) => a + Math.random() * (b - a)

function makeGL(c: HTMLCanvasElement) {
  const gl = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl) return null
  const sh = (type: number, src: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, src); gl.compileShader(x); return x }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW) // 화면 덮는 삼각형 하나
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const u = (n: string) => gl.getUniformLocation(prog, n)
  return { gl, res: u('res'), time: u('time'), depth: u('depth'), mouse: u('mouse'), click: u('click') }
}

export default function Ocean() {
  const on = usePalette() === 'ocean'
  const light = useRef<HTMLCanvasElement>(null)
  const life = useRef<HTMLCanvasElement>(null)
  const meter = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!on) return
    const lc = light.current!, fc = life.current!
    const L = makeGL(lc) // WebGL 없으면 빛그물만 빠지고 나머지는 그대로
    const g = fc.getContext('2d')!
    let w = 0, h = 0
    const size = () => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      w = innerWidth; h = innerHeight
      fc.width = w * dpr; fc.height = h * dpr
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      lc.width = Math.round(w * RES); lc.height = Math.round(h * RES)
      L?.gl.viewport(0, 0, lc.width, lc.height)
    }
    size()
    addEventListener('resize', size)

    const fish: Fish[] = Array.from({ length: FISH }, (_, i) => ({ x: rand(-0.2, 1), y: 0.25 + i * 0.08 + rand(-0.03, 0.03), s: rand(0.7, 1.2), v: rand(0.025, 0.04), phase: rand(0, 6.28) }))
    const dots: Dot[] = Array.from({ length: PLANKTON }, () => ({ x: rand(0, 1), y: rand(0, 1), r: rand(0.8, 2.2), phase: rand(0, 6.28), drift: rand(-0.004, 0.004) }))
    const mouse = { x: 0.5, y: -1, tx: 0.5, ty: -1 } // 화면 비율 좌표. 처음엔 화면 밖
    const click = { x: 0, y: 0, t: -99 }
    const t0 = performance.now()
    const onMove = (e: PointerEvent) => { mouse.tx = e.clientX / w; mouse.ty = e.clientY / h }
    const onDown = (e: PointerEvent) => { click.x = e.clientX / w; click.y = e.clientY / h; click.t = (performance.now() - t0) / 1000 }
    addEventListener('pointermove', onMove)
    addEventListener('pointerdown', onDown)

    const depth = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      return max > 0 ? Math.min(1, scrollY / max) : 0
    }
    const bell = (d: number, a: number, b: number) => Math.max(0, Math.min((d - a) / 0.1, 1, (b - d) / 0.1)) // a~b 사이에서 1, 양끝 0.1에 걸쳐 흐려짐

    let raf = 0, last = performance.now()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = (now - t0) / 1000, d = depth()
      mouse.x += (mouse.tx - mouse.x) * 0.1
      mouse.y += (mouse.ty - mouse.y) * 0.1

      if (L) {
        const { gl } = L
        gl.uniform2f(L.res, lc.width, lc.height)
        gl.uniform1f(L.time, reduced ? 0 : t)
        gl.uniform1f(L.depth, d)
        gl.uniform2f(L.mouse, mouse.x, mouse.y)
        gl.uniform3f(L.click, click.x, click.y, click.t)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }

      g.clearRect(0, 0, w, h)
      // 빛나는 물고기 떼 (중층). 커서 가까이 오면 위아래로 비켜감
      const fv = bell(d, 0.15, 0.6)
      if (fv > 0) {
        g.shadowColor = 'rgba(190,245,255,0.9)'
        g.shadowBlur = 22
        for (const f of fish) {
          f.x += f.v * dt
          if (f.x > 1.15) { f.x = -0.15; f.y = 0.2 + rand(0, 0.6) }
          const fy = f.y + Math.sin(t * 0.8 + f.phase) * 0.01
          const dy = fy - mouse.y, dx = f.x - mouse.x
          if (Math.abs(dx) < 0.12 && Math.abs(dy) < 0.12) f.y += Math.sign(dy || 1) * 0.15 * dt
          const x = f.x * w, y = fy * h, L2 = 46 * f.s, H2 = 15 * f.s
          const tail = Math.sin(t * 6 + f.phase) * 3 * f.s
          g.fillStyle = `rgba(225,250,255,${0.55 * fv})`
          g.beginPath(); g.ellipse(x, y, L2 / 2, H2 / 2, 0, 0, 6.283); g.fill()
          g.beginPath(); g.moveTo(x - L2 * 0.42, y); g.lineTo(x - L2 * 0.78, y - H2 * 0.6 + tail); g.lineTo(x - L2 * 0.72, y + tail * 0.3); g.lineTo(x - L2 * 0.78, y + H2 * 0.6 + tail); g.fill()
        }
        g.shadowBlur = 0
      }
      // 발광 플랑크톤 (심해)
      const glow = Math.max(0, (d - 0.45) / 0.55)
      if (glow > 0) {
        g.shadowColor = 'rgba(120,255,230,0.9)'
        g.shadowBlur = 8
        for (const p of dots) {
          p.x = (p.x + p.drift * dt + 1) % 1
          p.y = (p.y - 0.004 * dt + 1) % 1
          g.fillStyle = `rgba(120,255,230,${glow * (0.35 + 0.65 * Math.max(0, Math.sin(t * 1.5 + p.phase)))})`
          g.beginPath(); g.arc(p.x * w, p.y * h, p.r, 0, 6.283); g.fill()
        }
        g.shadowBlur = 0
      }

      const el = meter.current
      if (el) {
        const m = Math.round(d * MAX_DEPTH)
        el.firstElementChild!.textContent = `−${m.toLocaleString()}m`
        el.lastElementChild!.textContent = ZONES.filter(([z]) => m >= z).at(-1)![1]
        el.style.setProperty('--d', String(d))
      }
      if (!reduced) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const onScroll = () => { if (reduced) requestAnimationFrame(frame) } // 움직임 줄이기: 스크롤할 때만 다시 그림
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', size)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      removeEventListener('scroll', onScroll)
    }
  }, [on])

  if (!on) return null
  return (
    <>
      <canvas ref={light} aria-hidden className={s.sea} />
      <canvas ref={life} aria-hidden className={s.sea} />
      {/* 오른쪽 수심계: 스크롤한 만큼 내려감 */}
      <div ref={meter} className={s.meter} aria-hidden><b /><span /></div>
      {/* 첫 화면 사원증을 물속처럼 일렁이게 하는 필터 (index.css에서 랜딩 캔버스에 걸림) */}
      <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
        <filter id="water" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2" seed="3">
            <animate attributeName="baseFrequency" dur="9s" values="0.008 0.02;0.011 0.026;0.008 0.02" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </>
  )
}
