// 只供 tests/e2e/scene.spec.ts 使用，不會進入網站
import { createRoot } from 'react-dom/client'
import '../../src/index.css'
import { ChapterScene, HeroScene } from '../../src/controls/Scene/Scene.tsx'
import { applySettings } from '../../src/views/shares/theme/theme.ts'

applySettings()

createRoot(document.getElementById('root')!).render(
  <main>
    <header style={{ position: 'relative', height: 'clamp(400px, 37.5vw, 480px)' }}>
      <HeroScene />
    </header>
    {(['torii', 'lighthouse', 'boat', 'car', 'bag'] as const).map((motif) => (
      <section key={motif} id={motif} style={{ margin: 16, overflow: 'hidden', borderRadius: 24 }}>
        <ChapterScene motif={motif} />
      </section>
    ))}
    {/* 大字模式時頁首會變高 */}
    <div id="tall" style={{ position: 'relative', height: 700 }}>
      <HeroScene />
    </div>
  </main>,
)
