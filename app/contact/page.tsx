import type { Metadata } from 'next';
import Faq from '@/components/home/Faq';
import BespokeCTA from '@/components/sections/BespokeCTA';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Book a viewing at the Conception atelier in Surat.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <div id="after-film" className="theme-light relative z-10 overflow-hidden pt-16">
      <BespokeCTA />
      <Faq />
    </div>
  );
}
