'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { useTranslations, useLocale } from 'next-intl'
import { usePathname } from 'next/navigation'
import { ChevronDown, Menu, X } from 'lucide-react'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ContactCTA } from '@/components/ui/ContactCTA'
import { cn } from '@/lib/utils'
import { NAV_LINKS } from '@/lib/constants'
import { localePath, stripLocale } from '@/lib/site'
import { PRODUCT_PAGES } from '@/lib/productPages'
import { lockPageScroll } from '@/lib/lenis'

export default function Navbar() {
  const t = useTranslations('nav')
  const tGroups = useTranslations('catalog.groups')
  const locale = useLocale()
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  // Set after Catalog or a product is clicked, so the hover dropdown closes even though the
  // mouse is still over it; cleared when the mouse leaves the Catalog item.
  const [catalogMenuClosed, setCatalogMenuClosed] = useState(false)
  // Entrance animation starts after mount: `initial={false}` skips mount animations,
  // and a hidden `initial` would render inline opacity:0 into the static HTML.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const prefersReducedMotion = useReducedMotion()

  // Compare locale-free paths: identical on the server (/en/...) and in the browser (/...).
  const path = stripLocale(pathname)
  const isHomePage = path === '/'

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Keep the page behind the full-screen mobile menu from scrolling.
  useEffect(() => {
    if (!mobileOpen) return
    return lockPageScroll()
  }, [mobileOpen])

  const isLight = isHomePage && !scrolled && !mobileOpen

  return (
    <>
      <motion.header
        className={cn(
          'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
          scrolled
            ? 'bg-cream/95 backdrop-blur-md shadow-sm border-b border-parchment'
            : isHomePage
            ? 'bg-transparent'
            : 'bg-cream/95 backdrop-blur-md border-b border-parchment'
        )}
        data-reveal="nav"
        initial={false}
        animate={!mounted ? {} : prefersReducedMotion ? { y: 0, opacity: 1 } : { y: [-80, 0], opacity: [0, 1] }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <div className="container-base">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link
              href={localePath(locale)}
              className="flex-shrink-0 focus-visible:outline-brand-green rounded-lg"
              aria-label="Nomad Agro — Home"
            >
              <Image
                src="/logotype1.webp"
                alt="Nomad Agro"
                width={140}
                height={40}
                className="h-8 md:h-10 w-auto object-contain"
                priority
              />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Main navigation">
              {NAV_LINKS.map(({ href, key }) => {
                const fullHref = localePath(locale, href)
                const isActive = path === href || (href !== '/' && path.startsWith(`${href}/`))
                const link = (
                  <Link
                    key={key}
                    href={fullHref}
                    className={cn(
                      'relative px-2 xl:px-3 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green',
                      isLight
                        ? isActive
                          ? 'text-brand-lime'
                          : 'text-cream/80 hover:text-cream hover:bg-white/10'
                        : isActive
                        ? 'text-brand-green'
                        : 'text-bark hover:text-soil hover:bg-parchment'
                    )}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={
                      key === 'catalog'
                        ? (e) => {
                            // Clicking Catalog itself also closes its dropdown (mouse and focus are
                            // still on the item, so CSS hover/focus-within would keep it open).
                            setCatalogMenuClosed(true)
                            e.currentTarget.blur()
                          }
                        : undefined
                    }
                  >
                    {t(key as 'home' | 'about' | 'reviews' | 'catalog' | 'importGuide' | 'contact')}
                    {key === 'catalog' && <ChevronDown className="inline w-3.5 h-3.5 ml-1 -mt-0.5" aria-hidden="true" />}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className={cn(
                          'absolute bottom-0.5 left-3 right-3 h-0.5 rounded-full',
                          isLight ? 'bg-brand-lime' : 'bg-brand-green'
                        )}
                      />
                    )}
                  </Link>
                )
                if (key !== 'catalog') return link
                // Product pages. Always in the HTML (shown on hover / keyboard focus by CSS),
                // so crawlers find the links without running JavaScript.
                return (
                  <div key={key} className="relative group" onMouseLeave={() => setCatalogMenuClosed(false)}>
                    {link}
                    <div
                      className={cn(
                        'absolute left-0 top-full pt-2 invisible opacity-0 transition-opacity duration-150',
                        !catalogMenuClosed &&
                          'group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
                      )}
                    >
                      <ul className="min-w-[220px] rounded-xl border border-parchment bg-cream p-2 shadow-lg">
                        {PRODUCT_PAGES.map((p) => {
                          const productHref = localePath(locale, `/catalog/${p.slug}`)
                          const isCurrent = path === `/catalog/${p.slug}`
                          return (
                            <li key={p.slug}>
                              <Link
                                href={productHref}
                                className={cn(
                                  'block rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
                                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green',
                                  isCurrent
                                    ? 'text-brand-green bg-parchment'
                                    : 'text-bark hover:text-soil hover:bg-parchment'
                                )}
                                aria-current={isCurrent ? 'page' : undefined}
                                onClick={(e) => {
                                  setCatalogMenuClosed(true)
                                  e.currentTarget.blur()
                                }}
                              >
                                {tGroups(p.group)}
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  </div>
                )
              })}
            </nav>

            {/* Right side */}
            <div className="hidden lg:flex items-center gap-3">
              <LanguageSwitcher light={isLight} />
              <ContactCTA
                variant={isLight ? 'ghost' : 'primary'}
                size="sm"
                label={t('requestQuote')}
                className="whitespace-nowrap"
              />
            </div>

            {/* Mobile right */}
            <div className="flex lg:hidden items-center gap-2">
              <LanguageSwitcher light={isLight} />
              <button
                onClick={() => setMobileOpen((v) => !v)}
                className={cn(
                  'p-2 rounded-xl cursor-pointer transition-colors duration-150',
                  isLight ? 'text-cream hover:bg-white/10' : 'text-bark hover:bg-parchment hover:text-soil'
                )}
                aria-label={mobileOpen ? t('close') : t('menu')}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-30 bg-cream pt-20 pb-8 px-4 flex flex-col overflow-y-auto lg:hidden"
            data-lenis-prevent
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: '100%' }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <nav className="flex flex-col gap-1 mb-8" aria-label="Mobile navigation">
              {NAV_LINKS.map(({ href, key }, i) => {
                const fullHref = localePath(locale, href)
                const isActive = path === href || (href !== '/' && path.startsWith(`${href}/`))
                return (
                  <motion.div
                    key={key}
                    initial={prefersReducedMotion ? {} : { opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                  >
                    <Link
                      href={fullHref}
                      className={cn(
                        'block px-4 py-4 rounded-xl text-lg font-medium transition-colors duration-150',
                        isActive
                          ? 'text-brand-green bg-parchment font-semibold'
                          : 'text-bark hover:text-soil hover:bg-parchment'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {t(key as 'home' | 'about' | 'reviews' | 'catalog' | 'importGuide' | 'contact')}
                    </Link>
                    {key === 'catalog' && (
                      <ul className="ml-4 mt-1 mb-2 border-l border-parchment pl-3">
                        {PRODUCT_PAGES.map((p) => {
                          const productHref = localePath(locale, `/catalog/${p.slug}`)
                          const isCurrent = path === `/catalog/${p.slug}`
                          return (
                            <li key={p.slug}>
                              <Link
                                href={productHref}
                                className={cn(
                                  'block px-4 py-2.5 rounded-xl text-base transition-colors duration-150',
                                  isCurrent
                                    ? 'text-brand-green font-semibold'
                                    : 'text-bark hover:text-soil hover:bg-parchment'
                                )}
                                aria-current={isCurrent ? 'page' : undefined}
                              >
                                {tGroups(p.group)}
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </motion.div>
                )
              })}
            </nav>
            <div className="mt-auto">
              <ContactCTA size="lg" label={t('requestQuote')} className="w-full justify-center" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
