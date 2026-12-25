import { priceOf, type CaratOption, type DiamondType, type Offer, type Rates } from '@/lib/pricing';

/**
 * Supabase connection details. Both are public values: what a visitor may do
 * with them is decided by the row level security in `supabase/setup.sql`.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '') ?? '';
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const IMAGE_BUCKET = 'product-images';

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  metal: string;
  stone: string;
  carat_weight: number;
  price_inr: number;
  image_url: string;
  description: string;
  published: boolean;
  sort_order: number;
  sku: string;
  metals: string[];
  metal_weight_g: number;
  making_inr: number;
  other_inr: number;
  diamonds: 'natural' | 'lab' | 'both';
  options: CaratOption[];
  clarity: string;
  colour: string;
  sizes: string[];
  images: string[];
  availability: Availability;
};

export type Availability = 'made-to-order' | 'in-stock' | 'sold-out';
export const AVAILABILITY: Record<Availability, string> = {
  'made-to-order': 'Made to order',
  'in-stock': 'In stock',
  'sold-out': 'Sold out',
};

/** Rows seeded or saved without carat options or a metal list fall back to their single values. */
export const optionsOf = (row: ProductRow): CaratOption[] =>
  row.options?.length
    ? row.options
    : [{ carat: Number(row.carat_weight), natural: row.price_inr || null, lab: null }];
export const metalsOf = (row: ProductRow): string[] => (row.metals?.length ? row.metals : [row.metal]);
export const imagesOf = (row: ProductRow): string[] => (row.images?.length ? row.images : [row.image_url]);
export const typesOf = (row: Pick<ProductRow, 'diamonds'>): DiamondType[] =>
  row.diamonds === 'both' ? ['natural', 'lab'] : [row.diamonds ?? 'natural'];

/** Every priced combination of metal, diamond type and carat weight. */
export function offersOf(row: ProductRow, rates: Rates): Offer[] {
  const piece = { weight: Number(row.metal_weight_g), making: row.making_inr, other: row.other_inr };
  return metalsOf(row).flatMap((metal) =>
    typesOf(row).flatMap((type) =>
      optionsOf(row).flatMap((option) => {
        const price = priceOf(option, type, metal, piece, rates);
        return price ? [{ metal, type, carat: option.carat, price: price.total, parts: price.parts }] : [];
      })
    )
  );
}
