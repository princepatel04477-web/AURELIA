'use client';

import { CollectionGrid } from './CollectionGrid';
import type { CollectionPiece } from '@/lib/collections';

export function PieceGrid({ pieces }: { pieces?: CollectionPiece[] } = {}) {
  return <CollectionGrid showFilters={true} pieces={pieces} />;
}

export default PieceGrid;
