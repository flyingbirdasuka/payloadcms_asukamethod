import { cn } from '@/utilities/ui'
import React from 'react'
import RichText from '@/components/RichText'

import type { ContentBlock as ContentBlockProps } from '@/payload-types'

import { CMSLink } from '../../components/Link'

type LexicalNode = { format?: unknown; children?: { text?: string }[] }

// The first non-empty block of the rich text (stray empty paragraphs are skipped).
const isCenteredFirst = (richText: unknown): boolean => {
  const children = (richText as { root?: { children?: LexicalNode[] } } | null | undefined)?.root
    ?.children
  const first = children?.find((node) => node.children?.some((child) => child.text?.trim()))
  return first?.format === 'center'
}

export const ContentBlock: React.FC<ContentBlockProps> = (props) => {
  const { columns } = props

  const colsSpanClasses = {
    full: '12',
    half: '6',
    oneThird: '4',
    twoThirds: '8',
  }

  // A row of 2+ one-third columns is shown as cards on a tinted band.
  const isCardRow =
    !!columns && columns.length >= 2 && columns.every((col) => col.size === 'oneThird')

  // Two half columns read as "heading | text": show headings large and light.
  const isTwoHalves = !!columns && columns.length === 2 && columns.every((col) => col.size === 'half')

  const content = (
    <div className={cn('container', isCardRow ? 'py-16' : 'my-16')}>
      <div
        className={cn('grid grid-cols-4 lg:grid-cols-12', isCardRow ? 'gap-6' : 'gap-y-8 gap-x-16')}
      >
        {columns &&
          columns.length > 0 &&
          columns.map((col, index) => {
            const { enableLink, link, richText, size } = col

            return (
              <div
                className={cn(`col-span-4 lg:col-span-${colsSpanClasses[size!]}`, {
                  'md:col-span-2': size !== 'full',
                  'rounded-xl bg-white p-6 shadow-sm dark:bg-white/10': isCardRow,
                  // Keep the heading in view while the longer text scrolls beside it.
                  'self-start lg:sticky lg:top-28': isTwoHalves && index === 0,
                })}
                key={index}
              >
                {richText && (
                  <RichText
                    className={cn('prose-lg', {
                      'max-w-3xl': size === 'full',
                      // A full-width column that starts with centered text is a pull quote.
                      'mx-auto prose-headings:font-light prose-h2:text-3xl lg:prose-h2:text-4xl':
                        size === 'full' && isCenteredFirst(richText),
                      'prose-headings:font-light prose-h2:text-3xl prose-h3:text-3xl lg:prose-h2:text-4xl lg:prose-h3:text-4xl':
                        isTwoHalves,
                    })}
                    data={richText}
                    enableGutter={false}
                  />
                )}

                {enableLink && <CMSLink {...link} />}
              </div>
            )
          })}
      </div>
    </div>
  )

  if (!isCardRow) return content

  return <div className="my-16 bg-asukamethod/5 dark:bg-white/5">{content}</div>
}
