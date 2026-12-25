'use client';

import { BrandLoader } from '@/components/chrome/BrandLoader';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import ProductEditor from '@/components/admin/ProductEditor';
import RatesPanel from '@/components/admin/RatesPanel';
import { chip, field, message } from '@/components/admin/ui';
import {
  createProduct,
  deleteProduct,
  isAdmin,
  listProducts,
  loadRates,
  saveRates,
  signedIn,
  signIn,
  signOut,
  updateProduct,
} from '@/lib/adminApi';
import { formatINR } from '@/lib/collections';
import { NO_RATES, type Rates } from '@/lib/pricing';
import { imagesOf, offersOf, optionsOf, supabaseConfigured, type ProductRow } from '@/lib/supabase';

export default function AdminPanel() {
  const [state, setState] = useState<'loading' | 'out' | 'in'>('loading');
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [editing, setEditing] = useState<ProductRow | 'new' | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [rates, setRates] = useState<Rates>(NO_RATES);
  const [tab, setTab] = useState<'products' | 'rates'>('products');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    if (!(await isAdmin())) {
      signOut();
      throw new Error('This account is not an admin. See SUPABASE_SETUP.md, step 3.');
    }
    const [rows, saved] = await Promise.all([listProducts(), loadRates()]);
    setProducts(rows);
    setRates({ ...NO_RATES, ...saved });
    setState('in');
  }, []);

  useEffect(() => {
    if (!signedIn()) {
      setState('out');
      return;
    }
    load().catch((e) => {
      setError(message(e));
      setState('out');
    });
  }, [load]);

  /** Runs one change, then reloads the list. */
  const run = async (work: () => Promise<void>, done: string) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await work();
      setProducts(await listProducts());
      setNotice(done);
      return true;
    } catch (e) {
      setError(message(e));
      if (!signedIn()) setState('out');
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (!supabaseConfigured) {
    return (
      <div className="mx-auto max-w-xl text-center">
        <h1 className="shop-title">Admin</h1>
        <p className="mt-6 text-muted">
          The database is not connected yet. Follow SUPABASE_SETUP.md, add the two Supabase values, and redeploy.
        </p>
      </div>
    );
  }

  if (state === 'loading') return <BrandLoader className="theme-plum mx-auto w-fit rounded-3xl bg-bg p-10" />;

  if (state === 'out') {
    const submit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      setBusy(true);
      setError('');
      try {
        await signIn(String(form.get('email')), String(form.get('password')));
        await load();
      } catch (e) {
        setError(message(e));
      } finally {
        setBusy(false);
      }
    };
    return (
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-5">
        <h1 className="shop-title text-center">Admin sign in</h1>
        <label className="block text-[0.85rem]">
          Email
          <input name="email" type="email" required autoComplete="username" className={field} />
        </label>
        <label className="block text-[0.85rem]">
          Password
          <input name="password" type="password" required autoComplete="current-password" className={field} />
        </label>
        {error ? <p role="alert" className="text-[0.9rem] text-destructive">{error}</p> : null}
        <button type="submit" disabled={busy} className="btn-solid w-full disabled:opacity-60">
          {busy ? 'Signing in' : 'Sign in'}
        </button>
      </form>
    );
  }

  if (editing) {
    return (
      <div>
        <h1 className="shop-title mb-6">{editing === 'new' ? 'New product' : `Edit ${editing.name}`}</h1>
        <ProductEditor
          key={editing === 'new' ? 'new' : editing.id}
          product={editing === 'new' ? null : editing}
          rates={rates}
          onCancel={() => setEditing(null)}
          onSave={async (draft) => {
            const ok = await run(
              () => (editing === 'new' ? createProduct(draft) : updateProduct(editing.id, draft)),
              'Saved. The shop updates within a minute.'
            );
            if (ok) setEditing(null);
            else throw new Error('Not saved. Check your connection and that the name is not already used, then try again.');
            return ok;
          }}
        />
      </div>
    );
  }

  const shown = products.filter((p) => `${p.name} ${p.sku ?? ''} ${p.category}`.toLowerCase().includes(search.toLowerCase()));

  /** "From" price and carat range, as the shop shows them. */
  const summary = (p: ProductRow) => {
    const prices = offersOf(p, rates).map((o) => o.price);
    const carats = optionsOf(p).map((o) => o.carat).filter(Boolean);
    const low = Math.min(...carats);
    const high = Math.max(...carats);
    return [
      p.category,
      carats.length ? (low === high ? `${low} ct` : `${low} to ${high} ct`) : '',
      prices.length ? `from ${formatINR(Math.min(...prices))}` : 'price on request',
      p.published ? '' : 'hidden',
    ].filter(Boolean).join(', ');
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="shop-title">{tab === 'products' ? 'Products' : 'Today\u2019s rates'}</h1>
        <div className="flex flex-wrap gap-3">
          <button type="button" aria-pressed={tab === 'products'} className={chip(tab === 'products')} onClick={() => setTab('products')}>Products</button>
          <button type="button" aria-pressed={tab === 'rates'} className={chip(tab === 'rates')} onClick={() => setTab('rates')}>Rates</button>
          <button
            type="button"
            className="min-h-11 px-2 text-[0.85rem] underline underline-offset-4"
            onClick={() => {
              signOut();
              setState('out');
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      <div aria-live="polite" className="mt-4 min-h-6 text-[0.9rem]">
        {error ? <p className="text-destructive">{error}</p> : null}
        {notice ? <p className="text-muted">{notice}</p> : null}
      </div>

      {tab === 'rates' ? (
        <RatesPanel
          rates={rates}
          busy={busy}
          onSave={(next) => run(async () => { await saveRates(next); setRates(next); }, 'Rates saved. The shop updates within a minute.')}
        />
      ) : (
        <>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <label className="block min-w-[12rem] flex-1 text-[0.85rem]">
              Search
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} className={field} />
            </label>
            <button type="button" className="btn-solid" onClick={() => setEditing('new')}>Add product</button>
          </div>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {shown.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagesOf(p)[0]} alt="" className="h-16 w-16 rounded-lg bg-surface object-cover" />
            <div className="min-w-[10rem] flex-1">
              <p className="font-display text-[1.25rem] leading-tight">{p.name}</p>
              <p className="text-[0.8rem] text-muted">
                {summary(p)}
              </p>
            </div>
            <div className="flex gap-4 text-[0.85rem]">
              <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => setEditing(p)}>Edit</button>
              <button
                type="button"
                disabled={busy}
                className="min-h-11 underline underline-offset-4"
                onClick={() => run(() => updateProduct(p.id, { published: !p.published }), p.published ? 'Hidden from the shop.' : 'Shown in the shop.')}
              >
                {p.published ? 'Hide' : 'Show'}
              </button>
              <button
                type="button"
                disabled={busy}
                className="min-h-11 text-destructive underline underline-offset-4"
                onClick={() => {
                  if (window.confirm(`Delete "${p.name}"? This cannot be undone.`)) run(() => deleteProduct(p.id), 'Deleted.');
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
          {shown.length === 0 ? (
            <p className="mt-6 text-center text-muted">{products.length ? 'Nothing matches that search.' : 'No products yet. Add the first one.'}</p>
          ) : null}
        </>
      )}
    </div>
  );
}
