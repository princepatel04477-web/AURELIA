const COLUMNS = [
  {
    title: 'Shop',
    links: [
      ['The Conception Halo', '/#shop'],
      ['The Collection', '/collections'],
      ['Make it yours', '/#configure'],
      ['Create your own', '/#personal'],
    ],
  },
  {
    title: 'The House',
    links: [
      ['The making', '/#film'],
      ['Our story', '/#atelier'],
      ['Book a viewing', '/#bespoke'],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="theme-plum relative z-10 border-t border-line">
      <div className="frame pb-10 pt-20">
        <div className="flex flex-col items-center text-center">
          <span role="img" aria-label="Conception — Concept of Diamond Jewelry" className="brand-lockup w-[min(18rem,70vw)] text-gold-bright" />
        </div>
        <div className="mt-16 grid grid-cols-2 gap-10 border-t border-line pt-10 sm:grid-cols-3">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-[0.625rem] uppercase tracking-[0.28em] text-gold">{column.title}</p>
              <ul className="mt-4">
                {column.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} className="inline-flex min-h-11 items-center text-[0.875rem] text-muted hover:text-gold-bright">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="text-[0.625rem] uppercase tracking-[0.28em] text-gold">Visit</p>
            <address className="mt-4 text-[0.875rem] not-italic leading-8 text-muted">
              Surat, Gujarat, India
              <br />
              By appointment
            </address>
          </div>
        </div>
        <p className="mt-12 border-t border-line pt-6 text-center text-[0.75rem] text-muted">© 2026 Conception. All rights reserved.</p>
      </div>
    </footer>
  );
}
