import type { Metadata } from 'next';
import Link from 'next/link';
import Film from '@/components/film/Film';
import { PieceGrid } from '@/components/collections/PieceGrid';
import { CINEMATIC } from '@/lib/assets';
import { formatINR } from '@/lib/collections';
import { getProducts } from '@/lib/products';

export const metadata: Metadata = {
  title: 'The Collection',
  description:
    'Pieces from the Conception bench in Surat: solitaires, bands, drops, hoops, pendants, line bracelets and polki. One bench, one hand, one price each.',
  alternates: { canonical: '/collections' },
  openGraph: {
    title: 'The Collection — Conception',
    description: 'One bench. Fine jewellery made in Surat, Gujarat.',
    url: '/collections',
    type: 'website',
    images: [{ url: CINEMATIC.ogImage, width: 1200, height: 630, alt: 'Conception — the collection' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Collection — Conception',
    description: 'One bench in Surat.',
    images: [CINEMATIC.ogImage],
  },
};


export default async function CollectionsPage() {
  const products = await getProducts();
  const priced = products.map((piece) => piece.priceINR).filter(Boolean);
  const lowest = priced.length ? Math.min(...priced) : 0;

  return (
    <>
    {/* `after-film` tells the header and letterbox that this page is light. */}
    <div id="after-film" className="theme-light relative z-10">
      <div className="frame pb-20 pt-28">
        {/* Breadcrumbs. */}
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="label flex flex-wrap items-center gap-3 text-muted">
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
              The Collection
            </li>
          </ol>
        </nav>

        <header className="text-center">
          <h1 className="shop-title">
            Everything on <em className="text-gold">the one bench.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">
            {products.length} pieces{lowest ? `, from ${formatINR(lowest)}` : ''}. Each is made once, numbered, and
            entered in the atelier ledger before it leaves Surat.
          </p>
        </header>

        <div className="mt-14">
          <PieceGrid pieces={products} />
        </div>

      </div>
    </div>

    <Film embedded />

    <div className="theme-light relative z-10">
      <div className="frame py-16">
        <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="label text-muted">By appointment · Surat, Gujarat</p>
          <Link
            href="/bespoke"
            className="label inline-flex min-h-11 items-center gap-4 text-ivory/80 transition-colors duration-[900ms] ease-out-expo hover:text-gold-bright"
          >
            Commission a piece
            <span aria-hidden className="text-gold">
              →
            </span>
          </Link>
        </div>
      </div>
    </div>
    </>
  );
}
