import { useEffect, useRef, useState } from 'react'
import { projects, type Project } from '../data/projects.ts'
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

        {p.why && (
          <>
            <p className={`${s.label} ${s.casesHead}`}>{p.why.title}</p>
            <dl className={s.why}>
              {p.why.points.map((w) => <div key={w.head}><dt>{w.head}</dt><dd>{w.body}</dd></div>)}
            </dl>
          </>
        )}

        {p.cases.length > 0 && <p className={`${s.label} ${s.casesHead}`}>TROUBLESHOOTING</p>}
        <div className={s.cases}>
          {p.cases.map((c) => (
            <section key={c.title} className={`${s.case} card`}>
              {c.fig && <CaseFigure fig={c.fig} />}
              {c.metric && <p className={s.metric}><b>{c.metric.value}</b><span>{c.metric.label}</span></p>}
              <h4 className={s.caseTitle}>{c.title}</h4>
              <dl className={s.caseShort}>
                <div><dt>문제</dt><dd>{c.short.problem}</dd></div>
                <div><dt>원인</dt><dd>{c.short.cause}</dd></div>
                <div><dt>해결</dt><dd>{c.short.solution}</dd></div>
              </dl>
              {/* 긴 설명은 접어 둠 */}
              <details className={s.more}>
                <summary>자세히</summary>
                <dl className={s.caseBody}>
                  <div><dt>PROBLEM</dt><dd>{c.problem}</dd></div>
                  <div><dt>CAUSE</dt><dd>{c.cause}</dd></div>
                  <div><dt>SOLUTION</dt><dd>{c.solution}</dd></div>
                  <div><dt>RESULT</dt><dd>{c.result}</dd></div>
                </dl>
              </details>
            </section>
          ))}
        </div>
      </div>
    </li>
  )
}
