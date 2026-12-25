import type { Metadata } from 'next';
import Film from '@/components/film/Film';
import ShopHero from '@/components/hero/ShopHero';
import Categories from '@/components/home/Categories';
import Shop from '@/components/home/Shop';
import Shapes from '@/components/home/Shapes';
import Personal from '@/components/home/Personal';
import Story from '@/components/home/Story';
import { getProducts } from '@/lib/products';
import BespokeCTA from '@/components/sections/BespokeCTA';

export const metadata: Metadata = {
  title: { absolute: 'Conception — Fine Jewellery, Surat' },
  description:
    'Conception is a fine jewellery house in Surat, Gujarat. Diamonds cut by hand, set in gold, made to be inherited.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Conception — Fine Jewellery, Surat',
    description: 'Diamonds cut by hand, set in gold, made to be inherited.',
    url: '/',
    type: 'website',
    images: [{ url: '/cinematic/og-aurelia.jpg', width: 1200, height: 630, alt: 'Conception' }],
  },
};

export default async function Home() {
  const products = await getProducts();

  return (
    <>
      <ShopHero pieces={products} />
      {/* `after-film` turns the header light from here down. */}
      <div id="after-film" className="theme-light relative z-10 overflow-hidden">
        <Categories />
        <Shop />
        <Shapes />
      </div>
      {/* The making of the ring, a few screens into the shop. */}
      <Film embedded />
      <div className="theme-light relative z-10 overflow-hidden">
        <Personal />
        <Story />
        <BespokeCTA />
      </div>
    </>
  );
}
