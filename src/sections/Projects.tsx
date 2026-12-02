import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { projects, type Project, type Case } from '../data/projects.ts'
import s from './Projects.module.css'
import { CaseFigure } from './CaseFigure.tsx'
import { SidePanel } from './SidePanel.tsx'

const no = (i: number) => String(i + 1).padStart(2, '0')

const main = projects.filter((p) => !p.minor)
const minor = projects.filter((p) => p.minor)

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
        {main.map((p, i) => <Entry key={p.name} p={p} i={i} />)}
      </ol>
      {minor.length > 0 && (
        <div className={s.others}>
          <h3 className={s.othersHead}>그 밖의 프로젝트</h3>
          <div className={s.minorGrid}>
            {minor.map((p) => <MinorCard key={p.name} p={p} />)}
          </div>
        </div>
      )}
    </section>
  )
}

function Entry({ p, i }: { p: Project; i: number }) {
  // 탭: 개요는 늘, 트러블슈팅·도구 선택은 있을 때만. 탭이 하나면 탭 줄을 안 그림
  const tabs = [
    { id: 'overview', label: '개요' },
    ...(p.gallery ? [{ id: 'screens', label: '화면' }] : []),
    ...(p.cases.length ? [{ id: 'cases', label: `트러블슈팅 ${p.cases.length}` }] : []),
    ...(p.why ? [{ id: 'why', label: '설계·기술 선택' }] : []),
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
      {/* 한 단: 이름 · 기간 · 역할 · 링크를 한 줄로 */}
      <header className={s.top}>
        {p.thumbnail && <span className={s.thumbTile}><img className={s.thumb} src={p.thumbnail} alt="" loading="lazy" decoding="async" /></span>}
        <div className={s.titleBox}>
          <h3 className={s.name}><span className={s.no}>{no(i)}</span>{p.name}</h3>
          <p className={s.meta}>
            <span>{p.period}</span><span>{p.role}</span>
            {p.github && <a href={p.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
            {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live ↗</a>}
          </p>
          {p.note && <p className={s.note}>{p.note}</p>}
        </div>
      </header>

      <div className={s.detail}>
        {/* 오른쪽: 큰 한 줄 소개 + 라벨 붙은 블록 2열 (왼쪽 STACK·수치, 오른쪽 구현 목록) */}
        <p className={s.headline}>{p.summary}</p>
        {/* 큰 숫자는 두 개만, 한 줄 소개 바로 아래 */}
        {p.stats && (
          <dl className={s.stats}>
            {p.stats.slice(0, 2).map((st) => <div key={st.label}><dt>{st.label}</dt><dd>{st.value}</dd></div>)}
          </dl>
        )}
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
        <Shots p={p} />
        <Overview p={p} />
        </>}

        {tab === 'screens' && p.gallery && (
          <div className={s.gallery}>
            {p.gallery.map((g, k) => (
              <a key={g} href={g} target="_blank" rel="noreferrer"><img src={g} alt={`${p.name} 화면 ${k + 1}`} loading="lazy" decoding="async" /></a>
            ))}
          </div>
        )}

        {tab === 'why' && p.why && p.why.map((grp, k) => (
          <div key={grp.title} className={k ? s.whyNext : undefined}>
            <p className={s.label}>{grp.title}</p>
            <dl className={s.why}>
              {grp.points.map((w) => <div key={w.head}><dt>{w.head}</dt><dd>{w.body}</dd></div>)}
            </dl>
          </div>
        ))}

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

// 트러블슈팅 전체 이야기: 오른쪽 패널
function CasePanel({ c, project, onClose }: { c: Case; project: string; onClose: () => void }) {
  return (
    <SidePanel kicker={`${project} · 트러블슈팅`} title={c.title} onClose={onClose}>
      {c.metric && <p className={s.metric}><b>{c.metric.value}</b><span>{c.metric.label}</span></p>}
      {c.fig && <div className={s.sheetFig}><CaseFigure fig={c.fig} /></div>}
      <dl className={`${s.caseBody} ${s.panelBody}`}>
        <div><dt>문제</dt><dd>{c.problem}</dd></div>
        <div><dt>원인</dt><dd>{c.cause}</dd></div>
        <div><dt>해결</dt><dd>{c.solution}</dd></div>
        <div><dt>결과</dt><dd>{c.result}</dd></div>
      </dl>
    </SidePanel>
  )
}

// 큰 화면 캡처 (영상이면 자동 재생, 폰 화면 두 장이면 나란히)
function Shots({ p }: { p: Project }) {
  if (!p.screenshot) return null
  if (p.screenshot.endsWith('.mp4')) return <video className={s.shot} src={p.screenshot} aria-label={`${p.name} 화면`} autoPlay muted loop playsInline preload="none" />
  if (p.screenshot2) return (
    <div className={s.shots}>
      <img className={s.shot} src={p.screenshot} alt={`${p.name} 화면`} loading="lazy" decoding="async" />
      <img className={s.shot} src={p.screenshot2} alt={`${p.name} 화면 2`} loading="lazy" decoding="async" />
    </div>
  )
  return <img className={s.shot} src={p.screenshot} alt={`${p.name} 화면`} loading="lazy" decoding="async" />
}

// 라벨 없이: 핵심 3줄 + 기술은 쉼표 한 줄
function Overview({ p }: { p: Project }) {
  return (
    <>
      <ul className={s.highlights}>
        {p.highlights.map((h) => <li key={h.text}>{h.text}</li>)}
      </ul>
      <p className={s.stackLine}>{p.stack.join(', ')}</p>
    </>
  )
}

// 그 밖의 프로젝트: 작은 카드. 누르면 오른쪽 패널에 화면과 내용
function MinorCard({ p }: { p: Project }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className={`${s.minor} card`} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className={s.minorTop}>
          {p.thumbnail && <img className={s.thumb} src={p.thumbnail} alt="" loading="lazy" decoding="async" />}
          <span>
            <span className={s.minorName}>{p.name}</span>
            <span className={s.minorMeta}>{p.period} · {p.role}</span>
          </span>
        </span>
        <span className={s.minorSummary}>{p.summary}</span>
        <span className={s.open}>자세히 보기</span>
      </button>
      {open && (
        <SidePanel kicker={`그 밖의 프로젝트 · ${p.period}`} title={p.name} onClose={() => setOpen(false)}>
          <p className={s.panelMeta}>
            <span>{p.role}</span>
            {p.github && <a href={p.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
          </p>
          <p className={s.panelSummary}>{p.summary}</p>
          <div className={s.panelShots}><Shots p={p} /></div>
          <Overview p={p} />
          {p.gallery && (
            <div className={`${s.gallery} ${s.panelGallery}`}>
              {p.gallery.map((g, k) => (
                <a key={g} href={g} target="_blank" rel="noreferrer"><img src={g} alt={`${p.name} 화면 ${k + 1}`} loading="lazy" decoding="async" /></a>
              ))}
            </div>
          )}
        </SidePanel>
      )}
    </>
  )
}
