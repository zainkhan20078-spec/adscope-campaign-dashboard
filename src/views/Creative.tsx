import { Status } from '../components/ui'
import { View } from '../components/View'
import { creativeText } from '../content/creative'
import { Ads } from './creative/Ads'
import { Brand } from './creative/Brand'
import { CopyBlocks } from './creative/CopyBlocks'
import { Storyboard } from './creative/Storyboard'

export function Creative() {
  return (
    <View title="Creative" description={creativeText.description}>
      <p className="flex flex-wrap items-start gap-x-3 border-y border-line py-3">
        <Status tone="warn">{creativeText.draftStatus}</Status>
        <span>
          {creativeText.draftDetail}{' '}
          <a href="#/setup?legal" className="rounded-control font-semibold underline underline-offset-3">
            {creativeText.legalLink}
          </a>
        </span>
      </p>
      <Ads />
      <CopyBlocks />
      <Storyboard />
      <Brand />
    </View>
  )
}
