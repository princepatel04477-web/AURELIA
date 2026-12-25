/** Carat options and the arithmetic behind a calculated price. Shared by the admin panel and the shop. */

export const METALS = [
  '18k yellow gold', '18k white gold', '18k rose gold',
  '14k yellow gold', '14k white gold', '14k rose gold',
  '22k yellow gold', '950 platinum', '925 silver',
] as const;

export type DiamondType = 'natural' | 'lab';
export const DIAMOND_LABEL: Record<DiamondType, string> = { natural: 'Natural diamond', lab: 'Lab-grown diamond' };

/** One carat weight of a piece. An empty price is calculated from the day's rates. */
export type CaratOption = { carat: number; natural: number | null; lab: number | null };

export type Rates = {
  gold22: number; // rupees per 10 g
  gold18: number;
  gold14: number;
  platinum: number; // per 10 g
  silver: number; // per kg
  natural: number; // per carat
  lab: number; // per carat
  gst: number; // percent, added to calculated prices
};

export const NO_RATES: Rates = { gold22: 0, gold18: 0, gold14: 0, platinum: 0, silver: 0, natural: 0, lab: 0, gst: 3 };

export type Making = { weight: number; making: number; other: number };

export type PriceParts = { metal: number; stones: number; making: number; gst: number };
export type Price = { total: number; parts?: PriceParts };

/** An offer the shop can sell: one metal, one diamond type, one carat weight. */
export type Offer = { metal: string; type: DiamondType; carat: number; price: number; parts?: PriceParts };

function ratePerGram(metal: string, rates: Rates): number {
  if (metal.includes('platinum')) return rates.platinum / 10;
  if (metal.includes('silver')) return rates.silver / 1000;
  if (metal.startsWith('22k')) return rates.gold22 / 10;
  if (metal.startsWith('14k')) return rates.gold14 / 10;
  return rates.gold18 / 10;
}

/** The typed price if there is one, otherwise metal + stones + making + GST. Null when a rate or the weight is missing. */
export function priceOf(option: CaratOption, type: DiamondType, metal: string, piece: Making, rates: Rates): Price | null {
  const typed = option[type];
  if (typed) return { total: typed };

  const perGram = ratePerGram(metal, rates);
  const perCarat = rates[type];
  if (!(piece.weight > 0) || !perGram || (option.carat > 0 && !perCarat)) return null;

  const metalValue = piece.weight * perGram;
  const stones = option.carat * perCarat;
  const making = piece.making + piece.other;
  const before = metalValue + stones + making;
  const total = Math.round((before * (1 + rates.gst / 100)) / 10) * 10;
  return {
    total,
    parts: {
      metal: Math.round(metalValue),
      stones: Math.round(stones),
      making: Math.round(making),
      gst: total - Math.round(metalValue) - Math.round(stones) - Math.round(making),
    },
  };
}
