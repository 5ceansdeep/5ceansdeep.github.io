import { useState } from 'react'
import { aiCases, aiLede, type AiCase } from '../data/ai.ts'
import { SidePanel } from './SidePanel.tsx'
import s from './Ai.module.css'

// 목록에는 제목과 한 줄 요약만. 누르면 오른쪽 패널에 한 일과 도구
export default function Ai() {
  const [open, setOpen] = useState<AiCase | null>(null)
  return (
    <section id="ai" className={`paper ${s.ai}`} aria-labelledby="ai-title">
      <div className="col">
      <div className={s.head}>
        <p className="eyebrow">02 — With AI</p>
        <h2 id="ai-title" className="title2">With AI</h2>
        <p className={s.lede}>{aiLede}</p>
      </div>
      <ol className={s.list}>
        {aiCases.map((c) => (
          <li key={c.title}>
            <button type="button" className={s.item} onClick={() => setOpen(c)} aria-haspopup="dialog">
              <span className={s.body}>
                <span className={s.where}>{c.where}</span>
                <span className={s.title}>{c.title}</span>
                <span className={s.summary}>{c.summary}</span>
              </span>
              <span className={s.more} aria-hidden>자세히</span>
            </button>
          </li>
        ))}
      </ol>
      </div>
      {open && (
        <SidePanel kicker={`With AI · ${open.where}`} title={open.title} onClose={() => setOpen(null)}>
          <ul className={s.points}>{open.points.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className={s.tools}>{open.tools.map((t) => <span key={t}>{t}</span>)}</p>
        </SidePanel>
      )}
    </section>
  )
}
