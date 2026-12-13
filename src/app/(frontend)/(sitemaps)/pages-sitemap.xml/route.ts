import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      process.env.VERCEL_PROJECT_PRODUCTION_URL ||
      'https://example.com'

    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    })

    const dateFallback = new Date().toISOString()


    // Utility pages that should not be listed in search results.
    const EXCLUDED_SLUGS = new Set(['cancelled', 'thank-you', 'booking'])

    // Every page (plus the code-only videos page) in both languages, with hreflang links.
    const paths = [
      ...(results.docs || [])
        .filter((page) => Boolean(page?.slug) && !EXCLUDED_SLUGS.has(page.slug as string))
        .map((page) => ({
          path: page.slug === 'home' ? '/' : `/${page.slug}`,
          lastmod: page.updatedAt || dateFallback,
        })),
      { path: '/videos', lastmod: dateFallback },
    ].filter(
      (entry, index, all) => entry.path !== '/home' && all.findIndex((e) => e.path === entry.path) === index,
    )

    return paths.flatMap(({ path, lastmod }) => {
      const en = `${SITE_URL}${path}`
      const ja = `${SITE_URL}/ja${path === '/' ? '' : path}`
      const alternateRefs = [
        { href: en, hreflang: 'en' },
        { href: ja, hreflang: 'ja' },
        { href: en, hreflang: 'x-default' },
      ]
      return [
        { loc: en, lastmod, alternateRefs },
        { loc: ja, lastmod, alternateRefs },
      ]
    })
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
