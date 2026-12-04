'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { patientKeys } from '../api/query-keys';

/** GET /patient/verification → { currentStatus, submissions, pagination }. Real API only, no sample data. */
export function useVerification() {
  return useQuery({ queryKey: patientKeys.verification(), queryFn: () => patientApi.verification(), staleTime: 15_000 });
}

/** GET /documents/requirements → the patient's required documents and their review status. */
export function useDocumentRequirements() {
  return useQuery({ queryKey: patientKeys.requirements(), queryFn: () => patientApi.requirements(), staleTime: 15_000 });
}

// Uploading or submitting changes identityStatus and bookingEligible, so every view that shows them refreshes.
function useRefreshAfter(queryClient) {
  return () => {
    queryClient.invalidateQueries({ queryKey: patientKeys.verification() });
    queryClient.invalidateQueries({ queryKey: patientKeys.requirements() });
    queryClient.invalidateQueries({ queryKey: patientKeys.profile() });
  };
}

export function useUploadDocument({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const refresh = useRefreshAfter(queryClient);
  return useMutation({
    mutationFn: (variables) => patientApi.uploadDocument(variables),
    onSuccess: (...args) => {
      refresh();
      onSuccess?.(...args);
    },
    onError: (error) => onError?.(error),
  });
}

export function useSubmitVerification({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const refresh = useRefreshAfter(queryClient);
  return useMutation({
    mutationFn: (variables) => patientApi.submitVerification(variables),
    onSuccess: (...args) => {
      refresh();
      onSuccess?.(...args);
    },
    onError: (error) => onError?.(error),
  });
}
