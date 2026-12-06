import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'
import { Section } from '@/components/ui/Section'
import { ContactCTA } from '@/components/ui/ContactCTA'
import { PageJsonLd, FaqJsonLd } from '@/components/shared/JsonLd'
import { localePath } from '@/lib/site'
import { PRODUCT_PAGES } from '@/lib/productPages'
import { pageMetadata } from '@/lib/seo'

// Buyer's guide to importing from Uzbekistan. Every company fact on this page comes from the
// company's answers (30 Nov 2026), the product spec sheets and the product list (6 Dec 2026).
// It never states MOQ, container load, Incoterms or prices; company specifics we don't have
// (samples, full document set, routes) are phrased as "ask us".

type Params = Promise<{ locale: string }>
type Faq = { question: string; answer: string }
type Step = { title: string; text: string }
type QualityItem = { name: string; text: string }

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'importGuide' })
  return pageMetadata({ locale, path: '/import-guide', title: t('title'), description: t('description') })
}

export default async function ImportGuidePage({ params }: { params: Params }) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'importGuide' })
  const tShared = await getTranslations({ locale, namespace: 'productPages.shared' })
  const tGroups = await getTranslations({ locale, namespace: 'catalog.groups' })

  const steps = t.raw('steps.items') as Step[]
  const documents = t.raw('documents.items') as string[]
  const quality = t.raw('quality.items') as QualityItem[]
  const faqs = t.raw('faq') as Faq[]
  const href = localePath(locale, '/import-guide')
  const h2 = 'font-serif text-display-sm font-semibold text-soil mb-4'
  const th = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-bark'
  const td = 'px-4 py-3 text-sm text-soil align-top'

  return (
    <>
      <PageJsonLd
        name={t('h1')}
        locale={locale}
        breadcrumbs={[
          { name: tShared('home'), href: localePath(locale) },
          { name: t('breadcrumb'), href },
        ]}
      />
      <FaqJsonLd items={faqs} />

      {/* Hero: plain HTML, no entrance animation, so the H1 and intro are readable without JS. */}
      <section className="pt-32 pb-16 bg-brand-forest grain-overlay" aria-label={t('h1')}>
        <div className="container-base">
          <nav aria-label="Breadcrumb" className="text-xs text-stone/70 mb-6">
            <Link href={localePath(locale)} className="hover:text-cream">
              {tShared('home')}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-cream/90">{t('breadcrumb')}</span>
          </nav>
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-lime block mb-4">
            {t('eyebrow')}
          </span>
          <h1 className="font-serif text-display-md text-cream font-semibold text-balance max-w-3xl mb-6">{t('h1')}</h1>
          <p className="text-stone/80 text-lg max-w-2xl leading-relaxed">{t('intro')}</p>
        </div>
      </section>

      {/* Regions, harvest and storage per product */}
      <Section background="cream">
        <h2 className={h2}>{t('why.title')}</h2>
        <p className="text-bark text-base leading-relaxed max-w-3xl mb-8">{t('why.text')}</p>
        <div className="relative overflow-x-auto bg-white rounded-2xl border border-parchment shadow-sm">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="bg-parchment/60">
                {(['product', 'regions', 'harvest', 'storage'] as const).map((c) => (
                  <th key={c} scope="col" className={th}>
                    {t(`why.columns.${c}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PRODUCT_PAGES.map((p) => (
                <tr key={p.slug} className="border-t border-parchment">
                  <th scope="row" className={`${td} text-left font-semibold`}>
                    <Link
                      href={localePath(locale, `/catalog/${p.slug}`)}
                      className="text-brand-green hover:text-brand-green-hover"
                    >
                      {tGroups(p.group)}
                    </Link>
                  </th>
                  <td className={td}>{t(`why.rows.${p.group}.regions`)}</td>
                  <td className={`${td} whitespace-nowrap`}>{t(`why.rows.${p.group}.harvest`)}</td>
                  <td className={td}>{t(`why.rows.${p.group}.storage`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-bark text-sm leading-relaxed max-w-3xl mt-5">{t('why.note')}</p>
      </Section>

      {/* How an order works */}
      <Section background="white">
        <h2 className={`${h2} mb-8`}>{t('steps.title')}</h2>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 max-w-5xl">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span
                className="flex-shrink-0 w-9 h-9 rounded-full bg-brand-green text-white font-semibold text-sm flex items-center justify-center"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="font-serif text-lg font-semibold text-soil mb-1.5">{step.title}</h3>
                <p className="text-bark text-base leading-relaxed">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* Documents and transport */}
      <Section background="parchment">
        <div className="max-w-3xl">
          <h2 className={h2}>{t('documents.title')}</h2>
          <p className="text-bark text-base leading-relaxed mb-4">{t('documents.text')}</p>
          <ul className="list-disc pl-5 space-y-1.5 text-bark text-base leading-relaxed marker:text-brand-green mb-6">
            {documents.map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
          <p className="text-bark text-base leading-relaxed mb-4">{t('documents.gsp')}</p>
          <p className="text-bark text-base leading-relaxed">{t('documents.route')}</p>
        </div>
      </Section>

      {/* Quality checks */}
      <Section background="cream">
        <h2 className={h2}>{t('quality.title')}</h2>
        <p className="text-bark text-base leading-relaxed max-w-3xl mb-8">{t('quality.intro')}</p>
        <dl className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {quality.map((item) => (
            <div key={item.name} className="bg-white rounded-2xl border border-parchment p-6">
              <dt className="font-serif text-lg font-semibold text-soil mb-2">{item.name}</dt>
              <dd className="text-bark text-base leading-relaxed">{item.text}</dd>
            </div>
          ))}
        </dl>
        <p className="text-bark text-sm leading-relaxed max-w-3xl mt-6">{t('quality.note')}</p>
      </Section>

      {/* Packaging */}
      <Section background="white" narrow>
        <h2 className={h2}>{t('packaging.title')}</h2>
        <p className="text-bark text-base leading-relaxed">{t('packaging.text')}</p>
      </Section>

      {/* FAQ: every answer is visible in the HTML (no accordion). */}
      <Section background="cream" narrow>
        <h2 className={`${h2} mb-8`}>{t('faqTitle')}</h2>
        <dl className="space-y-6">
          {faqs.map(({ question, answer }) => (
            <div key={question} className="border-b border-parchment pb-6 last:border-0">
              <dt className="font-serif text-lg font-semibold text-soil mb-2">{question}</dt>
              <dd className="text-bark text-base leading-relaxed">{answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Product pages */}
      <Section background="parchment">
        <h2 className={h2}>{t('productsTitle')}</h2>
        <p className="text-bark text-base leading-relaxed mb-6">{t('productsText')}</p>
        <ul className="flex flex-wrap gap-3">
          {PRODUCT_PAGES.map((p) => (
            <li key={p.slug}>
              <Link
                href={localePath(locale, `/catalog/${p.slug}`)}
                className="inline-flex items-center gap-2 bg-white border border-parchment rounded-xl px-5 py-3 text-sm font-semibold text-soil hover:border-brand-green hover:text-brand-green transition-colors"
              >
                {tGroups(p.group)}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Final CTA */}
      <Section background="cream">
        <div className="text-center">
          <h2 className={h2}>{t('ctaTitle')}</h2>
          <p className="text-bark text-lg max-w-xl mx-auto mb-8">{t('ctaText')}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <ContactCTA size="lg" />
            <Link
              href={localePath(locale, '/contacts')}
              className="text-sm font-semibold text-brand-green hover:text-brand-green-hover"
            >
              {t('contactsLink')}
            </Link>
          </div>
        </div>
      </Section>
    </>
  )
}
