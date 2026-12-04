'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { DEMO_ENABLED, demoResult, isDemoId } from '@/lib/demo';
import { patientKeys } from '../api/query-keys';

/** Visits booked on a provider's published service (GET /service-requests/my-requests). */
export function useVisits() {
  return useQuery({ queryKey: patientKeys.visits(), queryFn: () => patientApi.visits(), staleTime: 15_000 });
}

export function useVisit(id) {
  const queryClient = useQueryClient();
  const sample = DEMO_ENABLED && isDemoId(id);
  const query = useQuery({
    queryKey: patientKeys.visit(id),
    queryFn: () => patientApi.visit(id),
    enabled: Boolean(id) && !sample,
    initialData: () => queryClient.getQueryData(patientKeys.visits())?.items?.find((item) => item.id === id),
    initialDataUpdatedAt: () => queryClient.getQueryState(patientKeys.visits())?.dataUpdatedAt,
  });
  // A sample record is never a service visit: answer "not a visit" so the screen reads the sample booking instead.
  return sample ? demoResult(null, query.refetch) : query;
}

export function useCreateVisit({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => patientApi.createVisit(values),
    onSuccess: (visit) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.visits() });
      onSuccess?.(visit);
    },
    onError: (error) => onError?.(error),
  });
}

export function useCancelVisit({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }) => patientApi.cancelVisit(id, reason),
    onSuccess: (visit, variables) => {
      queryClient.invalidateQueries({ queryKey: patientKeys.visits() });
      queryClient.invalidateQueries({ queryKey: patientKeys.visit(variables.id) });
      onSuccess?.(visit);
    },
    onError: (error) => onError?.(error),
  });
}
