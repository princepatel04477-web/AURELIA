'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatINR, type CollectionPiece } from '@/lib/collections';
import { DIAMOND_LABEL, type Offer } from '@/lib/pricing';

const unique = <T,>(values: T[]) => [...new Set(values)];

function Choice<T extends string | number>({
  legend,
  values,
  value,
  label,
  onPick,
}: {
  legend: string;
  values: T[];
  value: T | undefined;
  label: (v: T) => string;
  onPick: (v: T) => void;
}) {
  return (
    <fieldset className="mt-6">
      <legend className="text-[0.85rem] text-muted">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={v === value}
            onClick={() => onPick(v)}
            className={`min-h-11 rounded-full border px-4 text-[0.85rem] first-letter:uppercase ${
              v === value ? 'border-gold bg-surface text-ivory' : 'border-line text-muted hover:text-ivory'
            }`}
          >
            {label(v)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Choose metal, diamond, carat and size; the price follows. */
export function PieceOptions({ piece }: { piece: CollectionPiece }) {
  const offers = piece.offers ?? [];
  const [wanted, setWanted] = useState<Partial<Offer>>({});
  const [size, setSize] = useState('');

  // The offer closest to what was picked, so a choice never lands on an unsold combination.
  const score = (o: Offer) =>
    (o.metal === wanted.metal ? 4 : 0) + (o.type === wanted.type ? 2 : 0) + (o.carat === wanted.carat ? 1 : 0);
  const offer = offers.reduce<Offer | undefined>(
    (best, o) => (!best || score(o) > score(best) ? o : best),
    undefined
  );

  const metals = unique(offers.map((o) => o.metal));
  const types = unique(offers.map((o) => o.type));
  const carats = unique(offers.map((o) => o.carat)).sort((a, b) => a - b);
  const price = offer?.price ?? piece.priceINR;
  const pick = (change: Partial<Offer>) => setWanted({ ...offer, ...change });

  const query = new URLSearchParams({ piece: piece.slug });
  if (offer) {
    query.set('metal', offer.metal);
    query.set('type', offer.type);
    query.set('carat', String(offer.carat));
  }
  if (size) query.set('size', size);

  return (
    <div className="mt-8 border-t border-line pt-2">
      {metals.length > 0 ? (
        <Choice legend="Metal" values={metals} value={offer?.metal} label={(v) => v} onPick={(metal) => pick({ metal })} />
      ) : null}
      {carats.some((c) => c > 0) ? (
        <>
          <Choice legend="Diamond" values={types} value={offer?.type} label={(v) => DIAMOND_LABEL[v]} onPick={(type) => pick({ type })} />
          <Choice legend="Total carat weight" values={carats} value={offer?.carat} label={(v) => `${v} ct`} onPick={(carat) => pick({ carat })} />
        </>
      ) : null}
      {piece.sizes?.length ? (
        <Choice legend="Ring size" values={piece.sizes} value={size} label={(v) => v} onPick={setSize} />
      ) : null}

      <div aria-live="polite" className="mt-8">
        <p className="display lining-nums text-[clamp(1.8rem,3.4vw,2.6rem)] tabular-nums text-gold-bright">
          {price ? formatINR(price) : 'Price on request'}
        </p>
        <p className="mt-2 text-meta text-muted">
          {offer?.parts ? 'At today’s rates, GST included.' : 'Inclusive of duties within India.'}
        </p>
        {offer?.parts ? (
          <details className="mt-3 text-[0.85rem]">
            <summary className="min-h-11 cursor-pointer py-3 text-muted">Price breakdown</summary>
            <dl className="max-w-xs space-y-1 tabular-nums">
              {(
                [
                  ['Metal', offer.parts.metal],
                  ['Diamonds', offer.parts.stones],
                  ['Making', offer.parts.making],
                  ['GST', offer.parts.gst],
                ] as const
              ).map(([term, amount]) =>
                amount ? (
                  <div key={term} className="flex justify-between gap-6">
                    <dt className="text-muted">{term}</dt>
                    <dd>{formatINR(amount)}</dd>
                  </div>
                ) : null
              )}
            </dl>
          </details>
        ) : null}
      </div>

      {piece.availability === 'sold-out' ? (
        <p className="mt-6 text-muted">This one is sold. Ask us to make another.</p>
      ) : null}
      <Link href={`/bespoke?${query.toString()}`} className="btn-solid mt-6 w-full">
        Request This Piece
      </Link>
    </div>
  );
}
