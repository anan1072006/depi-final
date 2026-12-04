import { ApiError } from '@/lib/api/client';

/**
 * Sample ("بيانات تجريبية") records so an account with no data still shows a full screen.
 * Rules: shown only when the real API answered with nothing, always labelled, never merged into real
 * records, and never sent to the backend. Set NEXT_PUBLIC_PATIENT_DEMO=0 in .env.local to turn it all off.
 */
export const DEMO_ENABLED = process.env.NEXT_PUBLIC_PATIENT_DEMO !== '0';

export const DEMO_PREFIX = 'demo-';
export const isDemoId = (id) => typeof id === 'string' && id.startsWith(DEMO_PREFIX);

const DAY = 86_400_000;
const HOUR = 3_600_000;
export const demoIso = (offsetMs) => new Date(Date.now() + offsetMs).toISOString();
export { DAY, HOUR };

/** Replaces an empty successful answer with sample data (flagged `isDemo`). Never touches errors or real data. */
export function withDemoFallback(query, isEmpty, demoValue) {
  if (DEMO_ENABLED && query.isSuccess && isEmpty(query.data)) return { ...query, data: demoValue, isDemo: true };
  return query;
}

/** A finished query result holding sample data, for a sample record opened by its id (no request is made). */
export function demoResult(data, refetch = () => {}) {
  return { data, isDemo: true, isLoading: false, isPending: false, isError: false, isSuccess: true, error: null, refetch };
}

/** Throws before any request leaves the browser when an action targets a sample record. */
export function assertNotDemo(...ids) {
  if (ids.flat().some(isDemoId)) {
    throw new ApiError({ status: 0, code: 'DEMO_ITEM', message: 'This is sample data.' });
  }
}
