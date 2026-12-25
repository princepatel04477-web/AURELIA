'use client';

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { chip, field, message } from '@/components/admin/ui';
import { uploadImage, type ProductDraft } from '@/lib/adminApi';
import { CATEGORIES, formatINR } from '@/lib/collections';
import { DIAMOND_LABEL, METALS, priceOf, type CaratOption, type Rates } from '@/lib/pricing';
import { AVAILABILITY, imagesOf, metalsOf, offersOf, optionsOf, typesOf, type Availability, type ProductRow } from '@/lib/supabase';

const MAX_PHOTOS = 8;
const QUICK_CARATS = [0.3, 0.5, 0.7, 1, 1.5, 2, 3];
const RING_SIZES = Array.from({ length: 25 }, (_, i) => String(3 + i / 2));

type OptionText = { carat: string; natural: string; lab: string };
type Photo = { url: string; file?: File };

const slugify = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `piece-${Date.now()}`;

const amount = (text: string) => (Number(text) > 0 ? Math.round(Number(text)) : null);
const text = (value: number | null | undefined) => (value ? String(value) : '');

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-2xl bg-surface p-5">
      <legend className="float-left w-full font-display text-[1.5rem] leading-tight">{title}</legend>
      {hint ? <p className="clear-both pt-1 text-[0.85rem] text-muted">{hint}</p> : null}
      <div className="clear-both pt-4">{children}</div>
    </fieldset>
  );
}

