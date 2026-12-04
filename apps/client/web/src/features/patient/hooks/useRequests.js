'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { DEMO_ENABLED, demoResult, isDemoId, withDemoFallback } from '@/lib/demo';
import { patientKeys } from '../api/query-keys';
import { demoRequestDetail, demoRequests } from '../lib/demo-screens';

/** Open care requests posted by the patient, with their offers (GET /requests). */
export function useRequests() {
  const locale = useLocale();
  const demo = useMemo(() => demoRequests(locale), [locale]);
  const query = useQuery({ queryKey: patientKeys.requests(), queryFn: () => patientApi.requests(), staleTime: 15_000 });
  return withDemoFallback(query, (data) => !data || data.items.length === 0, demo);
}

export function useRequestDetail(id) {
  const queryClient = useQueryClient();
  const locale = useLocale();
  const sample = DEMO_ENABLED && isDemoId(id);
  const query = useQuery({
    queryKey: patientKeys.request(id),
    queryFn: () => patientApi.requestDetail(id),
    enabled: Boolean(id) && !sample,
    initialData: () => {
      const request = queryClient.getQueryData(patientKeys.requests())?.items?.find((item) => item.id === id);
      return request ? { request, offers: [] } : undefined;
    },
    initialDataUpdatedAt: () => queryClient.getQueryState(patientKeys.requests())?.dataUpdatedAt,
  });
  return sample ? demoResult(demoRequestDetail(locale, id), query.refetch) : query;
}

export function useCreateRequest({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => patientApi.createRequest(values),
    onSuccess: (request) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.requests() });
      onSuccess?.(request);
    },
    onError: (error) => onError?.(error),
  });
}

export function useCancelRequest({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => patientApi.cancelRequest(id, reason),
    onSuccess: (request, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.requests() });
      queryClient.invalidateQueries({ queryKey: patientKeys.request(variables.id) });
      onSuccess?.(request);
    },
    onError: (error) => onError?.(error),
  });
}

/** Accepting an offer creates the booking server-side, so both lists change. */
export function useAcceptOffer({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, offerId }) => patientApi.acceptOffer(id, offerId),
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.requests() });
      queryClient.invalidateQueries({ queryKey: patientKeys.request(variables.id) });
      queryClient.invalidateQueries({ queryKey: patientKeys.bookings() });
      onSuccess?.(result);
    },
    onError: (error) => onError?.(error),
  });
}
