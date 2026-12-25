import { COLLECTION_PIECES, type CollectionCategory, type CollectionPiece } from '@/lib/collections';
import { NO_RATES, type Rates } from '@/lib/pricing';
import {
  imagesOf,
  metalsOf,
  offersOf,
  SUPABASE_KEY,
  SUPABASE_URL,
  supabaseConfigured,
  type ProductRow,
} from '@/lib/supabase';

/** Seconds before a change made in the admin panel reaches the shop. */
const REFRESH = 30;

/**
 * The catalogue the shop shows: the admin's products once Supabase is connected,
 * the built-in eight until then, or if the database cannot be reached.
 */
export async function getProducts(): Promise<CollectionPiece[]> {
  if (!supabaseConfigured) return COLLECTION_PIECES;

  try {
    const [rows, saved] = await Promise.all([
      get<ProductRow[]>('products?select=*&published=eq.true&order=sort_order.asc,created_at.desc'),
      get<{ data: Partial<Rates> }[]>('rates?select=data'),
    ]);
    const rates = { ...NO_RATES, ...saved[0]?.data };
    return rows.map((row) => toPiece(row, rates));
  } catch (error) {
    // eslint-disable-next-line no-console -- the only trace of an outage in the server logs.
    console.error('Could not load products:', error);
    return COLLECTION_PIECES;
  }
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY },
    next: { revalidate: REFRESH },
  });
  if (!response.ok) throw new Error(`Supabase answered ${response.status}`);
  return (await response.json()) as T;
}

function toPiece(row: ProductRow, rates: Rates): CollectionPiece {
  const offers = offersOf(row, rates);
  const images = imagesOf(row);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as CollectionCategory,
    metal: metalsOf(row)[0] ?? row.metal,
    stone: row.stone,
    caratWeight: offers[0]?.carat ?? Number(row.carat_weight),
    priceINR: offers.length ? Math.min(...offers.map((offer) => offer.price)) : 0,
    image: images[0] ?? row.image_url,
    description: row.description,
    offers,
    images,
    sku: row.sku,
    clarity: row.clarity,
    colour: row.colour,
    sizes: row.sizes,
    availability: row.availability,
  };
}
