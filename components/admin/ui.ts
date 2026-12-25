export const field = 'mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[0.95rem] text-ivory';
export const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-4 text-[0.85rem] ${on ? 'border-gold bg-bg text-ivory' : 'border-line text-muted'}`;
export const message = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong.');
