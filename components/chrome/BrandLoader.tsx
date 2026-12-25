/** The animated logo, for anywhere the site is still fetching or building something. */
export function BrandLoader({ name = true, className = '' }: { name?: boolean; className?: string }) {
  return (
    <span role="status" aria-label="Loading" className={`pointer-events-none flex flex-col items-center justify-center ${className}`}>
      <BrandMark className="w-20 sm:w-24" />
      {name ? <span className="brand-wordmark mt-5 w-40 text-ivory sm:w-48" /> : null}
      <span className="mt-4 block h-px w-24 overflow-hidden bg-line">
        <span className="bl-line block h-full w-1/2 bg-gold-bright" />
      </span>
    </span>
  );
}

/** The mark, breathing, with a glint that keeps crossing it. */
export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span className={`bl-mark relative block ${className}`}>
      <span className="brand-mark block w-full text-gold-bright" />
      {/* The glint is clipped to the shape of the mark. */}
      <span className="pl-mask absolute inset-0 overflow-hidden">
        <span className="bl-shine absolute inset-0 bg-[linear-gradient(105deg,transparent_35%,#fff_50%,transparent_65%)]" />
      </span>
    </span>
  );
}

/**
 * The screen in two halves, parting from the middle. Each has a gold border on
 * its opening edge, so the page reads as being revealed between them. The logo
 * sits on its own layer: it stays where it is and fades, while the halves move.
 */
export function SplitScreen({ top = '', bottom = '', logo = '' }: { top?: string; bottom?: string; logo?: string }) {
  return (
    <>
      <div className={`absolute inset-x-0 top-0 h-1/2 border-b-2 border-gold bg-bg shadow-[0_6px_16px_rgba(0,0,0,0.18)] ${top}`}>
        <span className="absolute inset-x-0 bottom-2 h-px bg-gold/45" />
      </div>
      <div className={`absolute inset-x-0 bottom-0 h-1/2 border-t-2 border-gold bg-bg shadow-[0_-6px_16px_rgba(0,0,0,0.18)] ${bottom}`}>
        <span className="absolute inset-x-0 top-2 h-px bg-gold/45" />
      </div>
      <div className={`absolute inset-0 ${logo}`}>
        <div className="absolute inset-x-0 bottom-1/2 flex justify-center pb-8">
          <BrandMark className="w-28 sm:w-36" />
        </div>
        <div className="absolute inset-x-0 top-1/2 flex justify-center pt-8">
          <span className="brand-wordmark w-56 text-ivory sm:w-72" />
        </div>
      </div>
    </>
  );
}
