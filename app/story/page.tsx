import type { Metadata } from 'next';
import Faq from '@/components/home/Faq';
import Personal from '@/components/home/Personal';
import Story from '@/components/home/Story';

export const metadata: Metadata = {
  title: 'Our story',
  description: 'Conception: diamonds cut and set at one bench in Surat.',
  alternates: { canonical: '/story' },
};

export default function StoryPage() {
  return (
    <div id="after-film" className="theme-light relative z-10 overflow-hidden pt-16">
      <Story />
      <Personal />
      <div className="pt-[clamp(4rem,9vw,7rem)]">
        <Faq />
      </div>
    </div>
  );
}
