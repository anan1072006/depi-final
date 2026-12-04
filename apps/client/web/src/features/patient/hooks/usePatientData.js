'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { patientApi } from '../api/patient-api';
import { patientKeys } from '../api/query-keys';
import { DEMO_ENABLED, buildDemo } from '../lib/demo-data';

// One hook per data source. Components that use the same hook share one request (same query key).
// When the real answer is empty, the hook returns labelled test data instead (`isDemo: true`), see lib/demo-data.js.

function useDemo() {
  const locale = useLocale();
  return useMemo(() => buildDemo(locale), [locale]);
}

function withDemo(query, empty, demoValue) {
  if (DEMO_ENABLED && query.isSuccess && empty(query.data)) return { ...query, data: demoValue, isDemo: true };
  return query;
}

const emptyList = (data) => !data || data.length === 0;

// The dashboard reads the same cached API answers as the list screens (same keys), reshaped for its cards.
// It adds its own labelled test data (lib/demo-data.js), so it reads the raw answers, not the screens' sample records.

const dashKey = (name) => ['patient', 'dashboard', name];

export function useMyRequests() {
  const demo = useDemo();
  const query = useQuery({
    queryKey: patientKeys.requests(),
    queryFn: () => patientApi.requests(),
    staleTime: 15_000,
    select: (data) => data.items,
  });
  return withDemo(query, emptyList, demo.requests);
}

export function useMyBookings() {
  const demo = useDemo();
  const query = useQuery({
    queryKey: patientKeys.bookings(),
    queryFn: () => patientApi.bookings(),
    staleTime: 30_000,
    // The dashboard counts by the API's own status names (confirmed / upcoming / completed).
    select: (data) => data.items.map((item) => ({ ...item, status: item.rawStatus, service: { id: null, title: item.title } })),
  });
  return withDemo(query, emptyList, demo.bookings);
}

export function useMyNotifications() {
  const demo = useDemo();
  const query = useQuery({
    queryKey: patientKeys.notifications(),
    queryFn: () => patientApi.notifications(),
    staleTime: 10_000,
  });
  return withDemo(query, (data) => !data || data.items.length === 0, demo.notifications);
}

export function useFeaturedServices() {
  const demo = useDemo();
  const query = useQuery({
    queryKey: dashKey('featured-services'),
    queryFn: async () => (await patientApi.discover({ page: 1, limit: 2 })).items,
    staleTime: 5 * 60_000,
  });
  return withDemo(query, emptyList, demo.services);
}

/**
 * The backend has no chat yet (no messages route), so there is nothing to count: always 0 for now.
 * No request is made to a route that does not exist.
 */
export function useUnreadMessages() {
  const demo = useDemo();
  const requests = useMyRequests();
  const bookings = useMyBookings();
  const query = useQuery({ queryKey: dashKey('unread-messages'), queryFn: async () => 0, staleTime: Infinity });
  // Test data only when the whole dashboard is showing test data, never one fake number next to real ones.
  return requests.isDemo && bookings.isDemo ? withDemo(query, (data) => !data, demo.unreadMessages) : query;
}

/** The few verified-provider faces shown in the hero (test data only; the API has no such list yet). */
export function useDemoProviders() {
  const demo = useDemo();
  return DEMO_ENABLED ? demo.providers : [];
}
