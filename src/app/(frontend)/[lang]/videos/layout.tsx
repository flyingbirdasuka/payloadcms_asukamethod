import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { generateMeta } from '@/utilities/generateMeta'
import { getServerSideURL } from '@/utilities/getURL'

// The videos page is a client component, so its SEO text lives here.
const SEO = {
  en: {
    title: 'Asuka Method Dance Videos | Exercises, Choreography & Flow',
    description:
      'Watch Asuka Method dance videos: exercises, choreography and flowing movement to music. Browse by category and dance along at home.',
  },
  ja: {
    title:
      'アスカ・メソッド ダンス動画 | 呼吸と流れを感じるエクササイズやコレオグラフィーを自宅で楽しむ動画一覧',
    description:
      'アスカ・メソッドのダンス動画を一覧で紹介。呼吸と流れを大切にしたエクササイズやコレオグラフィーを、カテゴリー別に探して自宅で一緒に踊れます。初めての方も、ぜひ動画を見ながら気軽に体を動かして楽しめます。',
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang: rawLang } = await params
  const lang = rawLang === 'ja' ? 'ja' : 'en'
  const { title, description } = SEO[lang]

  const meta = await generateMeta({
    doc: { meta: { title, description } } as Parameters<typeof generateMeta>[0]['doc'],
    lang,
    path: '/videos',
  })

  // Use the same share image as the home page instead of the template default.
  const image = `${getServerSideURL()}/api/media/file/asukamethod-1200x630.jpg`
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [{ url: image }] },
  }
}

export default async function VideosLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  return (
    <>
      <h1 className="sr-only">{lang === 'ja' ? 'ダンス動画' : 'Dance videos'}</h1>
      {children}
    </>
  )
}
