import { useEffect, useState } from 'react'
import s from './TopNav.module.css'

// 떠 있는 캡슐 메뉴. 첫 화면(사원증)에서는 숨기고, 아래로 내려가면 나타남. 지금 보는 섹션은 밝게 채움
const LINKS = [
  { id: 'projects', label: 'Selected Work' },
  { id: 'ai', label: 'With AI' },
  { id: 'contact', label: 'Contact' },
]

export default function TopNav() {
  const [show, setShow] = useState(false)
  const [here, setHere] = useState('')

  useEffect(() => {
    const onScroll = () => setShow(scrollY > innerHeight * 0.8)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const els = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setHere(e.target.id)
    }, { rootMargin: '-45% 0px -50% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <nav className={`${s.nav} ${show ? s.show : ''}`} aria-label="섹션 바로가기">
      <a className={s.home} href="#top">OH SOOHYUN</a>
      <ul className={s.links}>
        {LINKS.map((l) => (
          <li key={l.id}><a href={`#${l.id}`} aria-current={here === l.id ? 'true' : undefined}>{l.label}</a></li>
        ))}
      </ul>
      <a className={s.pdf} href="/resume.pdf" download="오수현_이력서.pdf">이력서 PDF ↓</a>
    </nav>
  )
}
