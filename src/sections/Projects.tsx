import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { projects, type Project, type Case } from '../data/projects.ts'
import s from './Projects.module.css'
import { CaseFigure } from './CaseFigure.tsx'

const no = (i: number) => String(i + 1).padStart(2, '0')

export default function Projects() {
  const list = useRef<HTMLOListElement>(null)
  const [seen, setSeen] = useState(false)

  // 목록 윗부분이 화면에 들어오면 카드가 올라옴 (한 번만). 비율로 재면 모바일처럼 목록이 길 때 끝까지 안 나타남
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true)
        io.disconnect()
      }
    }, { rootMargin: '0px 0px -15% 0px' })
    io.observe(list.current!)
    return () => io.disconnect()
  }, [])

  return (
    <section id="projects" className={`paper ${s.projects}`} aria-labelledby="projects-title">
      <header className={s.header}>
        <p className="eyebrow">01 — Selected Work</p>
        <h2 id="projects-title" className="display">Projects.</h2>
      </header>
      <ol ref={list} className={`${s.list} ${seen ? s.seen : ''}`}>
        {projects.map((p, i) => <Entry key={p.name} p={p} i={i} />)}
      </ol>
    </section>
  )
}

function Entry({ p, i }: { p: Project; i: number }) {
  // 기술 태그를 누르면 그 기술을 쓴 구현 줄만 형광펜. 한 번 더 누르면 해제
  const [pick, setPick] = useState<string | null>(null)
  const used = new Set(p.highlights.flatMap((h) => h.uses))
  const tags = p.stack.filter((t) => used.has(t))
  const rest = p.stack.filter((t) => !used.has(t))
  // 탭: 개요는 늘, 트러블슈팅·도구 선택은 있을 때만. 탭이 하나면 탭 줄을 안 그림
  const tabs = [
    { id: 'overview', label: '개요' },
    ...(p.cases.length ? [{ id: 'cases', label: `트러블슈팅 ${p.cases.length}` }] : []),
    ...(p.why ? [{ id: 'why', label: '기술 선택' }] : []),
  ]
  const [tab, setTab] = useState('overview')
  const [open, setOpen] = useState<Case | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const key = `p${i}`
  const onTabKey = (e: KeyboardEvent, k: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    const n = (k + d + tabs.length) % tabs.length
    setTab(tabs[n].id); tabRefs.current[n]?.focus()
  }

  return (
    <li className={s.entry}>
      {/* 사원증 모양 카드: 이름·기간·역할·링크 */}
      {/* card·card-slot: 테마별 카드 모양(src/theme-cards.css)이 잡는 이름 */}
      <article className={`${s.badge} card`}>
        {/* <span className={`${s.slot} card-slot`} aria-hidden /> 끈 구멍: 카드 비율이 어색해서 뺌 */}
        {/* 첫 화면 사원증처럼: 왼쪽 번호·이름, 오른쪽 증명사진 자리에 대표 그림 */}
        <div className={s.idRow}>
          <div>
            <p className={s.no}>PROJECT No.{no(i)}</p>
            <h3 className={s.name}>{p.name}</h3>
          </div>
          {p.thumbnail && <img className={s.thumb} src={p.thumbnail} alt="" loading="lazy" decoding="async" />}
        </div>
        <dl className={s.info}>
          <div><dt>PERIOD</dt><dd>{p.period}</dd></div>
          <div><dt>ROLE</dt><dd>{p.role}</dd></div>
        </dl>
        {p.note && <p className={s.note}>{p.note}</p>}
        <div className={s.links}>
          {p.github && <a className={s.btn} href={p.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
          {p.live && <a className={`${s.btn} ${s.primary}`} href={p.live} target="_blank" rel="noreferrer">Live ↗</a>}
        </div>
      </article>

      <div className={s.detail}>
        {/* 오른쪽: 큰 한 줄 소개 + 라벨 붙은 블록 2열 (왼쪽 STACK·수치, 오른쪽 구현 목록) */}
        <p className={s.headline}>{p.summary}</p>
        {tabs.length > 1 && (
          <div className={s.tabs} role="tablist" aria-label={`${p.name} 내용`}>
            {tabs.map((t, k) => (
              <button key={t.id} ref={(el) => { tabRefs.current[k] = el }} role="tab" id={`${key}-${t.id}`} aria-controls={`${key}-${t.id}-panel`}
                aria-selected={tab === t.id} tabIndex={tab === t.id ? 0 : -1} className={s.tab}
                onClick={() => setTab(t.id)} onKeyDown={(e) => onTabKey(e, k)}>{t.label}</button>
            ))}
          </div>
        )}
        <div role={tabs.length > 1 ? 'tabpanel' : undefined} id={`${key}-${tab}-panel`} aria-labelledby={tabs.length > 1 ? `${key}-${tab}` : undefined} className={s.panel} key={tab}>
        {tab === 'overview' && <>
        {p.screenshot && (p.screenshot.endsWith('.mp4')
          ? <video className={s.shot} src={p.screenshot} aria-label={`${p.name} 화면`} autoPlay muted loop playsInline preload="none" />
          : p.screenshot2
            ? (
              <div className={s.shots}>
                <img className={s.shot} src={p.screenshot} alt={`${p.name} 화면`} loading="lazy" decoding="async" />
                <img className={s.shot} src={p.screenshot2} alt={`${p.name} 화면 2`} loading="lazy" decoding="async" />
              </div>
            )
            : <img className={s.shot} src={p.screenshot} alt={`${p.name} 화면`} loading="lazy" decoding="async" />)}
        {p.gallery && (
          <div className={s.gallery}>
            {p.gallery.map((g, i) => (
              <a key={g} href={g} target="_blank" rel="noreferrer"><img src={g} alt={`${p.name} 다른 화면 ${i + 1}`} loading="lazy" decoding="async" /></a>
            ))}
          </div>
        )}

        <div className={s.blocks}>
          <div className={s.block}>
            <div className={s.tagsHead}>
              <p className={s.label}>STACK</p>
              <p className={s.hint}>{pick ? `${pick}를 쓴 곳` : '눌러서 어디에 썼는지 보기'}</p>
            </div>
            <div className={s.tags} role="group" aria-label="기술 스택: 누르면 쓰인 곳 강조">
              {tags.map((t) => (
                <button key={t} className={s.tag} aria-pressed={pick === t} onClick={() => setPick(pick === t ? null : t)}>{t}</button>
              ))}
              {rest.map((t) => <span key={t} className={`${s.tag} ${s.plain}`}>{t}</span>)}
            </div>

            {p.stats && (
              <>
                <p className={`${s.label} ${s.statsHead}`}>NUMBERS</p>
                <dl className={s.stats}>
                  {p.stats.map((st) => <div key={st.label}><dt>{st.label}</dt><dd>{st.value}</dd></div>)}
                </dl>
              </>
            )}
          </div>

          <div className={s.block}>
            <p className={s.label}>WHAT I BUILT</p>
            <ul className={`${s.highlights} ${pick ? s.picking : ''}`}>
              {p.highlights.map((h) => (
                <li key={h.text} className={pick && h.uses.includes(pick) ? s.on : undefined}><span>{h.text}</span></li>
              ))}
            </ul>
          </div>
        </div>

        </>}

        {tab === 'why' && p.why && (
          <>
            <p className={s.label}>{p.why.title}</p>
            <dl className={s.why}>
              {p.why.points.map((w) => <div key={w.head}><dt>{w.head}</dt><dd>{w.body}</dd></div>)}
            </dl>
          </>
        )}

        {tab === 'cases' && (
          <div className={s.cases}>
            {p.cases.map((c) => (
              <button key={c.title} type="button" className={`${s.case} card`} onClick={() => setOpen(c)} aria-haspopup="dialog">
                {c.fig && <CaseFigure fig={c.fig} />}
                {c.metric && <span className={s.metric}><b>{c.metric.value}</b><span>{c.metric.label}</span></span>}
                <span className={s.caseTitle}>{c.title}</span>
                <span className={s.caseShort}>
                  <span><b>문제</b><span>{c.short.problem}</span></span>
                  <span><b>원인</b><span>{c.short.cause}</span></span>
                  <span><b>해결</b><span>{c.short.solution}</span></span>
                </span>
                <span className={s.open}>전체 이야기 보기</span>
              </button>
            ))}
          </div>
        )}
        </div>
      </div>
      {open && <CasePanel c={open} project={p.name} onClose={() => setOpen(null)} />}
    </li>
  )
}

// 트러블슈팅 전체 이야기: 오른쪽에서 밀려 나오는 패널. Esc·바깥 누르기·닫기 버튼으로 닫힘
function CasePanel({ c, project, onClose }: { c: Case; project: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [out, setOut] = useState(false)
  const close = () => setOut(true)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    box.current?.focus()
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setOut(true) }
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
      <div ref={box} className={s.sheet} role="dialog" aria-modal="true" aria-labelledby="case-panel-title" tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className={s.sheetTop}>
          <p className={s.sheetProject}>{project} · 트러블슈팅</p>
          <button type="button" className={s.close} onClick={close} aria-label="닫기">닫기</button>
        </div>
        <h3 id="case-panel-title" className={s.sheetTitle}>{c.title}</h3>
        {c.metric && <p className={s.metric}><b>{c.metric.value}</b><span>{c.metric.label}</span></p>}
        {c.fig && <div className={s.sheetFig}><CaseFigure fig={c.fig} /></div>}
        <dl className={s.caseBody}>
          <div><dt>문제</dt><dd>{c.problem}</dd></div>
          <div><dt>원인</dt><dd>{c.cause}</dd></div>
          <div><dt>해결</dt><dd>{c.solution}</dd></div>
          <div><dt>결과</dt><dd>{c.result}</dd></div>
        </dl>
      </div>
    </div>,
    document.body,
  )
}
