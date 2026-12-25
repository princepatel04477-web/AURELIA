'use client';

import Image from 'next/image';
import { useState } from 'react';
import { PieceStage } from '@/components/collections/PieceStage';

/** The main photograph, with the others underneath when there are any. */
export function PieceGallery({ slug, name, images, alt }: { slug: string; name: string; images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const image = images[index] ?? images[0] ?? '';

  return (
    <>
      <PieceStage key={image} slug={slug} name={name} image={image} alt={alt} />
      {images.length > 1 ? (
        <ul className="no-scrollbar mt-3 flex gap-3 overflow-x-auto">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Photo ${i + 1} of ${images.length}`}
                aria-pressed={i === index}
                className={`relative block h-20 w-16 overflow-hidden rounded-lg bg-surface ${i === index ? 'ring-2 ring-gold' : ''}`}
              >
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
