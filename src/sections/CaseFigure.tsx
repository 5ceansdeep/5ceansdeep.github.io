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
  // 같은 짧은 탭인데: 전에는 게이지가 한 번에 가득 차 던져졌고, 고친 뒤에는 조금만 차서 재생됨
  const row = (y: number, tag: string, fill: number, result: string) => (
    <g>
      <T x={14} y={y + 4} anchor="start">{tag}</T>
      <rect x={34} y={y - 8} width={46} height={16} rx={8} fill="none" stroke="var(--accent)" strokeWidth="1.2" />
      <T x={57} y={y + 3}>짧은 탭</T>
      <path d={`M86 ${y} H100`} stroke="var(--muted)" strokeWidth="1.5" /><path d={`M96 ${y - 4} L100 ${y} L96 ${y + 4}`} stroke="var(--muted)" strokeWidth="1.5" fill="none" />
      <rect x={106} y={y - 6} width={100} height={12} rx={6} fill="none" stroke="var(--accent)" strokeWidth="1.2" />
      <rect x={106} y={y - 6} width={100 * fill} height={12} rx={6} fill="var(--accent)" />
      <path d={`M212 ${y} H226`} stroke="var(--muted)" strokeWidth="1.5" /><path d={`M222 ${y - 4} L226 ${y} L222 ${y + 4}`} stroke="var(--muted)" strokeWidth="1.5" fill="none" />
      <text x={232} y={y + 4} fontSize="11" fontWeight="700" fill="var(--accent)">{result}</text>
    </g>
  )
  return (
    <svg viewBox="0 0 300 90" className={s.fig} aria-hidden>
      {row(22, '전', 1, '던짐')}
      <T x={156} y={41}>쉰 시간까지 더해져 게이지 가득</T>
      {row(64, '후', 0.12, '재생')}
      <T x={156} y={83}>누른 순간부터 잰 시간만큼</T>
    </svg>
  )
}

function Timeout() {
  // 재정렬 응답이 6초 안에 오면 그 순서, 6초를 넘기면 기다리지 않고 1단계 순서로 바로 보여 줌
  const X0 = 50, X6 = 200 // 0초, 6초 위치
  return (
    <svg viewBox="0 0 300 90" className={s.fig} aria-hidden>
      <line x1={X6} y1={8} x2={X6} y2={70} stroke="var(--accent)" strokeDasharray="3 3" />
      <line x1={X0} y1={70} x2={X6 + 30} y2={70} stroke="var(--muted)" />
      <T x={X0} y={82}>0초</T>
      <T x={X6} y={82}>6초</T>
      <T x={14} y={26} anchor="start">빠를 때</T>
      <rect x={X0} y={17} width={90} height={12} rx={3} fill="var(--accent)" />
      <text x={X0 + 96} y={27} fontSize="10" fontWeight="700" fill="var(--accent)">재정렬 순서</text>
      <T x={14} y={53} anchor="start">늦을 때</T>
      <rect x={X0} y={44} width={X6 - X0} height={12} rx={3} fill="var(--accent)" opacity=".35" />
      <rect x={X6} y={44} width={40} height={12} rx={3} fill="none" stroke="var(--muted)" strokeDasharray="2 2" />
      <text x={X6 + 6} y={40} fontSize="10" fontWeight="700" fill="var(--accent)">→ 1단계 순서로</text>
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
