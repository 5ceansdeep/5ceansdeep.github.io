// 트러블슈팅 카드 위의 작은 그림. 글은 그대로 두고, 무슨 일이었는지 한눈에 보이게 전 → 후로 그림
// 색은 카드 글자색(accent)과 흐린색(muted)만 씀
import s from './Projects.module.css'

export type Fig = 'hub' | 'tap' | 'timeout' | 'answers'

const T = ({ x, y, children, anchor = 'middle' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end' }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize="9" fill="var(--muted)" fontFamily="var(--type)">{children}</text>
)
const Arrow = () => (
  <g stroke="var(--muted)" strokeWidth="1.5" fill="none"><path d="M140 45 H160" /><path d="M155 40 L160 45 L155 50" /></g>
)

function Hub() {
  // 전: 모든 편지(빈 원)가 가운데 같은 곡(채운 원)에 몰림 / 후: 편지마다 각자 가까운 곡
  const req = [[30, 20], [110, 22], [20, 62], [115, 66], [68, 12]]
  const own = [[48, 28], [96, 32], [36, 56], [100, 58], [70, 26]]
  return (
    <svg viewBox="0 0 300 90" className={s.fig} aria-hidden>
      {req.map(([x, y], i) => <line key={i} x1={x} y1={y} x2={68} y2={45} stroke="var(--accent)" strokeWidth="1" opacity=".6" />)}
      <circle cx={68} cy={45} r={7} fill="var(--accent)" />
      {req.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="var(--card)" stroke="var(--accent)" strokeWidth="1.5" />)}
      <T x={68} y={86}>모든 편지 → 같은 곡</T>
      <Arrow />
      <g transform="translate(160 0)">
        <circle cx={68} cy={45} r={7} fill="none" stroke="var(--muted)" strokeDasharray="2 2" />
        {req.map(([x, y], i) => <line key={i} x1={x} y1={y} x2={own[i][0]} y2={own[i][1]} stroke="var(--accent)" strokeWidth="1" />)}
        {own.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill="var(--accent)" />)}
        {req.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="var(--card)" stroke="var(--accent)" strokeWidth="1.5" />)}
        <T x={68} y={86}>평균 빼면 각자 다른 곡</T>
      </g>
    </svg>
  )
}

function Tap() {
  // 전: 쉬다 깨어난 첫 프레임 간격이 쉰 시간 전부 → 게이지가 한 번에 참 / 후: 누른 시각부터 실제 시간
  const gauge = (x: number, fill: number, label: string) => (
    <g>
      <rect x={x} y={52} width={100} height={10} rx={5} fill="none" stroke="var(--accent)" strokeWidth="1.2" />
      <rect x={x} y={52} width={100 * fill} height={10} rx={5} fill="var(--accent)" />
      <T x={x + 50} y={80}>{label}</T>
    </g>
  )
  return (
    <svg viewBox="0 0 300 90" className={s.fig} aria-hidden>
      <line x1={18} y1={30} x2={118} y2={30} stroke="var(--muted)" />
      {[18, 26].map((x) => <line key={x} x1={x} y1={24} x2={x} y2={36} stroke="var(--accent)" />)}
      <line x1={110} y1={24} x2={110} y2={36} stroke="var(--accent)" />
      <T x={68} y={20}>쉬는 동안 안 그림</T>
      {gauge(18, 1, '탭 한 번에 가득 → 던짐')}
      <Arrow />
      <g transform="translate(160 0)">
        <circle cx={22} cy={30} r={4} fill="var(--accent)" />
        <line x1={22} y1={30} x2={46} y2={30} stroke="var(--accent)" strokeWidth="2" />
        <T x={68} y={20} >누른 순간부터 잰 시간</T>
        {gauge(18, 0.15, '짧은 탭 → 재생')}
      </g>
    </svg>
  )
}

function Timeout() {
  // 6초 선을 넘는 재정렬은 기다리지 않고 1단계 순서로
  return (
    <svg viewBox="0 0 300 90" className={s.fig} aria-hidden>
      <line x1={20} y1={78} x2={280} y2={78} stroke="var(--muted)" />
      <line x1={200} y1={10} x2={200} y2={80} stroke="var(--accent)" strokeDasharray="3 3" />
      <T x={200} y={8}>6초</T>
      <rect x={20} y={20} width={120} height={14} rx={3} fill="var(--accent)" />
      <T x={148} y={31} anchor="start">재정렬 순서</T>
      <rect x={20} y={48} width={180} height={14} rx={3} fill="var(--accent)" opacity=".35" />
      <rect x={200} y={48} width={60} height={14} rx={3} fill="none" stroke="var(--muted)" strokeDasharray="2 2" />
      <T x={206} y={74} anchor="start">→ 1단계 순서로</T>
    </svg>
  )
}

function Answers() {
  // 전: 정답표가 옛 곡 풀(왼쪽)에만 있음 / 후: 늘어난 곡까지 정답 추가
  const grid = (marks: (i: number) => boolean) =>
    Array.from({ length: 40 }, (_, i) => {
      const x = (i % 10) * 12, y = Math.floor(i / 10) * 12
      const old = i % 10 < 4
      return <rect key={i} x={x} y={y} width={9} height={9} rx={1.5}
        fill={marks(i) ? 'var(--accent)' : 'none'} stroke={old ? 'var(--accent)' : 'var(--muted)'} strokeWidth="1" />
    })
  return (
    <svg viewBox="0 0 300 90" className={s.fig} aria-hidden>
      <g transform="translate(14 14)">{grid((i) => i % 10 < 4 && i % 3 === 0)}</g>
      <T x={72} y={86}>정답은 옛 곡에만</T>
      <Arrow />
      <g transform="translate(174 14)">{grid((i) => i % 3 === 0)}</g>
      <T x={232} y={86}>새 곡까지 정답 +100</T>
    </svg>
  )
}

export function CaseFigure({ fig }: { fig: Fig }) {
  if (fig === 'hub') return <Hub />
  if (fig === 'tap') return <Tap />
  if (fig === 'timeout') return <Timeout />
  return <Answers />
}
