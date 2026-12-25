'use client';

import type { Rates } from '@/lib/pricing';
import { IMAGE_BUCKET, SUPABASE_KEY, SUPABASE_URL, type ProductRow } from '@/lib/supabase';

/** The few Supabase calls the admin panel needs, made as the signed-in user. */

type Session = { access_token: string; refresh_token: string };

const STORE = 'conception-admin';

const read = (): Session | null => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? 'null') as Session | null;
  } catch {
    return null;
  }
};

export const signedIn = () => Boolean(read());
export const signOut = () => sessionStorage.removeItem(STORE);

async function token(grant: 'password' | 'refresh_token', body: object): Promise<void> {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    signOut();
    throw new Error(grant === 'password' ? 'Wrong email or password.' : 'Your session ended. Sign in again.');
  }
  const { access_token, refresh_token } = (await response.json()) as Session;
  sessionStorage.setItem(STORE, JSON.stringify({ access_token, refresh_token }));
}

export const signIn = (email: string, password: string) => token('password', { email, password });

async function call(path: string, init: RequestInit = {}, retried = false): Promise<Response> {
  const session = read();
  if (!session) throw new Error('Your session ended. Sign in again.');
  const headers = new Headers(init.headers);
  headers.set('apikey', SUPABASE_KEY);
  headers.set('Authorization', `Bearer ${session.access_token}`);
  const response = await fetch(`${SUPABASE_URL}${path}`, { ...init, headers, cache: 'no-store' });
  if (response.status === 401 && !retried) {
    await token('refresh_token', { refresh_token: session.refresh_token });
    return call(path, init, true);
  }
  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { message?: string; code?: string } | null;
    if (detail?.code === '23505') throw new Error('Another product already uses this web address.');
    throw new Error(detail?.message ?? `Supabase answered ${response.status}.`);
  }
  return response;
}

export async function isAdmin(): Promise<boolean> {
  const response = await call('/rest/v1/admins?select=user_id');
  return ((await response.json()) as unknown[]).length > 0;
}

export async function listProducts(): Promise<ProductRow[]> {
  const response = await call('/rest/v1/products?select=*&order=sort_order.asc,created_at.desc');
  return (await response.json()) as ProductRow[];
}

export type ProductDraft = Omit<ProductRow, 'id'>;

/** A blocked write returns no rows rather than an error, so count them. */
async function write(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: object): Promise<void> {
  const response = await call(path, {
    method,
    headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (((await response.json()) as unknown[]).length === 0) {
    throw new Error('Nothing changed. Check that this account is an admin.');
  }
}

const byId = (id: string) => `/rest/v1/products?id=eq.${encodeURIComponent(id)}`;

export const createProduct = (draft: ProductDraft) => write('/rest/v1/products', 'POST', draft);
export const updateProduct = (id: string, change: Partial<ProductDraft>) => write(byId(id), 'PATCH', change);
export const deleteProduct = (id: string) => write(byId(id), 'DELETE');

export async function loadRates(): Promise<Partial<Rates>> {
  const response = await call('/rest/v1/rates?select=data');
  return ((await response.json()) as { data: Partial<Rates> }[])[0]?.data ?? {};
}

export async function saveRates(data: Rates): Promise<void> {
  const response = await call('/rest/v1/rates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify({ id: 1, data, updated_at: new Date().toISOString() }),
  });
  if (((await response.json()) as unknown[]).length === 0) throw new Error('Rates were not saved.');
}

export async function uploadImage(file: File): Promise<string> {
  const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.type];
  if (!extension) throw new Error('Use a JPG, PNG or WebP photo.');
  if (file.size > 5 * 1024 * 1024) throw new Error('That photo is over 5 MB. Use a smaller one.');
  const name = `${crypto.randomUUID()}.${extension}`;
  await call(`/storage/v1/object/${IMAGE_BUCKET}/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  return `${SUPABASE_URL}/storage/v1/object/public/${IMAGE_BUCKET}/${name}`;
}
