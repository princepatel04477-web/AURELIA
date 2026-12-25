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
 * The two halves of the screen that carry the logo: the mark rides the upper
 * one, the name the lower, so they part when the screen opens.
 */
export function SplitHalves({ top = '', bottom = '' }: { top?: string; bottom?: string }) {
  return (
    <>
      <div className={`absolute inset-x-0 top-0 flex h-1/2 items-end justify-center bg-bg pb-5 ${top}`}>
        <BrandMark className="w-28 sm:w-36" />
        <span className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
      </div>
      <div className={`absolute inset-x-0 bottom-0 flex h-1/2 items-start justify-center bg-bg pt-5 ${bottom}`}>
        <span className="brand-wordmark w-56 text-ivory sm:w-72" />
      </div>
    </>
  );
}
