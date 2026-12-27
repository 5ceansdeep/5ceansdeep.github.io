import { timeline } from '../data/timeline.ts'
import { profile } from '../data/profile.ts'
import s from './Timeline.module.css'

// 맺음말: 현장실습과 학력 두 줄 + 연락처와 링크로 페이지를 닫음
export default function Timeline() {
  return (
    <section id="contact" className={`paper ${s.timeline}`} aria-labelledby="contact-title">
      <div className="col">
        <p className="eyebrow">03 — Contact</p>
        <h2 id="contact-title" className="title2">Contact</h2>

        <ol className={s.list} aria-label="경력, 자격증, 학력">
          {timeline.map((e) => (
            <li key={e.date + e.title} className={s.item}>
              <time className={s.date}>{e.date}</time>
              <p className={s.title}>{e.title}</p>
              <p className={s.org}>{e.org}</p>
            </li>
          ))}
        </ol>

        <div className={s.contact}>
          <a className={s.mail} href={`mailto:${profile.email}`}>{profile.email}</a>
          <p className={s.links}>
            {profile.links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
          </p>
        </div>
      </div>
    </section>
  )
}
