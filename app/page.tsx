import type { Metadata } from 'next';
import Film from '@/components/film/Film';
import Configurator from '@/components/film/Configurator';
import Categories from '@/components/home/Categories';
import Shop from '@/components/home/Shop';
import Shapes from '@/components/home/Shapes';
import Personal from '@/components/home/Personal';
import Story from '@/components/home/Story';
import Faq from '@/components/home/Faq';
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

export default function Home() {
  return (
    <>
      <Film />
      {/* The hero is over: the house turns from night to ivory. */}
      <div id="after-film" className="theme-light relative z-10 overflow-hidden rounded-t-[2rem] shadow-[0_-30px_60px_rgba(0,0,0,0.45)]">
        <Categories />
        <Shop />
        <Shapes />
        <Configurator />
        <Personal />
        <Story />
        <Faq />
        <BespokeCTA />
      </div>
    </>
  );
}
