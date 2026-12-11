import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  const serverUrl = getServerSideURL()

  let url = serverUrl + '/website-template-OG.webp'

  if (image && typeof image === 'object' && 'url' in image) {
    const ogUrl = image.sizes?.og?.url

    url = ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }

  return url
}

const DEFAULT_DESCRIPTION = {
  en: 'Asuka Method - Online dance lessons.',
  ja: 'Asuka Method - オンラインダンスレッスン',
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  lang?: 'en' | 'ja'
  /** Path without locale prefix, e.g. '/' or '/online-class' */
  path?: string
}): Promise<Metadata> => {
  const { doc, lang = 'en', path } = args
  const description = doc?.meta?.description || DEFAULT_DESCRIPTION[lang]

  const ogImage = getImageURL(doc?.meta?.image)

  const metaTitle = doc?.meta?.title
  // Don't append the brand if the title already contains it.
  const title = metaTitle
    ? /asuka method|アスカ・?メソッド/i.test(metaTitle)
      ? metaTitle
      : metaTitle + ' | Asuka Method'
    : 'Asuka Method'

  const jaPath = path ? `/ja${path === '/' ? '' : path}` : undefined
  const alternates: Metadata['alternates'] =
    path && jaPath
      ? {
          canonical: lang === 'ja' ? jaPath : path,
          languages: { en: path, ja: jaPath, 'x-default': path },
        }
      : undefined

  return {
    alternates,
    description,
    openGraph: mergeOpenGraph({
      description,
      images: ogImage
        ? [
            {
              url: ogImage,
            },
          ]
        : undefined,
      title,
      url: Array.isArray(doc?.slug) ? doc?.slug.join('/') : '/',
    }),
    title,
  }
}
