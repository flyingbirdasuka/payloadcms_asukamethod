import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'

export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <div data-theme="dark" className="my-16 bg-asukamethod py-12 text-white">
      <div
        className={`container flex flex-col gap-8 md:flex-row md:items-center ${richText ? 'md:justify-between' : 'md:justify-center'}`}
      >
        {richText && (
          <div className="max-w-[48rem] flex items-center">
            <RichText className="mb-0" data={richText} enableGutter={false} />
          </div>
        )}
        <div className="flex flex-row flex-wrap gap-4">
          {(links || []).map(({ link }, i) => {
            return <CMSLink key={i} size="lg" {...link} />
          })}
        </div>
      </div>
    </div>
  )
}
