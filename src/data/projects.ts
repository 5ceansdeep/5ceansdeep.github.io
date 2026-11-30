// 새 프로젝트는 배열에 추가하면 카드가 하나 더 생김
// 트러블슈팅: 문제 → 원인 → 해결(왜 그 방법인지) → 결과. 원인·수치는 커밋·문서에 남은 것만
export type Case = {
  title: string
  problem: string
  cause: string
  solution: string
  result: string // 수치가 있으면 수치로
}

// 주요 구현 한 줄 + 거기에 쓴 기술. 기술 태그를 누르면 그 기술이 쓰인 줄만 강조됨
export type Highlight = { text: string; uses: string[] }

export type Project = {
  name: string
  summary: string
  period: string
  role: string
  stack: string[] // 중요한 순서로
  thumbnail?: string // public/ 기준 경로
  github?: string
  live?: string
  highlights: Highlight[]
  cases: Case[] // 트러블슈팅 (1~2개)
}

export const projects: Project[] = [
  {
    name: 'CABINET',
    summary: '문장으로 찾는 음악 추천 웹 서비스',
    period: '2026.03 — 2026.11',
    role: '졸업작품 · 개인',
    stack: ['Next.js', 'React Three Fiber', 'NestJS', 'TypeScript', 'React', 'Zustand', 'Tailwind CSS', 'Prisma', 'PostgreSQL', 'Gemini API', 'Vercel', 'Railway', 'Playwright'],
    github: 'https://github.com/5ceansdeep/cabinet',
    // live: 'https://cabinet-flame-zeta.vercel.app', // 백엔드 내려가 있음. 다시 켜면 주석 해제
    // 출처: 졸업 발표 자료(2026.11), cabinet 레포 docs/recommend-journey.md, 커밋 efa606d
    highlights: [
      { text: '상황과 기분을 적은 편지를 받아 곡 10개를 3D 플로피 디스크로 돌려줌', uses: ['Next.js', 'React', 'TypeScript'] },
      { text: 'Gemini로 편지를 곡 설명과 같은 틀로 풀어 쓰고 임베딩해 869곡 중 30곡을 고른 뒤, LLM이 후보 안에서 순서만 재정렬하는 2단계 추천', uses: ['Gemini API', 'NestJS', 'Prisma', 'PostgreSQL'] },
      { text: '디스크를 누르면 30초 미리듣기, 위로 던지면 제외. 움직일 때만 렌더링(frameloop demand)하고 서랍 수백 개는 InstancedMesh로 그림', uses: ['React Three Fiber', 'React'] },
      { text: '공유용 영수증 카드는 서버에서 1080×1920 PNG로 생성해 링크만 붙여도 미리보기가 뜨고, QR로 공개 서랍 페이지를 엶', uses: ['Next.js'] },
      { text: '외부 API(Gemini, ElevenLabs 등)는 백엔드에서만 호출해 키를 브라우저에 두지 않고, IP당 분당 10회로 요청 제한', uses: ['NestJS'] },
      { text: 'main에 푸시하면 프론트와 백엔드 자동 배포, vitest 단위 테스트 68개와 Playwright 화면 확인', uses: ['Vercel', 'Railway', 'Playwright'] },
      { text: '베타 10일: 편지 321회(서로 다른 118개), 재생 926회, 서랍 저장 42건 중 공유 23건. 설문 8명 만족도 4.63/5', uses: ['PostgreSQL'] },
    ],
    cases: [
      {
        title: '어느 편지에나 같은 곡이 끼던 문제',
        problem: '평가 세트로 재현율을 재 보니, 어떤 편지를 넣어도 같은 곡 몇 개(나의 X에게, Everything, 너의 모든 순간)가 추천에 끼었다.',
        cause: '곡 설명이 대부분 "밤, 혼자, 아련함" 쪽이라 곡 풀 평균에 가까운 곡이 모든 요청과 가깝게 잡혔다. 임베딩 검색에서 흔한 허브(hubness) 문제.',
        solution: '곡 풀 평균 벡터를 요청과 곡 양쪽에서 빼고 다시 정규화한 뒤 코사인 유사도를 계산해 공통 성분을 지웠다. 점수는 뜻(임베딩)만 쓰는 방식(61%)과 뜻과 소리를 반씩 섞는 방식(68%)을 같은 평가 세트로 비교해 높은 쪽을 골랐다.',
        result: '재현율 43% → 68% (정답이 하나라도 든 편지 24/30 → 29/30)',
      },
      {
        title: '폰에서 누른 디스크가 날아가던 문제',
        problem: '안드로이드 베타 테스트에서 "폰에서 누른 디스크가 날아가요"라는 피드백이 왔다. 재생하려고 디스크를 탭하면 꾹 눌러 던질 때처럼 날아가 목록에서 빠졌다.',
        cause: '꾹 누르기 게이지를 프레임 간격(dt)을 더해 채웠는데, 필요할 때만 그리는 frameloop="demand"에서는 쉬다 깨어난 첫 프레임의 dt가 쉰 시간 전부였다. 탭하며 손가락이 살짝 움직이면(pointermove) 장면이 깨어나 게이지가 한 번에 찼다. 브라우저가 스크롤로 손놀림을 가져가면 pointerup 대신 pointercancel이 와서 누르는 상태가 남는 문제도 있었다.',
        solution: '렌더링 방식(frameloop="demand")은 그대로 두고, 게이지를 누른 시각부터의 실제 경과 시간(performance.now)으로 계산하게 바꿨다. pointercancel을 받아 누르는 상태를 정리하고, 캔버스에 touch-action: none을 줬다.',
        result: '헤드리스 터치 테스트로 옛 코드에서 버그를 재현(10곡 → 9곡)하고, 고친 코드에서는 같은 탭이 재생으로 동작함을 확인',
      },
      {
        title: '재정렬 응답이 늦으면 결과 화면이 멈추던 문제',
        problem: '2단계 LLM 재정렬 응답이 늦어지면 결과 화면이 그 응답을 기다리며 멈췄다.',
        cause: '추천 한 번에 LLM을 두 번(편지 해석, 재정렬) 부르는데, 재정렬 결과가 와야 10곡을 보여 주는 구조였다.',
        solution: '재정렬에 6초 제한을 두고, 넘기거나 실패하면 1단계 점수 순서를 그대로 쓰게 했다. LLM은 후보 30곡의 번호로만 답하게 해 후보에 없는 곡을 지어낼 수도 없게 했다.',
        result: '베타 기간 107건 중 1건만 1단계 순서로 대체됨',
      },
      {
        title: '곡 풀이 늘수록 재현율이 떨어지던 문제',
        problem: '같은 평가 세트인데 곡 풀이 304곡 → 394곡 → 604곡으로 늘자 재현율이 46% → 41% → 33%로 내려갔고, 898곡에서는 1단계 재현율이 24%까지 떨어졌다.',
        cause: '정답표는 사람이 미리 고른 곡이라, 나중에 들어온 곡이 편지에 잘 맞아도 정답으로 잡히지 않았다. 알고리즘보다 평가 기준이 낡은 게 원인이었다.',
        solution: '알고리즘은 건드리지 않고 새 곡 풀에 맞춰 정답 100곡을 추가해 정답표를 보정했다.',
        result: '같은 898곡, 1단계 기준 재현율 24% → 64% (평가 기준 보정이며 알고리즘 개선은 아님)',
      },
    ],
  },
  {
    name: 'Saymary',
    summary: 'AI 음성 요약 서비스',
    period: '2025.07 — 2025.09', // GitHub 레포 커밋 기간 기준
    role: 'Frontend · 웹 소모임 토이 프로젝트',
    stack: ['React', 'JavaScript', 'Create React App', 'Vercel'],
    github: 'https://github.com/5ceansdeep/saymary_frontend',
    highlights: [
      { text: '웹 개발 동아리 ComWith 소모임 토이 프로젝트, 소규모 프로젝트 최우수 선정', uses: ['React', 'JavaScript'] },
    ],
    cases: [],
  },
  {
    name: '회의실 예약 사이트',
    summary: '로그인 없이 외부인이 신청하고 관리자가 승인하는 공개 예약 서비스',
    period: '2026.11 — 진행 중',
    role: 'Frontend · 기획 · 2인 개발',
    stack: ['React', 'TypeScript', 'Vite', 'React Router', 'Tailwind CSS', 'Figma'], // 본인 담당(프론트·디자인)만. 백엔드는 팀원
    // 레포 비공개 → 링크 없음. 회사 프로젝트라 회사·고객사 이름, 내부 요구사항·수치는 빼고 맡은 역할만
    highlights: [
      { text: 'PRD 공동 작성, 디자인 시스템과 Figma 프로토타입 제작', uses: ['Figma'] },
      { text: 'API 응답 명세 설계와 ERD 검토', uses: [] },
      { text: '예약 조회·신청·관리자 승인 화면 개발', uses: ['React', 'TypeScript', 'Vite', 'React Router', 'Tailwind CSS'] },
    ],
    cases: [],
  },
  {
    name: '띠링인캠퍼스',
    summary: '흩어진 교내 공지를 한곳에서 보는 학내 공지 통합 플랫폼',
    period: '2025.04 — 2026.01',
    role: 'Frontend · 기획 · 창업동아리 멋진으른',
    stack: ['React', 'Figma'],
    highlights: [
      { text: '여러 기관 사이트의 공지를 한곳에서 조회·필터·알림', uses: [] },
      { text: '사용자 설문과 페르소나로 MVP 기능 우선순위 결정, DAU·MAU·리텐션 지표 설계', uses: [] },
      { text: 'Figma UI 설계와 React 프론트엔드 개발, 백엔드 팀원과 API 협업', uses: ['Figma', 'React'] },
      { text: '제9기 INU Startup Frontier 참여, 싱가포르 연수에서 유학생 대상 다국어 확장 검토', uses: [] },
      { text: 'MVP까지 구현, 팀 해체로 배포 전 중단', uses: [] },
    ],
    cases: [],
  },
]
