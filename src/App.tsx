import type { ComponentType } from 'react'
import { CHAPTERS, type ChapterId } from './data/chapters.ts'
import { setSelectedDay, useSelectedDay } from './services/selectedDay.ts'
import { Apps } from './views/chapters/Apps.tsx'
import { Budget } from './views/chapters/Budget.tsx'
import { Chairing } from './views/chapters/Chairing.tsx'
import { Culture } from './views/chapters/Culture.tsx'
import { Days } from './views/chapters/Days.tsx'
import { Emergency } from './views/chapters/Emergency.tsx'
import { Esim } from './views/chapters/Esim.tsx'
import { Faq } from './views/chapters/Faq.tsx'
import { Food } from './views/chapters/Food.tsx'
import { Fuel } from './views/chapters/Fuel.tsx'
import { Gourmet } from './views/chapters/Gourmet.tsx'
import { Help } from './views/chapters/Help.tsx'
import { Insurance } from './views/chapters/Insurance.tsx'
import { Language } from './views/chapters/Language.tsx'
import { Machines } from './views/chapters/Machines.tsx'
import { Overview } from './views/chapters/Overview.tsx'
import { Prep } from './views/chapters/Prep.tsx'
import { Road } from './views/chapters/Road.tsx'
import { Route } from './views/chapters/Route.tsx'
import { Shopping } from './views/chapters/Shopping.tsx'
import { Shrines } from './views/chapters/Shrines.tsx'
import { Sources } from './views/chapters/Sources.tsx'
import { ChapterTemplate } from './views/shares/ChapterTemplate.tsx'
import { PageTemplate } from './views/shares/PageTemplate.tsx'
import { DayHero, DayPanel } from './views/today/DayPanel.tsx'
import { SiteIntro } from './views/today/SiteIntro.tsx'

const CONTENT: Record<ChapterId, ComponentType> = {
  overview: Overview,
  days: Days,
  route: Route,
  shrines: Shrines,
  'shopping-area': Shopping,
  budget: Budget,
  prep: Prep,
  insurance: Insurance,
  road: Road,
  fuel: Fuel,
  machines: Machines,
  apps: Apps,
  esim: Esim,
  help: Help,
  language: Language,
  chairing: Chairing,
  gourmet: Gourmet,
  food: Food,
  culture: Culture,
  faq: Faq,
  emergency: Emergency,
  sources: Sources,
}

function App() {
  const day = useSelectedDay()

  return (
    <PageTemplate hero={<DayHero index={day} onChange={setSelectedDay} />} lead={<DayPanel index={day} />} intro={<SiteIntro />}>
      {CHAPTERS.map((chapter) => {
        const Content = CONTENT[chapter.id]
        return (
          <ChapterTemplate key={chapter.id} chapter={chapter}>
            <Content />
          </ChapterTemplate>
        )
      })}
    </PageTemplate>
  )
}

export default App
