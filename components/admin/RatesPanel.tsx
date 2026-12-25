'use client';

import { useState, type FormEvent } from 'react';
import { field } from '@/components/admin/ui';
import type { Rates } from '@/lib/pricing';

const FIELDS: [keyof Rates, string, string][] = [
  ['natural', 'Natural diamond', 'rupees per carat'],
  ['lab', 'Lab-grown diamond', 'rupees per carat'],
  ['gold22', '22k gold', 'rupees per 10 g'],
  ['gold18', '18k gold', 'rupees per 10 g'],
  ['gold14', '14k gold', 'rupees per 10 g'],
  ['platinum', '950 platinum', 'rupees per 10 g'],
  ['silver', '925 silver', 'rupees per kg'],
  ['gst', 'GST', 'percent'],
];

/** Today's rates. Every price left empty on a product is worked out from these. */
export default function RatesPanel({ rates, busy, onSave }: { rates: Rates; busy: boolean; onSave: (rates: Rates) => void }) {
  const [draft, setDraft] = useState<Record<string, string>>(() =>
    Object.fromEntries(FIELDS.map(([key]) => [key, rates[key] ? String(rates[key]) : '']))
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSave(Object.fromEntries(FIELDS.map(([key]) => [key, Number(draft[key]) || 0])) as Rates);
  };

  return (
    <form onSubmit={submit} className="max-w-2xl">
      <p className="text-[0.95rem] text-muted">
        Change a rate and every calculated price in the shop follows. Prices you typed yourself stay as they are.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {FIELDS.map(([key, label, unit]) => (
          <label key={key} className="block text-[0.9rem]">
            {label} <span className="text-muted">({unit})</span>
            <input
              type="number"
              min={0}
              step="any"
              value={draft[key]}
              onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
              className={field}
            />
          </label>
        ))}
      </div>
      <button type="submit" disabled={busy} className="btn-solid mt-6 disabled:opacity-60">
        {busy ? 'Saving' : 'Save rates'}
      </button>
    </form>
  );
}
