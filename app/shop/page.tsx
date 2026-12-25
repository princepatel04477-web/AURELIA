import type { Metadata } from 'next';
import Configurator from '@/components/film/Configurator';
import Shapes from '@/components/home/Shapes';
import Shop from '@/components/home/Shop';
import { PieceGrid } from '@/components/collections/PieceGrid';
import { getProducts } from '@/lib/products';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Rings, earrings, pendants, bracelets and necklaces from the Conception bench in Surat.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <div id="after-film" className="theme-light relative z-10 overflow-hidden">
      <div className="frame pb-20 pt-28">
        <h1 className="shop-title text-center">Shop the pieces</h1>
        <div className="mt-12">
          <PieceGrid pieces={products} />
        </div>
      </div>
      <Shop />
      <Configurator />
      <Shapes />
    </div>
  );
}
