import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { projects, type Project, type Case } from '../data/projects.ts'
import s from './Projects.module.css'
import { CaseFigure } from './CaseFigure.tsx'
import { SidePanel } from './SidePanel.tsx'

const no = (i: number) => String(i + 1).padStart(2, '0')

export default function Projects() {
  const list = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  // 한 번에 프로젝트 하나. 양옆 화살표로 넘김 (끝에서 처음으로 돌아감)
  const [cur, setCur] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const n = projects.length
  const show = (k: number, d: 1 | -1) => {
    setDir(d)
    setCur(k)
    // 프로젝트 머리가 화면 위로 지나가 있으면 머리로 올려 줌
    const top = list.current!.getBoundingClientRect().top
    if (top < 0) list.current!.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const go = (d: 1 | -1) => show((cur + d + n) % n, d)
  const prev = projects[(cur - 1 + n) % n], next = projects[(cur + 1) % n]

  // 목록 윗부분이 화면에 들어오면 카드가 올라옴 (한 번만)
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
        <p className="eyebrow">01 — Projects</p>
        <h2 id="projects-title" className="display">Selected Work.</h2>
      </header>
      <div ref={list} className={`${s.stage} ${seen ? s.seen : ''}`} aria-roledescription="carousel" aria-label="프로젝트">
        <div className={s.arrowCol}>
          <button type="button" className={s.arrow} onClick={() => go(-1)} aria-label={`이전 프로젝트: ${prev.name}`}>
            <svg viewBox="0 0 40 120" aria-hidden><path d="M34 4 L 6 62 L 34 116" /></svg>
          </button>
        </div>
        <div className={s.slide}>
          <p className={s.counter} aria-live="polite">
            <button type="button" className={s.miniArrow} onClick={() => go(-1)} aria-label={`이전 프로젝트: ${prev.name}`}>←</button>
            <span>{no(cur)} / {no(n - 1)}</span>
            <button type="button" className={s.miniArrow} onClick={() => go(1)} aria-label={`다음 프로젝트: ${next.name}`}>→</button>
          </p>
          <ol className={s.list}>
            <Entry key={projects[cur].name} p={projects[cur]} i={cur} dir={dir} />
          </ol>
        </div>
        <div className={s.arrowCol}>
          <button type="button" className={s.arrow} onClick={() => go(1)} aria-label={`다음 프로젝트: ${next.name}`}>
            <svg viewBox="0 0 40 120" aria-hidden><path d="M6 4 L 36 62 L 6 116" /></svg>
          </button>
        </div>
      </div>
    </section>
  )
}

function Entry({ p, i, dir }: { p: Project; i: number; dir: 1 | -1 }) {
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
    <li className={`${s.entry} ${dir > 0 ? s.fromRight : s.fromLeft}`}>
      {/* 한 단: 이름 · 기간 · 역할 · 링크를 한 줄로 */}
      <div className={s.side}>
      <header className={s.top}>
        <div className={s.titleBox}>
          {/* 실제 로고가 있으면 이름 자리에 로고 (CABINET 간판). 없으면 이름 글자 */}
          <h3 className={s.name}>
            <span className={s.no}>{no(i)}</span>
            {p.logo ? <img className={s.logo} src={p.logo} alt={p.name} decoding="async" /> : p.name}
          </h3>
          <p className={s.meta}>
            <span>{p.period}</span><span>{p.role}</span>
            {p.github && <a href={p.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
            {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live ↗</a>}
          </p>
          {p.part && <p className={s.part}><b>담당</b>{p.part}</p>}
          {p.note && <p className={s.note}>{p.note}</p>}
        </div>
      </header>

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
        {/* 개요 글(구현 목록, 기술 태그, 피드백)은 왼쪽 단 안에서 스크롤 */}
        {tab === 'overview' && <div className={s.sideScroll}><Overview p={p} /></div>}
      </div>

        <div role={tabs.length > 1 ? 'tabpanel' : undefined} id={`${key}-${tab}-panel`} aria-labelledby={tabs.length > 1 ? `${key}-${tab}` : undefined} className={`${s.panel} ${s.view}`} key={tab}>
        {tab === 'overview' && <>
        <Shots p={p} />
        <Clips p={p} />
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
// 핵심 3줄 + 기술 태그. 태그를 누르면 그 기술을 쓴 줄에 형광펜 (한 번 더 누르면 해제)
function Overview({ p }: { p: Project }) {
  const [pick, setPick] = useState<string | null>(null)
  const used = new Set(p.highlights.flatMap((h) => h.uses))
  const tags = p.stack.filter((t) => used.has(t))
  const rest = p.stack.filter((t) => !used.has(t))
  return (
    <>
      <ul className={`${s.highlights} ${pick ? s.picking : ''}`}>
        {p.highlights.map((h) => <li key={h.text} className={pick && h.uses.includes(pick) ? s.on : undefined}><span>{h.text}</span></li>)}
      </ul>
      <div className={s.tags} role="group" aria-label="기술 스택: 누르면 쓰인 곳 강조">
        {tags.map((t) => (
          <button key={t} type="button" className={s.tag} aria-pressed={pick === t} onClick={() => setPick(pick === t ? null : t)}>{t}</button>
        ))}
        {rest.map((t) => <span key={t} className={`${s.tag} ${s.plain}`}>{t}</span>)}
      </div>
      {tags.length > 0 && <p className={s.hint}>{pick ? `${pick}를 쓴 곳에 표시했어요` : '기술을 누르면 쓴 곳에 형광펜이 켜져요'}</p>}
      {p.feedback && (
        <div className={s.feedback}>
          <p className={s.fbTitle}>베타 사용자 의견을 듣고 고친 것</p>
          <ul>
            {p.feedback.map((f) => (
              <li key={f.said}><span className={s.said}>{f.said}</span><span className={s.fixed}>{f.fixed}</span></li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

// 작은 실행 영상들 (오른쪽 단, 큰 화면 아래)
function Clips({ p }: { p: Project }) {
  if (!p.clips) return null
  return (
        <div className={s.clips}>
          {p.clips.map((c) => (
            <figure key={c.src}>
              <video src={c.src} aria-label={`${p.name} ${c.label}`} autoPlay muted loop playsInline preload="none" />
              <figcaption>{c.label}</figcaption>
            </figure>
          ))}
        </div>
  )
}
