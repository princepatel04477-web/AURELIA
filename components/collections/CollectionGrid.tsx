'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { animate } from 'animejs';
import {
  CATEGORIES,
  COLLECTION_PIECES,
  priceLabel,
  isDrawing,
  type CategoryFilter,
  type CollectionPiece,
} from '@/lib/collections';

export interface CollectionGridProps {
  initialCategory?: CategoryFilter;
  showFilters?: boolean;
  pieces?: CollectionPiece[];
}

export function CollectionGrid({
  initialCategory = 'All',
  showFilters = true,
  pieces = COLLECTION_PIECES,
}: CollectionGridProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>(initialCategory);
  const gridRef = useRef<HTMLDivElement>(null);

  const filteredPieces =
    activeCategory === 'All'
      ? pieces
      : pieces.filter((piece) => piece.category === activeCategory);

  const handleCategoryChange = (cat: CategoryFilter) => {
    if (cat === activeCategory) return;
    setActiveCategory(cat);

    if (gridRef.current) {
      animate(gridRef.current, {
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 450,
        ease: 'outQuad',
      });
    }
  };

  return (
    <div className="w-full">
      {/* Category Filter Pills */}
      {showFilters && (
        <div
          role="tablist"
          aria-label="Filter pieces by category"
          className="mb-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-b border-line pb-4"
        >
          {CATEGORIES.map((cat) => {
            const active = cat === activeCategory;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className="group relative inline-flex min-h-11 items-center pb-1 text-left cursor-pointer"
              >
                <span
                  className={`label transition-colors duration-300 ${
                    active ? 'text-gold-bright' : 'text-muted group-hover:text-ivory'
                  }`}
                >
                  {cat}
                </span>
                <span
                  aria-hidden
                  className={`absolute inset-x-0 bottom-0 h-px bg-gold transition-transform duration-300 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Grid: 2 columns mobile, 4 columns desktop */}
      <div
        ref={gridRef}
        className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4"
      >
        {filteredPieces.map((piece, index) => {
          // In 'All' view, the first product spans 2 columns × 2 rows on desktop
          const isFeaturedSpan =
            activeCategory === 'All' &&
            index === 0;

          return (
            <Link
              key={piece.id}
              href={`/collections/${piece.slug}`}
              className={`group flex flex-col ${isFeaturedSpan ? 'col-span-2 lg:row-span-2' : ''}`}
            >
              <span
                className={`relative block overflow-hidden rounded-2xl bg-surface ${
                  isFeaturedSpan ? 'aspect-square lg:aspect-auto lg:flex-1' : 'aspect-[4/5]'
                }`}
              >
                <Image
                  src={piece.image}
                  alt={isDrawing(piece) ? `Drawing of ${piece.name}` : piece.name}
                  fill
                  sizes={isFeaturedSpan ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'}
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                  loading={index < 4 ? 'eager' : 'lazy'}
                />
              </span>
              <span className="mt-4 block font-display text-[1.25rem] leading-tight">{piece.name}</span>
              <span className="mt-1 block text-[0.8rem] text-muted">
                {piece.metal}
                {isDrawing(piece) ? ' · Made to order' : ''}
              </span>
              <span className="mt-2 block text-[0.9rem] font-medium tabular-nums">{priceLabel(piece)}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default CollectionGrid;
