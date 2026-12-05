// One page per product group at /catalog/<slug> (all locales).
// The table shows quality grade, grade / caliber and packaging only; grade / caliber and packaging
// come from lib/catalog.ts, the same values the catalog cards show. Source: the company's product
// list of 5 Dec 2026, where every product is highest grade. Do not add a value here without a source.
import { CATALOG, type GroupId, type Product } from '@/lib/catalog'

export type CellKey = 'highest'

/** Plain text or a translated value from productPages.shared.values. */
export type Cell = string | { key: CellKey }

export interface ProductPage {
  slug: string
  group: GroupId
  /** Quality grade shown for every product of the group, unless `quality` overrides it. */
  defaultQuality: Cell
  /** Per-product quality grade, keyed by product id from lib/catalog.ts. */
  quality?: Record<string, Cell>
  /** Raisins only: the "raisins vs sultanas" explainer (productPages.groups.<group>.extra). */
  hasExtra?: boolean
}

const HIGHEST: Cell = { key: 'highest' }

export const PRODUCT_PAGES: ProductPage[] = [
  { slug: 'raisins', group: 'raisins', defaultQuality: HIGHEST, hasExtra: true },
  { slug: 'dried-apricots', group: 'apricots', defaultQuality: HIGHEST },
  { slug: 'prunes', group: 'prunes', defaultQuality: HIGHEST },
  { slug: 'walnuts', group: 'walnuts', defaultQuality: HIGHEST },
  { slug: 'peanuts', group: 'peanuts', defaultQuality: HIGHEST },
  { slug: 'almonds', group: 'almonds', defaultQuality: HIGHEST },
]

export const productPage = (slug: string) => PRODUCT_PAGES.find((p) => p.slug === slug)

export const productPageSlug = (group: GroupId) => PRODUCT_PAGES.find((p) => p.group === group)?.slug

export const groupProducts = (group: GroupId): Product[] =>
  CATALOG.flatMap((c) => c.groups).find((g) => g.id === group)?.products ?? []

export const qualityFor = (page: ProductPage, productId: string): Cell =>
  page.quality?.[productId] ?? page.defaultQuality