export default function ProductEditor({
  product,
  rates,
  onSave,
  onCancel,
}: {
  product: ProductRow | null;
  rates: Rates;
  onSave: (draft: ProductDraft) => Promise<boolean>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(() => ({
    name: product?.name ?? '',
    category: product?.category ?? 'Rings',
    sku: product?.sku ?? '',
    description: product?.description ?? '',
    availability: (product?.availability ?? 'made-to-order') as Availability,
    weight: text(Number(product?.metal_weight_g)),
    making: text(product?.making_inr),
    other: text(product?.other_inr),
    stone: product?.stone ?? 'Brilliant-cut diamond',
    diamonds: product?.diamonds ?? ('both' as ProductRow['diamonds']),
    clarity: product?.clarity ?? '',
    colour: product?.colour ?? '',
    position: String(product?.sort_order ?? 1000),
    published: product?.published ?? true,
  }));
  const [metals, setMetals] = useState<string[]>(product ? metalsOf(product) : ['18k yellow gold']);
  const [sizes, setSizes] = useState<string[]>(product?.sizes ?? []);
  const [photos, setPhotos] = useState<Photo[]>(product ? imagesOf(product).map((url) => ({ url })) : []);
  const [options, setOptions] = useState<OptionText[]>(
    product
      ? optionsOf(product).map((o) => ({ carat: String(o.carat), natural: text(o.natural), lab: text(o.lab) }))
      : [{ carat: '', natural: '', lab: '' }]
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Release the previews of photos that were never uploaded.
  useEffect(() => () => photos.forEach((p) => p.file && URL.revokeObjectURL(p.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (change: Partial<typeof form>) => setForm((f) => ({ ...f, ...change }));
  const setOption = (i: number, change: Partial<OptionText>) =>
    setOptions((list) => list.map((o, n) => (n === i ? { ...o, ...change } : o)));
  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const types = typesOf(form);
  const piece = { weight: Number(form.weight) || 0, making: amount(form.making) ?? 0, other: amount(form.other) ?? 0 };
  const toOption = (o: OptionText): CaratOption => ({
    carat: Number(o.carat) || 0,
    natural: types.includes('natural') ? amount(o.natural) : null,
    lab: types.includes('lab') ? amount(o.lab) : null,
  });

  const rings = form.category === 'Rings';
  const draft = useMemo(() => {
    const list = options.map(toOption).sort((a, b) => a.carat - b.carat);
    const typed = list.flatMap((o) => [o.natural, o.lab]).filter((v): v is number => Boolean(v));
    return {
      // The web address stays put once a product exists, so shared links keep working.
      slug: product?.slug ?? slugify(form.name),
      name: form.name.trim(),
      category: form.category,
      sku: form.sku.trim(),
      description: form.description.trim(),
      availability: form.availability,
      metal: metals[0] ?? '',
      metals,
      metal_weight_g: piece.weight,
      making_inr: piece.making,
      other_inr: piece.other,
      stone: form.stone.trim(),
      diamonds: form.diamonds,
      clarity: form.clarity.trim(),
      colour: form.colour.trim(),
      options: list,
      carat_weight: list[0]?.carat ?? 0,
      price_inr: typed.length ? Math.min(...typed) : 0,
      sizes: rings ? RING_SIZES.filter((s) => sizes.includes(s)) : [],
      image_url: '',
      images: [] as string[],
      sort_order: Math.round(Number(form.position) || 1000),
      published: form.published,
    } satisfies ProductDraft;
  }, [form, metals, sizes, options]); // eslint-disable-line react-hooks/exhaustive-deps

  const offers = offersOf({ ...draft, id: '' }, rates);
  const from = offers.length ? Math.min(...offers.map((o) => o.price)) : 0;

  /** What stops this product being saved, in words the owner can act on. */
  const problem = () => {
    if (!draft.name) return 'Give the product a name.';
    if (!photos.length) return 'Add at least one photo.';
    if (!metals.length) return 'Pick at least one metal.';
    if (!draft.options.length) return 'Add at least one carat weight. Use 0 for a piece with no stones.';
    if (new Set(draft.options.map((o) => o.carat)).size !== draft.options.length) return 'Two rows have the same carat weight.';
    if (offers.length !== metals.length * types.length * draft.options.length) {
      return 'Some combinations have no price. Type the missing price, or enter the metal weight here and today’s rates under Rates.';
    }
    return '';
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const blocked = problem();
    setError(blocked);
    if (blocked) return;
    setBusy(true);
    try {
      const images: string[] = [];
      for (const photo of photos) images.push(photo.file ? await uploadImage(photo.file) : photo.url);
      await onSave({ ...draft, images, image_url: images[0]! });
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  const input = (label: string, key: 'name' | 'sku' | 'weight' | 'making' | 'other' | 'stone' | 'clarity' | 'colour' | 'position', extra: Record<string, string | number> = {}) => (
    <label className="block text-[0.85rem]">
      {label}
      <input value={form[key]} onChange={(e) => set({ [key]: e.target.value })} className={field} {...extra} />
    </label>
  );

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-6">
        <Section title="The piece">
          <div className="grid gap-4 sm:grid-cols-2">
            {input('Name', 'name')}
            <label className="block text-[0.85rem]">
              Category
              <select value={form.category} onChange={(e) => set({ category: e.target.value })} className={field}>
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {input('Your stock code (optional)', 'sku')}
            <label className="block text-[0.85rem]">
              Availability
              <select value={form.availability} onChange={(e) => set({ availability: e.target.value as Availability })} className={field}>
                {Object.entries(AVAILABILITY).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <label className="block text-[0.85rem] sm:col-span-2">
              Description
              <textarea rows={3} value={form.description} onChange={(e) => set({ description: e.target.value })} className={field} />
            </label>
          </div>
        </Section>

        <Section title="Photos" hint={`Up to ${MAX_PHOTOS}. JPG, PNG or WebP, 5 MB each. The first one is the cover.`}>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {photos.map((photo, i) => (
              <li key={photo.url}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt={`Photo ${i + 1}`} className="aspect-square w-full rounded-lg bg-bg object-cover" />
                <div className="flex justify-between text-[0.75rem]">
                  {i === 0 ? (
                    <span className="py-3 text-muted">Cover</span>
                  ) : (
                    <button type="button" className="min-h-11 underline" onClick={() => setPhotos([photo, ...photos.filter((p) => p !== photo)])}>
                      Make cover
                    </button>
                  )}
                  <button type="button" className="min-h-11 text-destructive underline" onClick={() => setPhotos(photos.filter((p) => p !== photo))}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {photos.length < MAX_PHOTOS ? (
            <label className="mt-3 block text-[0.85rem]">
              Add photos
              <input
                name="photos"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className={field}
                onChange={(e) => {
                  const added = Array.from(e.target.files ?? []).map((file) => ({ file, url: URL.createObjectURL(file) }));
                  setPhotos((list) => [...list, ...added].slice(0, MAX_PHOTOS));
                  e.target.value = '';
                }}
              />
            </label>
          ) : null}
        </Section>

        <Section title="Metal" hint="Pick every metal you can make it in. The weight is needed only for calculated prices.">
          <div className="flex flex-wrap gap-2">
            {METALS.map((metal) => (
              <button key={metal} type="button" aria-pressed={metals.includes(metal)} className={chip(metals.includes(metal))} onClick={() => setMetals((list) => toggle(list, metal))}>
                {metal}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {input('Net metal weight (g)', 'weight', { type: 'number', min: 0, step: 'any' })}
            {input('Making charge (₹)', 'making', { type: 'number', min: 0 })}
            {input('Other charges (₹)', 'other', { type: 'number', min: 0 })}
          </div>
        </Section>

        <Section title="Stones">
          <div className="flex flex-wrap gap-2">
            {([['natural', 'Natural'], ['lab', 'Lab-grown'], ['both', 'Both']] as const).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={form.diamonds === value} className={chip(form.diamonds === value)} onClick={() => set({ diamonds: value })}>
                {label}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {input('Stone', 'stone', { placeholder: 'Brilliant-cut diamond' })}
            {input('Clarity', 'clarity', { placeholder: 'VS1' })}
            {input('Colour', 'colour', { placeholder: 'E-F' })}
          </div>
        </Section>

        <Section
          title="Carat weights and prices"
          hint="One row per carat weight. Type a price to fix it, or leave it empty to calculate it from today’s diamond and metal rates. For emeralds, polki and other stones, type the price."
        >
          <div className="space-y-3">
            {options.map((option, i) => (
              <div key={i} className="flex flex-wrap items-end gap-3 border-t border-line pt-3">
                <label className="block w-24 text-[0.85rem]">
                  Carat
                  <input name="carat" type="number" min={0} step="any" value={option.carat} onChange={(e) => setOption(i, { carat: e.target.value })} className={field} />
                </label>
                {types.map((type) => {
                  const auto = priceOf({ ...toOption(option), [type]: null }, type, metals[0] ?? '', piece, rates);
                  return (
                    <label key={type} className="block min-w-[10rem] flex-1 text-[0.85rem]">
                      {DIAMOND_LABEL[type]} price (₹)
                      <input
                        name={type}
                        type="number"
                        min={0}
                        value={option[type]}
                        placeholder={auto ? `Calculated: ${formatINR(auto.total)}` : 'Type a price'}
                        onChange={(e) => setOption(i, { [type]: e.target.value })}
                        className={field}
                      />
                    </label>
                  );
                })}
                <button type="button" className="min-h-11 text-[0.85rem] text-destructive underline" onClick={() => setOptions(options.filter((_, n) => n !== i))}>
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[0.85rem] text-muted">Add a weight:</span>
            {QUICK_CARATS.filter((c) => !options.some((o) => Number(o.carat) === c)).map((carat) => (
              <button
                key={carat}
                type="button"
                className={chip(false)}
                onClick={() => setOptions((list) => [...list.filter((o) => o.carat || o.natural || o.lab), { carat: String(carat), natural: '', lab: '' }])}
              >
                {carat} ct
              </button>
            ))}
            <button type="button" className={chip(false)} onClick={() => setOptions([...options, { carat: '', natural: '', lab: '' }])}>
              Other
            </button>
          </div>
        </Section>

        {rings ? (
          <Section title="Ring sizes" hint="The sizes a customer can choose.">
            <div className="flex flex-wrap gap-2">
              {RING_SIZES.map((size) => (
                <button key={size} type="button" aria-pressed={sizes.includes(size)} className={chip(sizes.includes(size))} onClick={() => setSizes((list) => toggle(list, size))}>
                  {size}
                </button>
              ))}
            </div>
            <button type="button" className="mt-3 min-h-11 text-[0.85rem] underline" onClick={() => setSizes(sizes.length === RING_SIZES.length ? [] : RING_SIZES)}>
              {sizes.length === RING_SIZES.length ? 'Clear all' : 'Select all'}
            </button>
          </Section>
        ) : null}
      </div>

      <aside className="space-y-4 rounded-2xl border border-line p-4 lg:sticky lg:top-24">
        {photos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photos[0].url} alt="" className="aspect-[4/5] w-full rounded-lg bg-surface object-cover" />
        ) : (
          <div className="grid aspect-[4/5] place-items-center rounded-lg bg-surface text-[0.85rem] text-muted">No photo yet</div>
        )}
        <div>
          <p className="font-display text-[1.4rem] leading-tight">{draft.name || 'New product'}</p>
          <p className="mt-1 tabular-nums">{from ? `From ${formatINR(from)}` : 'No price yet'}</p>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-[0.9rem]">
          <input type="checkbox" checked={form.published} onChange={(e) => set({ published: e.target.checked })} />
          Show in the shop
        </label>
        {input('Position (smaller comes first)', 'position', { type: 'number' })}
        {error ? <p role="alert" className="text-[0.85rem] text-destructive">{error}</p> : null}
        <button type="submit" disabled={busy} className="btn-solid w-full disabled:opacity-60">{busy ? 'Saving' : 'Save product'}</button>
        <button type="button" className="btn-line w-full" onClick={onCancel}>Cancel</button>
      </aside>
    </form>
  );
}
