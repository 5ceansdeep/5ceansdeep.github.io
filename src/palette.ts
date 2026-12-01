import { useEffect, useState } from 'react'

// 팔레트 목록·저장. 색 값 자체는 src/index.css의 [data-palette='…'] 블록
export const PALETTES = [
  { id: 'blue', label: 'Cobalt' },
  { id: 'lilac', label: 'Lilac' },
  { id: 'yellow', label: 'Yellow' },
  { id: 'tomato', label: 'Tomato' },
  { id: 'green', label: 'Green' },
  { id: 'sky', label: 'Sky' },
  { id: 'volt', label: 'Volt' },
  { id: 'thermal', label: 'Thermal' },
  { id: 'ocean', label: 'Ocean' },
  { id: 'ascii', label: 'ASCII' },
] as const

const KEY = 'palette'

export function applyPalette(id: string) {
  document.documentElement.dataset.palette = id
  try { localStorage.setItem(KEY, id) } catch { /* 저장 안 되는 환경이면 이번 방문만 */ }
}

// 첫 로드: ?palette=… > 지난번 고른 값 > index.html 기본값
export function initPalette() {
  let saved: string | null = null
  try { saved = localStorage.getItem(KEY) } catch { /* 무시 */ }
  const id = new URLSearchParams(location.search).get('palette') ?? saved
  // 목록에서 빠진 예전 팔레트를 기억한 방문자는 기본값으로
  if (id && PALETTES.some((p) => p.id === id)) document.documentElement.dataset.palette = id
}

// 지금 테마 id. 팔레트 버튼으로 <html data-palette>가 바뀌면 다시 그림 (배경 캔버스들이 씀)
export function usePalette() {
  const [id, setId] = useState(document.documentElement.dataset.palette)
  useEffect(() => {
    const mo = new MutationObserver(() => setId(document.documentElement.dataset.palette))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] })
    return () => mo.disconnect()
  }, [])
  return id
}
