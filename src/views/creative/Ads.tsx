import caEnA from '../../../public/creative-assets/ca-en-a.png?inline'
import caEnB from '../../../public/creative-assets/ca-en-b.png?inline'
import caA from '../../../public/creative-assets/ca-fr-a.png?inline'
import caB from '../../../public/creative-assets/ca-fr-b.png?inline'
import esA from '../../../public/creative-assets/es-a.png?inline'
import esB from '../../../public/creative-assets/es-b.png?inline'
import ukA from '../../../public/creative-assets/uk-a.png?inline'
import ukB from '../../../public/creative-assets/uk-b.png?inline'
import usA from '../../../public/creative-assets/us-a.png?inline'
import usB from '../../../public/creative-assets/us-b.png?inline'
import { Button, DownloadIcon } from '../../components/ui'
import { Section } from '../../components/View'
import { creativeText } from '../../content/creative'
import { sampleFor } from '../../domain/market'
import { usePlan } from '../../state/PlanProvider'

// Inside the page itself, because a browser will not download a neighbouring file when the app is opened from disk.
const images: Record<string, string> = {
  'uk-a': ukA,
  'uk-b': ukB,
  'es-a': esA,
  'es-b': esB,
  'us-a': usA,
  'us-b': usB,
  'ca-en-a': caEnA,
  'ca-en-b': caEnB,
  'ca-fr-a': caA,
  'ca-fr-b': caB,
}

export function Ads() {
  const { plan } = usePlan()
  const { artwork } = sampleFor(plan)
  return (
    <Section title={creativeText.adsTitle} description={creativeText.dimensions}>
      <ul className="grid max-w-3xl gap-x-8 gap-y-8 sm:grid-cols-2">
        {artwork.map((ad, index) => {
          const label = creativeText.artLabels[index]!
          return (
          <li key={ad.file} className="min-w-0">
            <img
              src={images[ad.file]}
              alt={ad.alt}
              width={1080}
              height={1350}
              className="h-auto w-full max-w-sm border border-line"
            />
            <h3 className="mt-2 font-semibold">{label}</h3>
            <p className="mt-1 max-w-sm text-small text-muted">{creativeText.artworkNote}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Button href={images[ad.file]} download={`${ad.file}.png`} icon={<DownloadIcon />}>
                {creativeText.download}
                <span className="sr-only">, {label}</span>
              </Button>
              <a
                // Browsers will not open inlined data in a tab, so this one points at the file.
                href={`${import.meta.env.BASE_URL}creative-assets/${ad.file}.png`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-control items-center rounded-control font-semibold underline underline-offset-3"
              >
                {creativeText.fullSize}
                <span className="sr-only">, {label}, in a new tab</span>
              </a>
            </div>
          </li>
          )
        })}
      </ul>
    </Section>
  )
}
