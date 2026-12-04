import 'server-only';
import { cache } from 'react';
import { adaptServiceResult, adaptServices } from './adapters';
import { PATIENT_ENDPOINTS as E } from './patient-endpoints';

/** Public service pages are cached for 5 minutes and tagged, so the API side can revalidate on edits. */
const REVALIDATE_SECONDS = 300;

function apiUrl(path) {
  const base = process.env.CLIENT_API_URL?.replace(/\/$/, '');
  return base ? `${base}${path}` : null;
}

export const getService = cache(async (id) => {
  const url = apiUrl(E.service.path(id));
  if (!url) return null;
  const response = await fetch(url, {
    headers: { accept: 'application/json' },
    next: { revalidate: REVALIDATE_SECONDS, tags: [`service:${id}`] },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Public service request failed (${response.status})`);
  return adaptServiceResult(await response.json());
});

/** First page of published services, used when the API is reachable at build/render time. */
export async function getFeaturedServices(limit = 6) {
  const url = apiUrl(`${E.discover.path()}?limit=${limit}`);
  if (!url) return [];
  try {
    const response = await fetch(url, { headers: { accept: 'application/json' }, next: { revalidate: REVALIDATE_SECONDS } });
    return response.ok ? adaptServices(await response.json()) : [];
  } catch {
    return [];
  }
}
