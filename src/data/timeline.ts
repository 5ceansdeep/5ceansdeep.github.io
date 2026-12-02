// 이력서 문서(오수현 이력서 프론트엔드) 기준. 공개 사이트라 회사명·고객사·연락처는 넣지 않음
// 굵직한 경험만. 학력은 사원증 뒷면에만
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
]
