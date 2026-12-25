import Image from 'next/image';

export default function Story() {
  return (
    <section id="atelier" aria-labelledby="story-title" className="frame py-[clamp(4rem,9vw,7rem)]">
      <div className="rise grid overflow-hidden rounded-3xl bg-surface md:grid-cols-2">
        <div data-wipe className="relative min-h-[18rem] overflow-hidden md:min-h-[30rem]">
          <Image src="/cinematic/chapter-fire.jpg" alt="Molten gold poured in the foundry" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center p-[clamp(2rem,5vw,4.5rem)]">
          <span aria-hidden className="brand-mark w-16 text-gold-bright" />
          <h2 id="story-title" className="shop-title mt-6">
            Beyond the diamond, there is <em className="text-gold">a story.</em>
          </h2>
          <p className="mt-5 max-w-md text-[0.95rem] leading-[1.8] text-muted">
            Conception is a concept of diamond jewelry: every piece begins as an idea and is set, polished and signed at one bench in Surat. It leaves with the maker&rsquo;s stamp, the year, and the weight of its gold.
          </p>
          <p className="mt-8">
            <a href="/contact" className="btn-line">Visit the atelier</a>
          </p>
        </div>
      </div>
    </section>
  );
}
