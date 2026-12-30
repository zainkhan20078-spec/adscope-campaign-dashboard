import { TBody, Table, Td, Th, THead, Tr } from '../../components/ui'
import { Section } from '../../components/View'
import { creativeText, videoOutline } from '../../content/creative'
import { sampleFor } from '../../domain/market'
import { usePlan } from '../../state/PlanProvider'
import { Gloss } from '../../components/Gloss'

const { scenes } = videoOutline
const length = scenes[scenes.length - 1]!.to
const at = (seconds: number) => `${(seconds / length) * 100}%`

export function Storyboard() {
  const columns = creativeText.videoColumns
  const { plan } = usePlan()
  const sample = sampleFor(plan)
  return (
    <>
      <Section title={creativeText.videoTitle} description={`${length} seconds. ${videoOutline.note}`}>
        <div className="max-w-3xl">
          {/* The table below says the same in words. */}
          <div aria-hidden="true" className="mb-3 text-small tabular-nums">
            <div className="flex gap-0.5">
              {scenes.map((scene, index) => (
                <span
                  key={scene.from}
                  style={{ flexGrow: scene.to - scene.from }}
                  className="flex h-8 basis-0 items-center justify-center rounded-mark bg-data-soft font-semibold"
                >
                  {index + 1}
                </span>
              ))}
            </div>
            <div className="relative mt-1 h-5 text-muted">
              <span className="absolute left-0">0s</span>
              {scenes.slice(0, -1).map((scene) => (
                <span key={scene.to} className="absolute -translate-x-1/2" style={{ left: at(scene.to) }}>
                  {scene.to}s
                </span>
              ))}
              <span className="absolute right-0">{length}s</span>
            </div>
          </div>
          <Table caption={creativeText.videoTitle}>
            <THead>
              <Tr>
                <Th>{columns.scene}</Th>
                <Th>{columns.time}</Th>
                <Th numeric className="max-sm:hidden">
                  {columns.length}
                </Th>
                <Th>{columns.script}</Th>
              </Tr>
            </THead>
            <TBody>
              {scenes.map((scene, index) => (
                <Tr key={scene.from}>
                  <Th scope="row">{index + 1}</Th>
                  <Td className="whitespace-nowrap tabular-nums">
                    {scene.from}–{scene.to}s
                  </Td>
                  <Td numeric className="max-sm:hidden">
                    {scene.to - scene.from}s
                  </Td>
                  <Td>
                    <span lang={sample.locale}>{sample.copy.video[index]}</span>
                    <Gloss text={sample.gloss?.video[index]} />
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      </Section>

      <Section title={creativeText.carouselTitle}>
        <ol className="max-w-3xl divide-y divide-line border-y border-line">
          {sample.copy.carousel.map((frame, index) => (
            <li key={frame} className="flex gap-4 py-2.5">
              <span aria-hidden="true" className="w-4 shrink-0 font-semibold text-muted tabular-nums">
                {index + 1}
              </span>
              <span>
                <span lang={sample.locale}>{frame}</span>
                <Gloss text={sample.gloss?.carousel[index]} />
              </span>
            </li>
          ))}
        </ol>
      </Section>
    </>
  )
}
