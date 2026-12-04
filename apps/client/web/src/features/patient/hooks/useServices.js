'use client';

import { useQuery } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { DEMO_ENABLED, demoResult, isDemoId, withDemoFallback } from '@/lib/demo';
import { patientKeys } from '../api/query-keys';
import { demoPublicProvider, demoService, demoServices } from '../lib/demo-screens';

/** Published services, filtered by the URL (search, profession, category, governorate, page). */
export function useDiscoverServices(query) {
  const locale = useLocale();
  const demo = useMemo(() => demoServices(locale), [locale]);
  const result = useQuery({
    queryKey: patientKeys.services(query),
    queryFn: () => patientApi.discover(query),
    staleTime: 60_000,
    placeholderData: (previous) => previous,
  });
  // Sample services only for the plain, unfiltered catalog; a search with no match must stay empty.
  const unfiltered = Object.entries(query ?? {}).every(([key, value]) => key === 'page' || key === 'limit' || !value);
  return unfiltered ? withDemoFallback(result, (data) => !data || data.items.length === 0, demo) : result;
}

export function useService(id) {
  const locale = useLocale();
  const sample = DEMO_ENABLED && isDemoId(id);
  const query = useQuery({
    queryKey: patientKeys.service(id),
    queryFn: () => patientApi.service(id),
    enabled: Boolean(id) && !sample,
    staleTime: 60_000,
  });
  return sample ? demoResult(demoService(locale, id), query.refetch) : query;
}

export function usePublicProvider(id) {
  const locale = useLocale();
  const sample = DEMO_ENABLED && isDemoId(id);
  const query = useQuery({
    queryKey: patientKeys.publicProvider(id),
    queryFn: () => patientApi.publicProvider(id),
    enabled: Boolean(id) && !sample,
    staleTime: 60_000,
  });
  return sample ? demoResult(demoPublicProvider(locale, id), query.refetch) : query;
}
