'use client';

import { useQuery } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { patientKeys } from '../api/query-keys';

/** Filter sources for the catalog and the new-request form. They change rarely. */
const DAY = 24 * 60 * 60 * 1000;

export function useProfessions() {
  return useQuery({ queryKey: patientKeys.professions(), queryFn: patientApi.professions, staleTime: DAY });
}

export function useServiceTypes() {
  return useQuery({ queryKey: patientKeys.serviceTypes(), queryFn: patientApi.serviceTypes, staleTime: DAY });
}

export function useCategories() {
  return useQuery({ queryKey: patientKeys.categories(), queryFn: patientApi.categories, staleTime: DAY });
}
