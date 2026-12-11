'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import React, { useEffect } from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

/**
 * Full-bleed hero. The header sits on top of the image (white text),
 * so the negative top margin cancels the header height (8rem / 9rem)
 * plus the page's pt-16 (4rem).
 */
export const HighImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  const { setHeaderTheme } = useHeaderTheme()

  useEffect(() => {
    setHeaderTheme('dark')
  })

  const hasText = Boolean(richText) || (Array.isArray(links) && links.length > 0)

  return (
    <div
      className="relative -mt-[12rem] sm:-mt-[13rem] flex min-h-[80vh] items-end overflow-hidden text-white"
      data-theme="dark"
    >
      <div className="absolute inset-0 select-none">
        {media && typeof media === 'object' && (
          <Media fill imgClassName="object-cover object-[center_60%]" priority resource={media} />
        )}
      </div>
      {/* Flat scrim keeps the header and text legible on any photo */}
      <div className="absolute inset-0 bg-asukamethod/40" aria-hidden="true" />

      {hasText && (
        <div className="container relative z-10 pb-20 pt-48">
          <div className="max-w-5xl">
            {richText && (
              <RichText
                className="mb-8 prose-headings:font-light prose-headings:text-balance prose-h1:text-4xl sm:prose-h1:text-5xl md:prose-h1:text-7xl [&_h1]:[word-break:keep-all] [&_h1]:[overflow-wrap:anywhere] prose-p:max-w-2xl prose-p:text-xl prose-p:font-light"
                data={richText}
                enableGutter={false}
              />
            )}
            {Array.isArray(links) && links.length > 0 && (
              <ul className="flex flex-wrap gap-4">
                {links.map(({ link }, i) => {
                  return (
                    <li key={i}>
                      <CMSLink {...link} size="lg" />
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
