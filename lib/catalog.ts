// Single source of truth for the product range: the company's product list of 5 Dec 2026,
// updated 6 Dec 2026 (18 products, all highest grade). public/NOMAD_AGRO_PRODUCTS.pdf predates it.
// Each card shows only two facts: grade / caliber and packaging.
// Product names live in messages/*.json under catalog.items.<id>; labels under
// catalog.specs; worded values under catalog.values.

// Product photos live in public/images/products/<id>.webp. next/image responses are cached
// by browsers for 31 days (minimumCacheTTL in next.config.ts), so a photo replaced under the
// same URL stays stale for returning visitors. To replace one photo, save it as <id>-v<N>.webp,
// delete the old file and set PHOTO_VERSION[id] = N below.
export const PRODUCT_IMAGE_DIR = '/images/products'
const PHOTO_VERSION: Partial<Record<string, number>> = {
  apricotLimonka: 2,
}
export const productImage = (id: string) => {
  const v = PHOTO_VERSION[id]
  return `${PRODUCT_IMAGE_DIR}/${id}${v ? `-v${v}` : ''}.webp`
}

export type SpecLabel = 'grade' | 'packaging'

export type ValueKey = 'box5or10' | 'pcs100' | 'size' | 'sizeNo'

/** Plain text or a translated value, optionally with a number/range `n`. */
export type SpecValue = string | { key: ValueKey; n?: string }

export interface Product {
  id: string
  specs: Array<[SpecLabel, SpecValue]>
}

export type GroupId = 'raisins' | 'apricots' | 'prunes' | 'walnuts' | 'peanuts' | 'almonds'

export interface ProductGroup {
  id: GroupId
  products: Product[]
}

export type CategoryId = 'driedFruits' | 'nuts'

export interface CatalogCategory {
  id: CategoryId
  /** URL anchor on /catalog, e.g. /en/catalog#nuts */
  slug: string
  gradient: string
  groups: ProductGroup[]
}

const box: SpecValue = { key: 'box5or10' }

const product = (id: string, grade: SpecValue): Product => ({
  id,
  specs: [
    ['grade', grade],
    ['packaging', box],
  ],
})

/** Pieces per 100 g (raisins). */
const pcs100 = (n: string): SpecValue => ({ key: 'pcs100', n })
/** Numbered size, e.g. "Size No. 1" (dried apricots). */
const sizeNo = (n: string): SpecValue => ({ key: 'sizeNo', n })
/** Size as the company writes it, e.g. "Size 80/90". */
const size = (n: string): SpecValue => ({ key: 'size', n })

export const CATALOG: CatalogCategory[] = [
  {
    id: 'driedFruits',
    slug: 'dried-fruits',
    gradient: 'from-amber-800 to-orange-900',
    groups: [
      {
        id: 'raisins',
        products: [
          product('raisinRedThompson', pcs100('280–330')),
          product('raisinGoldenStandard', pcs100('280–300')),
          product('raisinGoldenJumbo', pcs100('120–130')),
          product('raisinSoyaki170', pcs100('170')),
          product('raisinSoyaki120', pcs100('120–130')),
          product('raisinSoyaki100', pcs100('100')),
          product('raisinKunaki300', pcs100('300–400')),
          product('raisinKunaki200', pcs100('200–220')),
        ],
      },
      {
        id: 'apricots',
        products: [
          product('apricotSubhana', sizeNo('1')),
          product('apricotSubhanaNatural', sizeNo('1')),
          product('apricotLimonka', sizeNo('1')),
          product('apricotIsfarak', sizeNo('3')),
        ],
      },
      {
        id: 'prunes',
        products: [product('pruneHungarianPitted', size('80/90'))],
      },
    ],
  },
  {
    id: 'nuts',
    slug: 'nuts',
    gradient: 'from-stone-700 to-amber-900',
    groups: [
      {
        id: 'walnuts',
        products: [
          product('walnut100', '100%'),
          product('walnut7030', '70% / 30%'),
          product('walnutAmber8020', '80% / 20%'),
        ],
      },
      {
        id: 'peanuts',
        products: [product('peanutRoasted', size('6+'))],
      },
      {
        id: 'almonds',
        products: [product('almondKernel', size('12+'))],
      },
    ],
  },
]
