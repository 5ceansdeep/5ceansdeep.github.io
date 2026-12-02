// 새 프로젝트는 배열에 추가하면 카드가 하나 더 생김
// 트러블슈팅: 문제 → 원인 → 해결(왜 그 방법인지) → 결과. 원인·수치는 커밋·문서에 남은 것만
// 카드에는 짧은 줄(short)과 결과 수치(metric)만 보이고, 긴 설명은 '자세히'를 눌러야 펼쳐짐
import type { Fig } from '../sections/CaseFigure.tsx'

export type Case = {
  title: string
  fig?: Fig // 카드 위 작은 그림 (전 → 후)
  metric?: { value: string; label: string } // 카드 위에 크게
  short: { problem: string; cause: string; solution: string } // 한 줄씩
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
  thumbnail?: string // public/ 기준 경로. 사원증 증명사진 자리(작게)
  screenshot?: string // public/ 기준 경로. 오른쪽 큰 제목 아래 넓은 화면 캡처
  screenshot2?: string // 옆에 나란히 놓을 두 번째 화면 (폰 화면처럼 세로로 긴 것)
  gallery?: string[] // 큰 화면 아래 작게 띄우는 다른 화면들 (누르면 원본)
  note?: string // 사원증 카드 맨 아래 작은 안내 한 줄 (예: 화면 비공개 사유)
  github?: string
  live?: string
  highlights: Highlight[] // 한 줄 핵심어로 짧게
  stats?: { value: string; label: string }[] // 큰 숫자 줄
  why?: { title: string; points: { head: string; body: string }[] } // 도구를 고른 이유 같은 결정 기록
  cases: Case[] // 트러블슈팅
}

