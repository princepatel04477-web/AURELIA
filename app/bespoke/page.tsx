import type { Metadata } from 'next';
import Link from 'next/link';
import { BespokeProcess } from '@/components/bespoke/BespokeProcess';
import Film from '@/components/film/Film';
import BespokeCTA from '@/components/sections/BespokeCTA';
import { CINEMATIC } from '@/lib/assets';
import { formatINR, priceLabel } from '@/lib/collections';
import { DIAMOND_LABEL } from '@/lib/pricing';
import { getProducts } from '@/lib/products';

export const metadata: Metadata = {
  title: 'The Commission',
  description:
    'Commission a piece from Conception in Surat: one conversation, one drawing, eight weeks at the bench, one maker’s stamp. By appointment.',
  alternates: { canonical: '/bespoke' },
  openGraph: {
    title: 'The Commission — Conception',
    description: 'From a conversation to a stamp. Eight weeks at the bench in Surat.',
    url: '/bespoke',
    type: 'website',
    images: [{ url: CINEMATIC.ogImage, width: 1200, height: 630, alt: 'Conception — the commission' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Commission — Conception',
    description: 'From a conversation to a stamp.',
    images: [CINEMATIC.ogImage],
  },
};

type BespokePageProps = {
  searchParams: Promise<{ piece?: string; metal?: string; type?: string; carat?: string; size?: string }>;
};

export default async function BespokePage({ searchParams }: BespokePageProps) {
  const { piece: slug, metal, type, carat, size } = await searchParams;
  const piece = slug ? (await getProducts()).find((entry) => entry.slug === slug) : undefined;

  // The price is looked up from the catalogue, never taken from the address bar.
  const offer = piece?.offers?.find((o) => o.metal === metal && o.type === type && String(o.carat) === carat);
  const chosen = offer
    ? [
        offer.carat ? `${offer.carat} ct ${DIAMOND_LABEL[offer.type].toLowerCase()}` : '',
        offer.metal,
        size && piece?.sizes?.includes(size) ? `ring size ${size}` : '',
        formatINR(offer.price),
      ].filter(Boolean).join(', ')
    : piece && `${piece.stone} in ${piece.metal}, ${priceLabel(piece)}`;
  const prefill = piece ? { interest: 'Bespoke', message: `Regarding ${piece.name}: ${chosen}.` } : undefined;

  return (
    <>
    {/* `after-film` tells the header and letterbox that this page is light. */}
    <div id="after-film" className="theme-light relative z-10">
      <div className="frame pb-14 pt-28 text-center">
        <nav aria-label="Breadcrumb">
          <ol className="label flex flex-wrap items-center justify-center gap-3 text-muted">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center transition-colors duration-[900ms] ease-out-expo hover:text-gold-bright"
              >
                Conception
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ivory/80">
              The Commission
            </li>
          </ol>
        </nav>

        <h1 className="shop-title mt-6">
          A piece that <em className="text-gold">did not exist.</em>
        </h1>

        {piece ? (
          <p className="mx-auto mt-6 max-w-xl text-body leading-relaxed text-ivory/70">
            The form below has been opened on{' '}
            <Link
              href={`/collections/${piece.slug}`}
              className="text-gold-bright underline decoration-gold/30 underline-offset-4"
            >
              {piece.name}
            </Link>
            . Change anything you like — the enquiry is only the beginning of the conversation.
          </p>
        ) : (
          <p className="mx-auto mt-6 max-w-xl text-body leading-relaxed text-ivory/70">
            Four movements, eight weeks, one bench in Surat. Most commissions begin with a stone you
            already own, or one we have been keeping for you.
          </p>
        )}
      </div>

      <BespokeProcess />
    </div>

    <Film embedded />

    <div className="theme-light relative z-10">
      <BespokeCTA prefill={prefill} />
    </div>
    </>
  );
}
