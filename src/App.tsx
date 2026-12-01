import Landing from './sections/Landing.tsx'
import Projects from './sections/Projects.tsx'
import Timeline from './sections/Timeline.tsx'
import Ai from './sections/Ai.tsx'
import Github from './sections/Github.tsx'
import PaletteSwitch from './sections/PaletteSwitch.tsx'
import Thermal from './sections/Thermal.tsx'
import Ocean from './sections/Ocean.tsx'
import Ascii from './sections/Ascii.tsx'
// import Eyecatch from './sections/Eyecatch.tsx' // 미소녀 아이캐치: 주석 처리

export default function App() {
  return (
    <main>
      <Landing />
      {/* <Eyecatch ep={1} /> */}
      <Projects />
      {/* <Eyecatch ep={2} /> */}
      <Ai />
      {/* <Eyecatch ep={3} /> */}
      <Github />
      {/* <Eyecatch ep={4} /> */}
      <Timeline />
      <Thermal />
      <Ocean />
      <Ascii />
      <PaletteSwitch />
    </main>
  )
}
