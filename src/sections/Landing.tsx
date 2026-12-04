import { profile } from '../data/profile.ts'
import { lazy, Suspense } from 'react'
import s from './Landing.module.css'
import SafeBoundary from './SafeBoundary.tsx'

// 3D 사원증(three.js + 물리 엔진)은 따로 받아서 글자가 먼저 뜨게
const Lanyard = lazy(() => import('./Lanyard.tsx'))

export default function Landing() {
  return (
    <section className={`paper ${s.landing}`}>
      <h1 className={s.name}>
        <span>{profile.firstName}</span> <span>{profile.lastName}</span>
      </h1>

      {/* 사원증 앞면은 3D 텍스처라 스크린리더·키보드용으로 같은 내용을 숨겨 둠 */}
      <div className={s.srOnly}>
        <p>{profile.role.join(' ')}</p>
        <nav>
          {profile.links.map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>
          ))}
        </nav>
      </div>

      {/* WebGL을 못 켜는 브라우저(그래픽 가속 꺼짐 등)에서는 3D 대신 평면 사원증 */}
      <SafeBoundary fallback={<FlatCard />}>
        <Suspense fallback={null}><Lanyard /></Suspense>
      </SafeBoundary>

      {/* 같은 이름을 외곽선만 사원증 앞에 한 번 더 → 카드 위로 글자 윤곽이 비침 */}
      <p className={`${s.name} ${s.outline}`} aria-hidden>
        <span>{profile.firstName}</span> <span>{profile.lastName}</span>
      </p>

      {/* 정체성 한 줄: 오른쪽 위, 사원증과 겹치지 않는 자리 */}
      <div className={s.tagline}>
        <p>손끝의 궤적을<br />설계하는<br />프론트엔드 개발자</p>
        <p className={s.sub}>에이전트의 시대에 더 중요해진<br />사용자 경험을 고민합니다.</p>
      </div>

      <p className={`${s.label} ${s.tl}`}>Built By</p>
      <p className={`${s.label} ${s.tr}`}>“5ceansdeep”</p>
      {/* 첫 화면에서 바로 받을 수 있게 (상단 메뉴는 내려가야 나타나서) */}
      <a className={s.pdf} href="/resume.pdf" download="오수현_이력서.pdf">이력서 PDF ↓</a>
      <p className={`${s.label} ${s.hint}`}>drag me ↙</p>
      <p className={`${s.label} ${s.br}`}>2026 Frontend Works</p>
    </section>
  )
}

// 3D 사원증을 못 그릴 때 보이는 평면 카드
function FlatCard() {
  return (
    <div className={s.flat}>
      <p className={s.flatRole}>{profile.role.join(' ')}</p>
      {profile.photo && <img className={s.flatPhoto} src={profile.photo} alt="" />}
      <p className={s.flatName}>{profile.firstName} {profile.lastName}</p>
      <p className={s.flatLinks}>
        {profile.links.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer">{label} ↗</a>)}
      </p>
    </div>
  )
}
