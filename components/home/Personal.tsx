import Image from 'next/image';

const STEPS = [
  { n: 'Step 1', title: 'Share your idea', body: 'A photo, a sketch, or simply what you love. We listen first.' },
  { n: 'Step 2', title: 'Design together', body: 'Stone, metal and proportion, decided with you at the Surat bench.' },
  { n: 'Step 3', title: 'Make it yours', body: 'Six to eight weeks from wax to polish, then it is in your hand.' },
];

export default function Personal() {
  return (
    <section id="personal" aria-labelledby="personal-title" className="theme-plum py-[clamp(4rem,9vw,7rem)]">
      <div className="frame">
        <div className="rise text-center">
          <p className="text-[0.625rem] uppercase tracking-[0.28em] text-gold">Made personal</p>
          <h2 id="personal-title" className="shop-title mt-4">
            You imagine it.
            <br />
            We bring it to life.
          </h2>
        </div>

        <div data-wipe className="relative mt-12 aspect-[4/3] overflow-hidden rounded-3xl md:aspect-[21/9]">
          <Image src="/cinematic/atelier-hands.jpg" alt="A jeweller setting a stone at the bench" fill sizes="100vw" className="object-cover" />
        </div>

        <ol className="mt-12 grid gap-10 text-center md:grid-cols-3 md:gap-0 md:divide-x md:divide-line">
          {STEPS.map((step) => (
            <li key={step.n} className="rise px-6">
              <p className="text-[0.625rem] uppercase tracking-[0.28em] text-gold">{step.n}</p>
              <h3 className="mt-3 text-[1.9rem]">{step.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-[0.875rem] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-12 text-center">
          <a href="/contact" className="btn-solid">Book a design consultation</a>
        </p>
      </div>
    </section>
  );
}
