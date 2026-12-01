// 갸루 소녀 (코드로 그린 오리지널). 화면 전체 크기 캔버스에 얼굴 클로즈업 + 키치한 배경
export function drawGyaru(g: CanvasRenderingContext2D, W: number, H: number) {
  const k = H, cx = W / 2
  const X = (x: number) => cx + x * k, Y = (y: number) => y * k, S = (v: number) => v * k
  const rnd = mulberry(7)

  // ── 배경: 햇살 든 파스텔 방 ──
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#ffe3f1'); bg.addColorStop(0.5, '#fff4d6'); bg.addColorStop(1, '#dff1ff')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  // 햇살 줄기
  g.save(); g.globalAlpha = 0.35
  for (let i = 0; i < 7; i++) {
    g.fillStyle = '#ffffff'
    g.beginPath(); g.moveTo(W * (0.05 + i * 0.12), 0); g.lineTo(W * (0.12 + i * 0.12), 0); g.lineTo(W * (-0.2 + i * 0.12), H); g.lineTo(W * (-0.27 + i * 0.12), H); g.fill()
  }
  g.restore()
  // 팝아트 포스터 (망점)
  const poster = (x: number, y: number, w: number, h: number, c1: string, c2: string, rot: number) => {
    g.save(); g.translate(x, y); g.rotate(rot)
    g.fillStyle = c1; g.fillRect(-w / 2, -h / 2, w, h)
    g.fillStyle = c2
    const d = Math.max(6, w / 18)
    for (let yy = -h / 2 + d / 2; yy < h / 2; yy += d) for (let xx = -w / 2 + d / 2; xx < w / 2; xx += d) {
      const r = d * 0.38 * (0.4 + 0.6 * ((xx + w / 2) / w)); g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill()
    }
    g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(3, w * 0.03); g.strokeRect(-w / 2, -h / 2, w, h)
    g.restore()
  }
  poster(W * 0.1, H * 0.25, S(0.34), S(0.46), '#ffd23f', '#ff4f9a', -0.08)
  poster(W * 0.9, H * 0.3, S(0.32), S(0.42), '#3ec6ff', '#ffffff', 0.07)
  poster(W * 0.12, H * 0.8, S(0.3), S(0.3), '#b388ff', '#ffe066', 0.1)
  poster(W * 0.88, H * 0.82, S(0.3), S(0.34), '#ff8fb8', '#fff3a6', -0.06)
  // 카세트테이프
  const cassette = (x: number, y: number, w: number, c: string, rot: number) => {
    const h = w * 0.62
    g.save(); g.translate(x, y); g.rotate(rot)
    rr(g, -w / 2, -h / 2, w, h, w * 0.06); g.fillStyle = c; g.fill()
    g.lineWidth = w * 0.02; g.strokeStyle = '#ffffff'; g.stroke()
    rr(g, -w * 0.38, -h * 0.32, w * 0.76, h * 0.34, w * 0.04); g.fillStyle = '#fffaf0'; g.fill()
    for (const s of [-1, 1]) { g.beginPath(); g.arc(s * w * 0.2, -h * 0.15, w * 0.07, 0, 7); g.fillStyle = '#5b4b6b'; g.fill(); g.beginPath(); g.arc(s * w * 0.2, -h * 0.15, w * 0.03, 0, 7); g.fillStyle = '#fffaf0'; g.fill() }
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(-w * 0.3, h * 0.18, w * 0.6, h * 0.12)
    g.restore()
  }
  cassette(W * 0.22, H * 0.55, S(0.22), '#a8e6cf', 0.25)
  cassette(W * 0.8, H * 0.58, S(0.2), '#ffc4e1', -0.3)
  cassette(W * 0.3, H * 0.12, S(0.16), '#c3b1ff', -0.15)
  cassette(W * 0.72, H * 0.1, S(0.17), '#fff1a8', 0.2)
  // 홀로그램 스티커, 하트, 별, 음표
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = rnd() * H
    if (Math.abs(x - cx) < S(0.34) && y > H * 0.05) continue // 얼굴 자리 비움
    const r = S(0.02 + rnd() * 0.035), t = i % 4
    g.save(); g.translate(x, y); g.rotate(rnd() * 6)
    if (t === 0) { const hg = g.createLinearGradient(-r, -r, r, r); hg.addColorStop(0, '#ff9ad5'); hg.addColorStop(0.5, '#9af0ff'); hg.addColorStop(1, '#fff59a'); g.fillStyle = hg; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * 0.2; g.stroke() }
    else if (t === 1) { g.fillStyle = ['#ff5fa2', '#ff8a3d', '#b06bff'][i % 3]; heart(g, 0, 0, r * 1.1); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * 0.18; g.stroke() }
    else if (t === 2) { g.fillStyle = ['#ffd23f', '#7ee0ff', '#ff9ad5'][i % 3]; star(g, 0, 0, r * 1.1, r * 0.48); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * 0.15; g.stroke() }
    else { g.fillStyle = '#7a5cff'; g.beginPath(); g.ellipse(0, r * 0.6, r * 0.45, r * 0.32, -0.4, 0, 7); g.fill(); g.fillRect(r * 0.3, -r * 0.9, r * 0.16, r * 1.5); g.fillRect(r * 0.3, -r * 0.9, r * 0.6, r * 0.2) }
    g.restore()
  }
  // 반짝이 비즈 줄
  for (const side of [-1, 1]) for (let i = 0; i < 14; i++) {
    const x = X(side * (0.5 + i * 0.018)), y = Y(0.9 - i * 0.03)
    g.beginPath(); g.arc(x, y, S(0.012), 0, 7); g.fillStyle = ['#ff7ac2', '#ffe066', '#7ee0ff', '#c7a3ff'][i % 4]; g.fill()
    g.beginPath(); g.arc(x - S(0.004), y - S(0.004), S(0.004), 0, 7); g.fillStyle = '#fff'; g.fill()
  }

  const LINE = '#5a2d2a'
  const out = (w = 0.006) => { g.strokeStyle = LINE; g.lineWidth = S(w); g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke() }
  const HAIR = (() => { const h = g.createLinearGradient(0, Y(0), 0, Y(1)); h.addColorStop(0, '#fff2b0'); h.addColorStop(0.45, '#ffd56b'); h.addColorStop(1, '#f2a93b'); return h })()

  // ── 뒷머리 ──
  g.beginPath()
  g.moveTo(X(-0.2), Y(0.12))
  g.bezierCurveTo(X(-0.5), Y(0.12), X(-0.52), Y(0.7), X(-0.46), Y(1.05))
  g.lineTo(X(0.46), Y(1.05))
  g.bezierCurveTo(X(0.52), Y(0.7), X(0.5), Y(0.12), X(0.2), Y(0.12))
  g.closePath(); g.fillStyle = HAIR; g.fill(); out(0.007)

  // ── 목·옷 ──
  const SKIN = (() => { const s = g.createRadialGradient(X(0), Y(0.4), S(0.05), X(0), Y(0.45), S(0.42)); s.addColorStop(0, '#ffe7d6'); s.addColorStop(1, '#f7c3a4'); return s })()
  g.beginPath(); g.rect(X(-0.08), Y(0.72), S(0.16), S(0.2)); g.fillStyle = '#f5bd9c'; g.fill()
  g.beginPath(); g.moveTo(X(-0.42), Y(1.05)); g.quadraticCurveTo(X(-0.3), Y(0.9), X(0), Y(0.9)); g.quadraticCurveTo(X(0.3), Y(0.9), X(0.42), Y(1.05)); g.closePath()
  g.fillStyle = '#ff6fb1'; g.fill(); out()
  g.fillStyle = '#ffe066'; for (let i = -4; i <= 4; i++) { star(g, X(i * 0.08), Y(0.98 + (i % 2) * 0.03), S(0.018), S(0.008)); g.fill() }

  // ── 헤드폰 (목에 건 레트로) ──
  g.beginPath(); g.moveTo(X(-0.24), Y(0.86)); g.quadraticCurveTo(X(0), Y(1.0), X(0.24), Y(0.86))
  g.strokeStyle = '#ff8a3d'; g.lineWidth = S(0.035); g.lineCap = 'round'; g.stroke()
  g.strokeStyle = '#fff'; g.lineWidth = S(0.008); g.stroke()
  for (const s of [-1, 1]) {
    g.save(); g.translate(X(s * 0.25), Y(0.86)); g.rotate(s * -0.35)
    rr(g, -S(0.075), -S(0.095), S(0.15), S(0.19), S(0.06)); g.fillStyle = '#3ec6ff'; g.fill(); out(0.007)
    rr(g, -S(0.05), -S(0.068), S(0.1), S(0.136), S(0.045)); g.fillStyle = '#fff3a6'; g.fill()
    g.beginPath(); g.arc(0, 0, S(0.022), 0, 7); g.fillStyle = '#ff6fb1'; g.fill()
    g.beginPath(); g.ellipse(-S(0.03), -S(0.05), S(0.012), S(0.024), 0.4, 0, 7); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill()
    g.restore()
  }

  // ── 얼굴 ──
  g.beginPath(); g.moveTo(X(-0.27), Y(0.36))
  g.bezierCurveTo(X(-0.27), Y(0.08), X(0.27), Y(0.08), X(0.27), Y(0.36))
  g.bezierCurveTo(X(0.27), Y(0.58), X(0.12), Y(0.76), X(0), Y(0.79))
  g.bezierCurveTo(X(-0.12), Y(0.76), X(-0.27), Y(0.58), X(-0.27), Y(0.36))
  g.fillStyle = SKIN; g.fill(); out(0.007)
  // 귀걸이
  for (const s of [-1, 1]) { g.beginPath(); g.arc(X(s * 0.27), Y(0.5), S(0.022), 0, 7); g.strokeStyle = '#ffd23f'; g.lineWidth = S(0.008); g.stroke(); g.fillStyle = '#ff5fa2'; heart(g, X(s * 0.27), Y(0.54), S(0.018)); g.fill() }

  // 볼터치
  for (const s of [-1, 1]) {
    const bl = g.createRadialGradient(X(s * 0.17), Y(0.53), 0, X(s * 0.17), Y(0.53), S(0.08)); bl.addColorStop(0, 'rgba(255,110,150,0.65)'); bl.addColorStop(1, 'rgba(255,110,150,0)')
    g.fillStyle = bl; g.beginPath(); g.ellipse(X(s * 0.17), Y(0.53), S(0.09), S(0.05), 0, 0, 7); g.fill()
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(X(s * 0.17 - 0.025 + i * 0.022), Y(0.515)); g.lineTo(X(s * 0.17 - 0.035 + i * 0.022), Y(0.545)); g.strokeStyle = '#ff6f91'; g.lineWidth = S(0.005); g.stroke() }
  }

  // ── 눈 (크고 반짝, 갸루 메이크업) ──
  const eye = (s: number) => {
    const ex = s * 0.125, ey = 0.4
    // 흰자
    g.beginPath(); g.ellipse(X(ex), Y(ey), S(0.085), S(0.075), 0, 0, 7); g.fillStyle = '#ffffff'; g.fill()
    // 홍채
    const ir = g.createLinearGradient(0, Y(ey - 0.07), 0, Y(ey + 0.07)); ir.addColorStop(0, '#5a2a1a'); ir.addColorStop(0.55, '#c0612b'); ir.addColorStop(1, '#ffb36b')
    g.save(); g.beginPath(); g.ellipse(X(ex), Y(ey), S(0.085), S(0.075), 0, 0, 7); g.clip()
    g.beginPath(); g.ellipse(X(ex + s * -0.005), Y(ey + 0.008), S(0.06), S(0.075), 0, 0, 7); g.fillStyle = ir; g.fill()
    g.beginPath(); g.ellipse(X(ex + s * -0.005), Y(ey + 0.012), S(0.028), S(0.04), 0, 0, 7); g.fillStyle = '#2b1410'; g.fill()
    // 하이라이트
    g.fillStyle = '#ffffff'
    g.beginPath(); g.ellipse(X(ex - 0.028), Y(ey - 0.025), S(0.022), S(0.026), -0.3, 0, 7); g.fill()
    g.beginPath(); g.arc(X(ex + 0.025), Y(ey + 0.035), S(0.009), 0, 7); g.fill()
    star(g, X(ex + 0.018), Y(ey - 0.03), S(0.014), S(0.005)); g.fillStyle = '#fff6b0'; g.fill()
    g.restore()
    // 윗속눈썹: 굵게 + 바깥으로 꼬리 (갸루 아이라인)
    g.beginPath()
    g.moveTo(X(ex - s * 0.095), Y(ey + 0.005))
    g.quadraticCurveTo(X(ex), Y(ey - 0.1), X(ex + s * 0.1), Y(ey - 0.025))
    g.lineTo(X(ex + s * 0.135), Y(ey - 0.06))
    g.lineTo(X(ex + s * 0.105), Y(ey - 0.005))
    g.quadraticCurveTo(X(ex), Y(ey - 0.075), X(ex - s * 0.095), Y(ey + 0.005))
    g.fillStyle = '#2b1410'; g.fill()
    for (let i = 0; i < 4; i++) { // 위로 뻗은 속눈썹
      const t = 0.25 + i * 0.22, bx = ex - s * 0.08 + s * t * 0.18, by = ey - 0.07 + Math.abs(t - 0.55) * 0.06
      g.beginPath(); g.moveTo(X(bx), Y(by)); g.lineTo(X(bx + s * 0.02), Y(by - 0.03)); out(0.006)
    }
    // 아랫속눈썹
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(X(ex - s * 0.03 + s * i * 0.03), Y(ey + 0.073)); g.lineTo(X(ex - s * 0.035 + s * i * 0.03), Y(ey + 0.095)); out(0.004) }
    // 애교살 반짝이
    g.beginPath(); g.ellipse(X(ex), Y(ey + 0.088), S(0.06), S(0.012), 0, 0, Math.PI); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = S(0.006); g.stroke()
    // 눈썹
    g.beginPath(); g.moveTo(X(ex - s * 0.06), Y(ey - 0.13)); g.quadraticCurveTo(X(ex + s * 0.01), Y(ey - 0.155), X(ex + s * 0.08), Y(ey - 0.125)); g.strokeStyle = '#a0612e'; g.lineWidth = S(0.012); g.stroke()
  }
  eye(-1); eye(1)
  // 코
  g.beginPath(); g.moveTo(X(0.008), Y(0.5)); g.lineTo(X(-0.004), Y(0.525)); out(0.005)
  // 입: 활짝 웃는 D자
  g.beginPath(); g.moveTo(X(-0.085), Y(0.6)); g.quadraticCurveTo(X(0), Y(0.615), X(0.085), Y(0.6)); g.quadraticCurveTo(X(0.06), Y(0.7), X(0), Y(0.71)); g.quadraticCurveTo(X(-0.06), Y(0.7), X(-0.085), Y(0.6))
  g.fillStyle = '#b5313f'; g.fill(); out(0.006)
  g.save(); g.clip()
  g.fillStyle = '#ffffff'; g.fillRect(X(-0.09), Y(0.59), S(0.18), S(0.03))
  g.beginPath(); g.ellipse(X(0), Y(0.7), S(0.05), S(0.035), 0, 0, 7); g.fillStyle = '#ff7f8e'; g.fill()
  g.restore()
  g.beginPath(); g.moveTo(X(-0.085), Y(0.6)); g.quadraticCurveTo(X(-0.095), Y(0.59), X(-0.1), Y(0.585)); out(0.005)
  g.beginPath(); g.moveTo(X(0.085), Y(0.6)); g.quadraticCurveTo(X(0.095), Y(0.59), X(0.1), Y(0.585)); out(0.005)

  // ── 앞머리 ──
  g.beginPath(); g.moveTo(X(-0.31), Y(0.42))
  g.bezierCurveTo(X(-0.33), Y(0.02), X(0.33), Y(0.02), X(0.31), Y(0.42))
  const tips: [number, number][] = [[0.27, 0.24], [0.22, 0.32], [0.16, 0.2], [0.1, 0.29], [0.04, 0.19], [-0.03, 0.28], [-0.09, 0.18], [-0.15, 0.3], [-0.2, 0.21], [-0.26, 0.31]]
  for (const [x, y] of tips) g.lineTo(X(x), Y(y))
  g.closePath(); g.fillStyle = HAIR; g.fill(); out(0.007)
  // 머리 하이라이트 (분홍·하늘 브릿지)
  for (const [x, c] of [[-0.12, '#ff9ad5'], [0.08, '#9ae6ff'], [0.2, '#ffffff']] as [number, string][]) {
    g.beginPath(); g.moveTo(X(x), Y(0.13)); g.quadraticCurveTo(X(x - 0.02), Y(0.18), X(x - 0.01), Y(0.24)); g.strokeStyle = c; g.lineWidth = S(0.018); g.lineCap = 'round'; g.stroke()
  }
  // 옆머리 (볼 옆으로 내려옴)
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(X(s * 0.3), Y(0.3)); g.bezierCurveTo(X(s * 0.36), Y(0.55), X(s * 0.3), Y(0.8), X(s * 0.36), Y(0.95)); g.lineTo(X(s * 0.27), Y(0.8)); g.bezierCurveTo(X(s * 0.25), Y(0.6), X(s * 0.27), Y(0.45), X(s * 0.26), Y(0.32)); g.closePath()
    g.fillStyle = HAIR; g.fill(); out(0.006)
  }
  // 헤어핀: 별, 하트, 색 막대
  g.fillStyle = '#ff5fa2'; star(g, X(-0.2), Y(0.14), S(0.04), S(0.018)); g.fill(); out(0.005)
  g.fillStyle = '#3ec6ff'; heart(g, X(0.21), Y(0.15), S(0.035)); g.fill(); out(0.005)
  for (const [x, y, c, r] of [[-0.25, 0.22, '#ffe066', 0.5], [-0.24, 0.26, '#b06bff', 0.5], [0.25, 0.23, '#ff8a3d', -0.5]] as [number, number, string, number][]) {
    g.save(); g.translate(X(x), Y(y)); g.rotate(r); rr(g, -S(0.04), -S(0.008), S(0.08), S(0.016), S(0.008)); g.fillStyle = c; g.fill(); out(0.004); g.restore()
  }
  // 반짝이
  g.fillStyle = '#ffffff'
  for (const [x, y, r] of [[-0.36, 0.2, 0.03], [0.38, 0.45, 0.025], [-0.33, 0.62, 0.02], [0.33, 0.12, 0.022]]) { star(g, X(x), Y(y), S(r), S(r * 0.25)); g.fill() }
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath()
}
function star(g: CanvasRenderingContext2D, x: number, y: number, R: number, r: number) {
  g.beginPath()
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad) }
  g.closePath()
}
function heart(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.beginPath(); g.moveTo(x, y + s * 0.8)
  g.bezierCurveTo(x - s * 1.2, y, x - s * 0.6, y - s * 0.9, x, y - s * 0.3)
  g.bezierCurveTo(x + s * 0.6, y - s * 0.9, x + s * 1.2, y, x, y + s * 0.8)
  g.closePath()
}
function mulberry(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
