'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { DEMO_ENABLED, demoResult, isDemoId, withDemoFallback } from '@/lib/demo';
import { patientKeys } from '../api/query-keys';
import { demoBooking, demoBookings } from '../lib/demo-screens';

/** Confirmed bookings (GET /bookings) — created when an offer is accepted. */
export function useBookings() {
  const locale = useLocale();
  const demo = useMemo(() => demoBookings(locale), [locale]);
  const query = useQuery({ queryKey: patientKeys.bookings(), queryFn: () => patientApi.bookings(), staleTime: 30_000 });
  return withDemoFallback(query, (data) => !data || data.items.length === 0, demo);
}

/** One booking (GET /bookings/:id). */
export function useBooking(id) {
  const queryClient = useQueryClient();
  const locale = useLocale();
  const sample = DEMO_ENABLED && isDemoId(id);
  const query = useQuery({
    queryKey: patientKeys.booking(id),
    queryFn: () => patientApi.booking(id),
    enabled: Boolean(id) && !sample,
    initialData: () => queryClient.getQueryData(patientKeys.bookings())?.items?.find((item) => item.id === id),
    initialDataUpdatedAt: () => queryClient.getQueryState(patientKeys.bookings())?.dataUpdatedAt,
  });
  return sample ? demoResult(demoBooking(locale, id), query.refetch) : query;
}

/** PATCH /bookings/:id/time-proposal — accept or decline the time the provider proposed. */
export function useAnswerTimeProposal({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }) => patientApi.answerTimeProposal(id, action),
    onSuccess: (booking, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.bookings() });
      queryClient.invalidateQueries({ queryKey: patientKeys.booking(variables.id) });
      onSuccess?.(variables.action, booking);
    },
    onError: (error) => onError?.(error),
  });
}

/** PATCH /bookings/:id/cancel — the API requires a reason. */
export function useCancelBooking({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => patientApi.cancelBooking(id, reason),
    onSuccess: (booking, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.bookings() });
      queryClient.invalidateQueries({ queryKey: patientKeys.booking(variables.id) });
      onSuccess?.(booking);
    },
    onError: (error) => onError?.(error),
  });
}
