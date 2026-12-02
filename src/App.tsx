import Landing from './sections/Landing.tsx'
import Projects from './sections/Projects.tsx'
import Timeline from './sections/Timeline.tsx'
import Ai from './sections/Ai.tsx'
import Github from './sections/Github.tsx'
import PaletteSwitch from './sections/PaletteSwitch.tsx'
import Thermal from './sections/Thermal.tsx'
import Ocean from './sections/Ocean.tsx'
import Ascii from './sections/Ascii.tsx'
import Eyecatch from './sections/Eyecatch.tsx'
import TopNav from './sections/TopNav.tsx'

export default function App() {
  return (
    <main id="top">
      <TopNav />
      <Landing />
      <Eyecatch ep={1} />
      <Projects />
      <Ai />
      <Github />
      <Timeline />
      <Thermal />
      <Ocean />
      <Ascii />
      <PaletteSwitch />
    </main>
  )
}
