import Image from 'next/image';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PieceGallery } from '@/components/collections/PieceGallery';
import { PieceOptions } from '@/components/collections/PieceOptions';
import { CINEMATIC } from '@/lib/assets';
import {
  isDrawing,
  priceLabel,
  type CollectionPiece,
} from '@/lib/collections';
import { AVAILABILITY } from '@/lib/supabase';
import { getProducts } from '@/lib/products';

type PiecePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PiecePageProps): Promise<Metadata> {
  const { slug } = await params;
  const piece = (await getProducts()).find((entry) => entry.slug === slug);

  if (!piece) return { title: 'Piece not found' };

  const title = `${piece.name} — ${priceLabel(piece)}`;

  return {
    title,
    description: piece.description,
    alternates: { canonical: `/collections/${piece.slug}` },
    openGraph: {
      title: `${piece.name} — Conception`,
      description: `${piece.stone} in ${piece.metal}. ${priceLabel(piece)}.`,
      url: `/collections/${piece.slug}`,
      type: 'website',
      images: [
        { url: CINEMATIC.ogImage, width: 1200, height: 630, alt: `${piece.name} — Conception` },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${piece.name} — Conception`,
      description: `${piece.stone} in ${piece.metal}.`,
      images: [CINEMATIC.ogImage],
    },
  };
}

/** Related pieces: the same line first, then the rest of the bench. */
function relatedTo(piece: CollectionPiece, pieces: CollectionPiece[]): CollectionPiece[] {
  const sameLine = pieces.filter(
    (entry) => entry.category === piece.category && entry.slug !== piece.slug
  );
  const others = pieces.filter(
    (entry) => entry.category !== piece.category && entry.slug !== piece.slug
  );
  return [...sameLine, ...others].slice(0, 3);
}

/** One piece, one price, one action. */
export default async function PiecePage({ params }: PiecePageProps) {
  const { slug } = await params;
  const products = await getProducts();
  const piece = products.find((entry) => entry.slug === slug);

  if (!piece) notFound();

  const related = relatedTo(piece, products);

  return (
    // `after-film` tells the header and letterbox that this page is light.
    <article id="after-film" className="theme-light relative min-h-dvh">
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
            <li>
              <Link
                href="/collections"
                className="inline-flex min-h-11 items-center transition-colors duration-[900ms] ease-out-expo hover:text-gold-bright"
              >
                The Collection
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ivory/80">
              {piece.name}
            </li>
          </ol>
        </nav>

        <div className="mt-4 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* The piece: a model when one is delivered, the still when not. */}
          <div className="lg:col-span-7">
            <PieceGallery
              slug={piece.slug}
              name={piece.name}
              images={piece.images ?? [piece.image]}
              alt={`${isDrawing(piece) ? 'Drawing of ' : ''}${piece.name} — ${piece.stone} in ${piece.metal}.`}
            />
            {isDrawing(piece) ? (
              <p className="mt-3 text-center text-[0.8rem] text-muted">A drawing. Each one is made to order.</p>
            ) : null}
          </div>

          <div className="flex flex-col justify-center lg:col-span-5">
            <h1 className="shop-title">
              {piece.name}
            </h1>

            <p className="mt-6 max-w-sm text-body leading-relaxed text-ivory/70">
              {piece.description}
            </p>

            <PieceOptions piece={piece} />

            <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6">
              {[
                ['Stone', piece.stone],
                ['Clarity and colour', [piece.clarity, piece.colour].filter(Boolean).join(', ')],
                ['Availability', piece.availability ? AVAILABILITY[piece.availability] : ''],
                ['Reference', piece.sku || `CN-${piece.slug.slice(0, 3).toUpperCase()}`],
              ].map(([term, detail]) =>
                detail ? (
                  <div key={term}>
                    <dt className="label text-muted">{term}</dt>
                    <dd className="mt-2 text-body text-ivory/80">{detail}</dd>
                  </div>
                ) : null
              )}
            </dl>

            <div className="mt-8 flex flex-col gap-4">
              <Link
                href="/collections"
                className="label inline-flex min-h-11 items-center gap-3 text-muted transition-colors duration-[900ms] ease-out-expo hover:text-gold-bright"
              >
                <span aria-hidden>←</span>
                All pieces
              </Link>
            </div>
          </div>
        </div>

        {/* Related. */}
        <section aria-labelledby="related-title" className="mt-24 border-t border-line pt-10">
          <div className="flex items-baseline justify-between gap-6">
            <h2 id="related-title" className="label text-gold">
              Also on the bench
            </h2>
            <Link
              href="/collections"
              className="label inline-flex min-h-11 items-center text-muted transition-colors duration-[900ms] ease-out-expo hover:text-gold-bright"
            >
              View all
            </Link>
          </div>

          <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {related.map((entry) => (
              <li key={entry.slug}>
                <Link href={`/collections/${entry.slug}`} className="group block">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-surface">
                    <Image
                      src={entry.image}
                      alt={`${isDrawing(entry) ? 'Drawing of ' : ''}${entry.name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <span className="text-meta text-ivory/85 transition-colors duration-[900ms] ease-out-expo group-hover:text-gold-bright">
                      {entry.name}
                    </span>
                    <span className="label shrink-0 text-muted tabular-nums">
                      {priceLabel(entry)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
