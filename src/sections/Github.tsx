import { useEffect, useState } from 'react'
import { profile } from '../data/profile.ts'
import s from './Github.module.css'

// 기여 데이터: GitHub 공식 API엔 없어서 공개 기여 그래프를 JSON으로 주는 오픈소스 API 사용 (토큰 불필요, CORS 허용)
const CONTRIB_API = `https://github-contributions-api.jogruber.de/v4/${profile.github}?y=last`
const USER_API = `https://api.github.com/users/${profile.github}`
const PROFILE_URL = `https://github.com/${profile.github}`

type Day = { date: string; count: number; level: number }
type User = { avatar_url: string; public_repos: number; followers: number; created_at: string }
type Data = { total: number; days: Day[]; user?: User }

const getJson = async (url: string, signal: AbortSignal) => {
  const r = await fetch(url, { signal })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r.json()
}

export default function Github() {
  const [data, setData] = useState<Data | 'loading' | 'error'>('loading')

  useEffect(() => {
    const ac = new AbortController()
    const timer = setTimeout(() => ac.abort(), 8000) // 느리면 대체 화면으로
    // 그래프가 핵심이라 그래프 실패 = 대체 문구. 프로필은 실패해도 그래프는 보여줌
    Promise.allSettled([getJson(CONTRIB_API, ac.signal), getJson(USER_API, ac.signal)])
      .then(([contrib, user]) => {
        if (contrib.status === 'rejected') return setData('error')
        setData({
          total: contrib.value.total.lastYear,
          days: contrib.value.contributions,
          user: user.status === 'fulfilled' ? user.value : undefined,
        })
      })
      .finally(() => clearTimeout(timer))
    return () => { clearTimeout(timer); ac.abort() }
  }, [])

  // 얇은 띠: 한 줄 숫자 + 잔디. 저장소 목록은 프로젝트와 겹쳐서 뺌
  return (
    <section id="github" className={`paper ${s.github}`} aria-label="GitHub 활동">
      <div className="col">
        <div className={s.bar}>
          <div>
            <h3 className={s.title}>GitHub 활동</h3>
            <p className={s.line}>
              {typeof data === 'object' && <>
                <span>최근 1년 기여 <b>{data.total}</b>회</span>
                {data.user && <span>공개 저장소 <b>{data.user.public_repos}</b>개</span>}
                {data.user && <span><b>{new Date(data.user.created_at).getFullYear()}</b>년부터</span>}
              </>}
              {data === 'loading' && <span aria-busy="true">불러오는 중…</span>}
              {data === 'error' && <span role="status">지금은 불러오지 못했어요</span>}
            </p>
          </div>
          <a className={s.link} href={PROFILE_URL} target="_blank" rel="noreferrer">GitHub 프로필 보기 ↗</a>
        </div>
        {typeof data === 'object' && <Graph days={data.days} />}
      </div>
    </section>
  )
}

// 잔디 그래프: 열 = 주, 행 = 요일(일~토). 색 단계는 --accent 농도
function Graph({ days }: { days: Day[] }) {
  const lead = new Date(days[0].date).getDay() // 첫 주 앞 빈칸
  const months = days.flatMap((d, i) => {
    const date = new Date(d.date)
    return date.getDate() === 1 ? [{ col: Math.floor((i + lead) / 7), label: `${date.getMonth() + 1}월` }] : []
  })
  return (
    <figure className={s.graph}>
      <div className={s.scroll}>
        <div className={s.months} aria-hidden>
          {months.map((m) => <span key={m.col} style={{ gridColumn: m.col + 1 }}>{m.label}</span>)}
        </div>
        <div className={s.cells} role="img" aria-label={`최근 1년 GitHub 기여 ${days.reduce((a, d) => a + d.count, 0)}회`}>
          {Array.from({ length: lead }, (_, i) => <span key={`pad${i}`} />)}
          {days.map((d) => (
            <span key={d.date} className={s.cell} data-level={d.level} title={`${d.date} · ${d.count}`} />
          ))}
        </div>
      </div>
      <figcaption className={s.legend}>
        적음 {[0, 1, 2, 3, 4].map((l) => <span key={l} className={s.cell} data-level={l} />)} 많음
      </figcaption>
    </figure>
  )
}
