'use client'

import { useHeaderTheme } from '@/providers/HeaderTheme'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import type { Header } from '@/payload-types'
import { HeaderNav } from './Nav'

interface HeaderClientProps {
  data: Header
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const [theme, setTheme] = useState<string | null>(null)
  const { headerTheme, setHeaderTheme } = useHeaderTheme()
  const pathname = usePathname()

  useEffect(() => {
    setHeaderTheme(null)
  }, [pathname])

  // Follow the page's header theme, and fall back to the site theme when a page sets none
  // (otherwise the 'dark' set by a hero stays after navigating to a light page)
  useEffect(() => {
    setTheme(headerTheme ?? null)
  }, [headerTheme])

  return (
    <header className="container relative z-20" {...(theme ? { 'data-theme': theme } : {})}>
      <div className="py-8 flex justify-between">
        <Link href="/">
          {typeof data.logo === 'object' && data.logo?.url ? (
            <img
              src={data.logo.url ?? undefined}
              alt={data.logo.alt || 'Logo'}
              className="h-16 sm:h-20 w-auto max-w-[160px] object-contain brightness-0 dark:brightness-100"
            />
          ) : (
            <span className="text-xl font-bold">Asuka Method</span>
          )}
        </Link>
        <HeaderNav data={data} />
      </div>
    </header>
  )
}
