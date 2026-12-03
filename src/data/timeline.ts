// 이력서 문서(오수현 이력서 프론트엔드) 기준. 공개 사이트라 회사명·고객사·연락처는 넣지 않음
// 굵직한 경험과 학력만
export type Event = {
  date: string
  title: string // 역할 · 맥락
  org: string
  desc: string
}

export const timeline: Event[] = [
  {
    date: '2026.08 — 현재',
    title: 'SI Developer · 일학습병행(OJT)',
    org: 'IT 서비스 기업 현장실습',
    desc: 'SI 기업에서 일학습병행 인턴 6개월 과정. 건설사업관리시스템(PMIS) 구축 프로젝트 참여',
  },
  {
    date: '2023.03 — 2027.02',
    title: '인천대학교 정보통신공학과',
    org: '학사 졸업 예정',
    desc: '정보기술대학 정보통신공학과',
  },
]
