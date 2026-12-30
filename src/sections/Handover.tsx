import { Button } from '../components/Button'
import { DownloadIcon } from '../components/icons'
import { Section } from '../components/Section'
import { adAssets, blueprintNotice, creativeStatus, supply } from '../content/handover'

export function Handover() {
  return (
    <Section id="handover">
      <h3 className="type-sub">{adAssets.title}</h3>
      <ul className="mt-4 grid gap-x-6 gap-y-10 md:grid-cols-2">
        {adAssets.items.map((asset) => (
          <li key={asset.src} className="mx-auto w-full max-w-xl">
            <figure>
              <img
                src={asset.src}
                alt={asset.alt}
                width={1080}
                height={1350}
                loading="lazy"
                className="h-auto w-full rounded-surface border border-line"
              />
              <figcaption className="mt-4">
                <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="text-2xl leading-tight font-semibold">{asset.label}</span>
                  <span className="type-small text-muted tabular-nums">{adAssets.size}</span>
                </p>
                <Button href={asset.src} download={asset.filename} aria-label={asset.downloadLabel} className="mt-3 w-full">
                  <DownloadIcon />
                  {adAssets.downloadText}
                </Button>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-x-12 gap-y-2 border-y border-line py-5 md:grid-cols-2">
        <div>
          <p className="type-sub">{creativeStatus.ready}</p>
          <p className="mt-1 type-small text-muted">{creativeStatus.approval}</p>
        </div>
        <p className="measure type-small text-muted">{adAssets.note}</p>
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
        <div>
          <h3 className="type-sub">{supply.title}</h3>
          <ul className="mt-3">
            {supply.items.map((item) => (
              <li key={item} className="border-t border-line py-3">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="md:border-l md:border-line md:pl-12">
          <h3 className="type-title">{blueprintNotice.title}</h3>
          <p className="mt-4 measure text-muted">{blueprintNotice.body}</p>
        </div>
      </div>
    </Section>
  )
}
