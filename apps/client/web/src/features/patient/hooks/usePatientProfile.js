'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { patientKeys } from '../api/query-keys';

export function usePatientProfile() {
  return useQuery({ queryKey: patientKeys.profile(), queryFn: patientApi.profile, staleTime: 30_000 });
}

export function useUpdatePatientProfile({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => patientApi.updateProfile(values),
    onSuccess: (profile) => {
      queryClient.setQueryData(patientKeys.profile(), profile);
      queryClient.invalidateQueries({ queryKey: patientKeys.profile() });
      onSuccess?.(profile);
    },
    onError: (error) => onError?.(error),
  });
}