export const projects: Project[] = [
  {
    name: 'CABINET',
    summary: '자연어 문장으로 찾는 음악 추천 웹 서비스',
    period: '2026.03 — 2026.11',
    role: '졸업작품 · 개인',
    stack: ['Next.js', 'React Three Fiber', 'NestJS', 'TypeScript', 'React', 'Tailwind CSS', 'Prisma', 'PostgreSQL', 'Gemini API', 'Vercel', 'Railway', 'Playwright'],
    thumbnail: '/cabinet.webp',
    screenshot: '/cabinet-demo.mp4', // 로컬 실행 녹화: 편지 '친구들이랑 드라이브' → 디스크 도착 → 넘기기 → 재생
    github: 'https://github.com/5ceansdeep/cabinet',
    // live: 'https://cabinet-flame-zeta.vercel.app', // 백엔드 내려가 있음. 다시 켜면 주석 해제
    // 출처: 졸업 발표 자료(2026.11), cabinet 레포 docs/recommend-journey.md, 커밋 efa606d
    highlights: [
      { text: '편지 한 통을 받아 곡 10개를 3D 디스크로', uses: ['Next.js', 'React', 'TypeScript'] },
      { text: '869곡 → 임베딩 선별 30곡 → LLM 재정렬 10곡', uses: ['Gemini API', 'NestJS', 'Prisma', 'PostgreSQL'] },
      { text: '누르면 30초 미리듣기, 위로 던지면 제외', uses: ['React Three Fiber', 'React'] },
      { text: '움직일 때만 렌더링, 서랍 수백 개는 InstancedMesh', uses: ['React Three Fiber'] },
      { text: '서랍 저장, 서버에서 그리는 1080×1920 공유 카드와 QR, 유튜브 재생목록 연동', uses: ['Next.js'] },
      { text: '10일 베타 로그로 재생은 많고 끝까지 듣기는 드물다는 사용 패턴 확인', uses: [] },
      { text: 'API 키는 백엔드에만, IP당 분당 10회 제한', uses: ['NestJS'] },
      { text: 'main 푸시 자동 배포, 백엔드 단위 테스트 68개(vitest), 화면은 헤드리스 브라우저(Playwright)로 확인', uses: ['Vercel', 'Railway', 'Playwright'] },
    ],
    // 베타 10일 (10/2~10/11), 서버 로그와 설문 기준
    stats: [
      { value: '321', label: '받은 편지' },
      { value: '926', label: '미리듣기 재생' },
      { value: '23', label: '공유 (저장 42건 중)' },
      { value: '4.63', label: '만족도 (설문 8명, 5점)' },
    ],
    cases: [
      {
        title: '어느 편지에나 같은 곡이 끼던 문제',
        fig: 'hub',
        metric: { value: '43 → 68%', label: '재현율' },
        short: { problem: '어떤 편지에도 같은 곡 몇 개가 끼어듦', cause: '곡 설명이 다들 비슷한 "밤 감성"이라, 곡 풀 평균에 가까운 곡이 모든 편지와 가깝게 잡힘 (허브 문제)', solution: '곡 풀 평균 벡터를 빼고 다시 정규화' },
        problem: '평가 세트로 재현율을 재 보니, 어떤 편지를 넣어도 같은 곡 몇 개(나의 X에게, Everything, 너의 모든 순간)가 추천에 끼었다.',
        cause: '반복해서 끼는 곡들의 설명을 열어 보니, Gemini가 쓴 곡 설명 대부분이 "밤, 혼자, 아련함" 쪽으로 비슷했다. 그래서 곡 풀 전체의 평균 벡터 근처에 몰린 곡은 어떤 편지 벡터와도 코사인 유사도가 높게 나왔다. 편지와 잘 맞아서가 아니라 모든 곡과 조금씩 닮아서 뽑힌 것이다. 임베딩 검색에서 이런 곡을 허브(hubness)라고 부르는, 이미 이름이 붙은 문제라는 걸 확인하고 검색 분야에서 쓰는 처방을 가져왔다.',
        solution: '곡 풀 평균 벡터를 요청과 곡 양쪽에서 빼고 다시 정규화한 뒤 코사인 유사도를 계산해 공통 성분을 지웠다. 점수는 뜻(임베딩)만 쓰는 방식(61%)과 뜻과 소리를 반씩 섞는 방식(68%)을 같은 평가 세트로 비교해 높은 쪽을 골랐다.',
        result: '재현율 43% → 68% (정답이 하나라도 든 편지 24/30 → 29/30)',
      },
      {
        title: '폰에서 누른 디스크가 날아가던 문제',
        fig: 'tap',
        metric: { value: '탭 → 재생', label: '헤드리스 터치 테스트로 재현 후 수정 확인' },
        short: { problem: '재생하려고 탭한 디스크가 던져짐', cause: '쉬다 깨어난 첫 프레임의 프레임 간격(dt)이 쉰 시간 전체로 잡힘', solution: '누른 시각부터 실제 경과 시간으로 게이지 계산' },
        problem: '안드로이드 베타 테스트에서 "폰에서 누른 디스크가 날아가요"라는 피드백이 왔다. 재생하려고 디스크를 탭하면 꾹 눌러 던질 때처럼 날아가 목록에서 빠졌다.',
        cause: '꾹 누르기 게이지를 프레임 간격(dt)을 더해 채웠는데, 필요할 때만 그리는 frameloop="demand"에서는 쉬다 깨어난 첫 프레임의 dt가 쉰 시간 전부였다. 탭하며 손가락이 살짝 움직이면(pointermove) 장면이 깨어나 게이지가 한 번에 찼다. 브라우저가 스크롤로 손놀림을 가져가면 pointerup 대신 pointercancel이 와서 누르는 상태가 남는 문제도 있었다.',
        solution: '렌더링 방식(frameloop="demand")은 그대로 두고, 게이지를 누른 시각부터의 실제 경과 시간(performance.now)으로 계산하게 바꿨다. pointercancel을 받아 누르는 상태를 정리하고, 캔버스에 touch-action: none을 줬다.',
        result: '헤드리스 터치 테스트로 옛 코드에서 버그를 재현(10곡 → 9곡)하고, 고친 코드에서는 같은 탭이 재생으로 동작함을 확인',
      },
      {
        title: '재정렬 응답이 늦으면 결과 화면이 멈추던 문제',
        fig: 'timeout',
        short: { problem: 'LLM 재정렬이 늦으면 결과 화면이 멈춤', cause: '재정렬 응답을 받아야 10곡을 보여 주는 구조', solution: '6초가 넘으면 1단계 순서로 대체' },
        problem: '2단계 LLM 재정렬 응답이 늦어지면 결과 화면이 그 응답을 기다리며 멈췄다.',
        cause: '추천 한 번에 LLM을 두 번(편지 해석, 재정렬) 부르는데, 재정렬 결과가 와야 10곡을 보여 주는 구조였다.',
        solution: '재정렬에 6초 제한을 두고, 넘기거나 실패하면 1단계 점수 순서를 그대로 쓰게 했다. LLM은 후보 30곡의 번호로만 답하게 해 후보에 없는 곡을 지어낼 수도 없게 했다.',
        result: '재정렬이 늦거나 실패해도 결과 화면이 멈추지 않고 10곡을 바로 보여 줌',
      },
      {
        title: '곡 풀이 늘수록 재현율이 떨어지던 문제',
        fig: 'answers',
        metric: { value: '24 → 64%', label: '1단계 재현율 (평가 기준 보정)' },
        short: { problem: '곡이 늘수록 재현율이 내려감', cause: '정답표가 옛 곡 풀 기준이라 새 곡을 못 잡음', solution: '알고리즘은 두고 정답 100곡 추가' },
        problem: '같은 평가 세트인데 곡 풀이 304곡 → 394곡 → 604곡으로 늘자 재현율이 46% → 41% → 33%로 내려갔고, 898곡에서는 1단계 재현율이 24%까지 떨어졌다.',
        cause: '정답표는 사람이 미리 고른 곡이라, 나중에 들어온 곡이 편지에 잘 맞아도 정답으로 잡히지 않았다. 알고리즘보다 평가 기준이 낡은 게 원인이었다.',
        solution: '알고리즘은 건드리지 않고 새 곡 풀에 맞춰 정답 100곡을 추가해 정답표를 보정했다.',
        result: '같은 898곡, 1단계 기준 재현율 24% → 64% (평가 기준 보정이며 알고리즘 개선은 아님)',
      },
    ],
  },
  {
    name: '띠링인캠퍼스',
    summary: '흩어진 교내 공지를 한곳에서 보는 학내 공지 통합 플랫폼',
    period: '2025.03 — 2026.01',
    role: 'Frontend · 기획 · 창업동아리 멋진으른',
    stack: ['React Native', 'React'],
    thumbnail: '/ttiring.webp',
    screenshot: '/ttiring-list.webp', // 장학금 공지 목록 (폰 화면)
    screenshot2: '/ttiring-detail.webp', // 공지 상세 (폰 화면)
    highlights: [
      { text: '학교 안 여러 부서 페이지에 따로 올라오던 공지를 하나의 플랫폼에 모으는 것이 목표', uses: [] },
      { text: '사용자 설문과 페르소나로 MVP 기능 우선순위 결정, 일간·월간 활성 사용자(DAU·MAU)와 재방문율(리텐션) 지표 설계', uses: [] },
      { text: 'React Native 앱 프론트엔드 개발, 백엔드 팀원과 API 협업', uses: ['React Native', 'React'] },
      { text: '이 프로젝트로 인천대학교 창업지원단 제9기 INU Startup Frontier에 선정되어 싱가포르 연수 (SWITCH 박람회 참관)', uses: [] },
      { text: '싱가포르 연수에서 유학생 대상 다국어 확장 검토', uses: [] },
    ],
    cases: [],
  },
  {
    name: 'Saymary',
    summary: 'AI 음성 요약 서비스',
    period: '2025.07 — 2025.09', // GitHub 레포 커밋 기간 기준
    role: 'Frontend · 웹 소모임 토이 프로젝트',
    stack: ['React', 'JavaScript', 'Create React App', 'Vercel'],
    thumbnail: '/saymary.webp',
    screenshot: '/saymary-coaching.webp',
    gallery: ['/saymary-upload.webp', '/saymary-coaching-select.webp', '/saymary-archive.webp', '/saymary-login.webp'],
    github: 'https://github.com/5ceansdeep/saymary_frontend',
    highlights: [
      { text: '음성을 노트로 바꿔 공부에 쓰고 싶어서 시작한 프로젝트', uses: [] },
      { text: '음성 파일 업로드, Speech-to-Text 변환, 요약 유형 선택 화면 구현', uses: ['React', 'JavaScript'] },
      { text: '백엔드와 API 연동, 인증 토큰 관리와 CORS 문제 해결', uses: ['React', 'JavaScript'] },
      { text: '웹 개발 동아리 ComWith 소모임 토이 프로젝트, 소규모 프로젝트 최우수 선정', uses: [] },
    ],
    cases: [],
  },
  {
    name: 'PMIS 신규 모듈',
    summary: '운영 중인 건설사업관리시스템에 전자기록 유효성 점검 모듈 추가',
    period: '2026.08 — 현재',
    role: 'SI 현장실습 · 일학습병행',
    stack: ['Spring Boot', 'MyBatis', 'JSP', 'jQuery', 'DHTMLX', 'Claude Code', 'Playwright', 'Gitblit'],
    note: '회사 소유 프로젝트라 화면·코드는 공개하지 않음',
    // 회사명·고객사·내부 수치(작업 건수, 결함 수)는 빼고 기술적 이력만
    highlights: [
      { text: '운영 중인 레거시 시스템에 전자기록 유효성 점검 신규 모듈 추가', uses: ['Spring Boot', 'MyBatis', 'JSP'] },
      { text: '50여 개 화면으로 확장 적용', uses: ['JSP', 'jQuery', 'DHTMLX'] },
      { text: '화면별 첨부파일·점검 이력 데이터 처리 결함 수정, 조회 쿼리 오류 대응', uses: ['MyBatis'] },
      { text: '요구사항을 규칙으로 정리해 AI 코딩 도구로 구현, 스킬·룰·훅으로 컨텍스트 관리', uses: ['Claude Code'] },
      { text: '화면 흐름은 Playwright로 자동 검증하고 사용자 흐름은 직접 검토', uses: ['Playwright'] },
      { text: 'Gitblit 형상관리와 품질(QA) 서버 반영 경험', uses: ['Gitblit'] },
    ],
    cases: [],
  },
  {
    name: '회의실 예약 사이트',
    summary: '로그인 없이 외부인이 신청하고 관리자가 승인하는 공개 예약 서비스',
    period: '2026.11 — 진행 중',
    role: '기획 · UX 설계 · Frontend (2인 개발)',
    stack: ['React', 'TypeScript', 'Vite', 'React Router', 'Tailwind CSS', 'Playwright', 'Figma'], // 본인 담당(프론트·디자인)만. 백엔드는 팀원
    note: '회사 소유 프로젝트라 화면·코드는 공개하지 않음',
    // 레포 비공개 → 링크 없음. 회사 프로젝트라 회사·고객사 이름, 내부 요구사항·수치는 빼고 맡은 역할만
    highlights: [
      { text: 'PRD를 직접 쓰고, Figma 와이어프레임으로 UX 설계', uses: ['Figma'] },
      { text: '디자인 시스템과 Figma 프로토타입 제작, 디자인팀과 프론트 구현 조율', uses: ['Figma'] },
      { text: 'Figma 화면을 기준으로 API 응답 본문 설계에 참여: 화면에 바로 쓰는 시간 묶음 문자열(time_ranges)을 슬롯 배열과 함께 받고, 실패 응답은 code로 분기하고 message는 그대로 띄우는 공통 형식으로 맞춤', uses: [] },
      { text: '다른 이용자의 예약 팝업은 공개를 고른 예약만 이름이 보이게 하고, 비공개는 서버가 값을 비워 보내도록 명세에 정함 (개발자 도구로도 보이지 않게)', uses: [] },
      { text: 'ERD 작성에도 참여', uses: [] },
      { text: '날짜별 예약 현황 조회, 신청 폼 검증, 관리자 승인·거절 화면 개발', uses: ['React', 'TypeScript', 'Vite', 'React Router', 'Tailwind CSS'] },
      { text: 'e2e 테스트: 백엔드 없이 /api/ 응답을 가로채 날짜·시간 케이스를 재현', uses: ['Playwright'] },
    ],
    why: {
      title: 'WHY PLAYWRIGHT',
      points: [
        { head: 'API 가로채기', body: 'e2e는 백엔드 없이 /api/ 요청을 가로채 가짜 응답으로 날짜·시간 케이스를 재현한다. route()가 이걸 기본 기능으로 지원해서 선택을 거의 결정했다.' },
        { head: '자동 대기', body: 'React 비동기 렌더라 요소가 늦게 뜬다. 자동 대기 덕에 테스트가 덜 흔들린다. Selenium·Puppeteer는 대기를 손으로 넣어야 하고 잘 깨진다.' },
        { head: '스크립트 하나로', body: '러너나 설정 없이 .mjs 하나를 npm run e2e로 돌린다. 라이브러리로도 바로 쓸 수 있다. Cypress는 자체 러너와 브라우저 안 실행 방식이라 이 용도엔 과했다.' },
        { head: '설치 한 번', body: 'playwright install이 브라우저까지 받아 준다. Selenium은 드라이버 버전을 따로 맞춰야 해서 관리 비용이 든다.' },
      ],
    },
    // 공개 사이트라 파일 경로, 백엔드 설정 이름, 내부 수치는 빼고 문제·원인·해결만 (원문은 프로젝트 문서 '회의실예약-트러블슈팅')
    cases: [
      {
        title: '버튼 연타로 같은 신청이 두 건 저장되던 문제',
        short: { problem: '신청 버튼을 빠르게 두 번 누르면 예약이 두 건 생김', cause: '요청마다 새 신청으로 처리됨', solution: '화면마다 멱등 키(UUID)를 붙여 보냄' },
        problem: '신청 버튼을 연달아 누르면 같은 예약이 두 건 저장될 수 있었다.',
        cause: '서버는 들어오는 요청을 전부 새 신청으로 받았다.',
        solution: '신청 화면에 들어올 때 UUID로 멱등 키(idempotency key)를 하나 만들어 요청에 붙였다. 같은 키로 다시 보내면 서버가 이미 만든 예약을 그대로 돌려준다. 신청이 성공하면 새 키로 바꿔 다음 신청과 섞이지 않게 했다.',
        result: '연타해도 예약은 한 건만 저장됨',
      },
      {
        title: '공용 PC에서 뒤로가기로 예약번호가 다시 보이던 문제',
        short: { problem: '완료 화면 뒤 뒤로가기로 예약번호 재노출', cause: '완료 화면이 방문 기록에 남음', solution: '완료 화면으로 갈 때 기록을 교체(replace)' },
        problem: '로그인 없이 쓰는 공개 예약이라 공용 PC에서도 신청한다. 신청 뒤 다른 사람이 뒤로가기를 누르면 예약번호가 든 완료 화면이 다시 뜰 수 있었다.',
        cause: '완료 화면으로 이동할 때 방문 기록에 새 항목이 쌓였다.',
        solution: '완료 화면으로 넘어갈 때 navigate의 replace 옵션으로 기록을 교체해, 뒤로가기로는 완료 화면에 돌아오지 않게 했다.',
        result: '뒤로가기로 남의 예약번호를 볼 수 없음',
      },
      {
        title: '입력 중 개인정보를 어디까지 남길지',
        short: { problem: '단계를 오가도 입력은 남아야 함', cause: '입력에 개인정보가 들어 있음', solution: '탭에 잠깐만 임시저장하고 시간 지나면 폐기' },
        problem: '신청은 두 단계라, 2단계에서 1단계로 돌아갔다 와도 2단계 입력이 남아 있어야 했다.',
        cause: '입력에 개인정보가 들어 있어 브라우저에 오래 남겨 두면 안 됐다.',
        solution: '입력을 그 탭에만 임시저장해 단계 왕복에도 유지하고, 마지막 저장 뒤 일정 시간이 지나면 버리게 했다. 신청이 성공하거나 탭을 닫으면 바로 지운다.',
        result: '단계를 오가도 입력은 유지, 개인정보는 오래 남지 않음',
      },
      {
        title: '외부 폰트가 운영 서버에서만 안 뜨던 문제',
        short: { problem: 'CDN 폰트·이미지가 운영에서 로드 안 됨', cause: '운영 보안 정책(CSP)이 같은 출처만 허용', solution: '폰트도 npm 패키지로 빌드에 포함' },
        problem: 'CDN으로 넣은 폰트·스크립트·이미지가 운영 서버에서 불러와지지 않았다.',
        cause: '운영 서버의 보안 정책(CSP)이 같은 출처의 리소스만 허용했다.',
        solution: '폰트도 npm 패키지로 받아 빌드에 넣고, 외부 주소는 쓰지 않는 것을 규칙으로 정했다.',
        result: '외부 주소 없이 운영 서버에서 정상 로드',
      },
      {
        title: '화면 이동 때 카드 크기 애니메이션이 안 먹던 문제',
        short: { problem: '화면을 바꿔도 카드 크기가 툭 바뀜', cause: 'auto → auto 높이는 transition이 못 잡음', solution: '화면마다 카드에 고정 높이 지정' },
        problem: '화면을 옮길 때 흰 카드가 부드럽게 커지거나 줄어들지 않고 한 번에 바뀌었다.',
        cause: '카드 높이가 auto에서 auto로 바뀌면 CSS transition이 값 변화를 알 수 없다.',
        solution: '화면마다 카드에 고정 높이 클래스를 넘겨, 높이가 숫자에서 숫자로 바뀌게 했다.',
        result: '화면 이동 때 카드 크기가 부드럽게 바뀜',
      },
      {
        title: '팝업마다 동작이 제각각이던 문제',
        short: { problem: '화면마다 팝업 페이드·동작이 다름', cause: '화면마다 dialog를 직접 만듦', solution: '공통 Modal·ConfirmModal로 통일' },
        problem: '화면마다 팝업을 따로 만들다 보니 나타나는 방식과 버튼 동작이 조금씩 달랐다.',
        cause: '공통 컴포넌트 없이 화면마다 dialog를 직접 만들었다.',
        solution: '일반 팝업은 Modal, 되돌릴 수 없는 처리 전 확인은 ConfirmModal 두 가지만 쓰게 정리하고, 페이드인은 Modal 안에 넣었다.',
        result: '팝업 동작이 한 가지로 통일됨',
      },
      {
        title: '피그마 SVG 곡선이 계단처럼 깨지던 문제',
        short: { problem: '원·곡선 테두리가 계단처럼 보임', cause: '내보낸 SVG에 crispEdges 속성', solution: '그 속성을 지우고 사용' },
        problem: '피그마에서 내보낸 아이콘의 원과 곡선 테두리가 픽셀 계단처럼 깨져 보였다.',
        cause: '내보낸 SVG에 shape-rendering="crispEdges"가 붙어 있어 안티앨리어싱이 꺼졌다.',
        solution: 'SVG를 쓸 때 그 속성을 지웠다.',
        result: '곡선이 매끄럽게 보임',
      },
    ],
  },
]
