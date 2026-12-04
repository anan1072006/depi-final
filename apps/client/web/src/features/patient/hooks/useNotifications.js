'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { patientApi } from '../api/patient-api';
import { useLocale } from 'next-intl';
import { useMemo } from 'react';
import { withDemoFallback } from '@/lib/demo';
import { patientKeys } from '../api/query-keys';
import { demoNotifications } from '../lib/demo-screens';

/** In-app notifications; refreshed while the tab is open, like the provider inbox. */
const POLL_MS = 30_000;

export function useNotifications() {
  const locale = useLocale();
  const demo = useMemo(() => demoNotifications(locale), [locale]);
  const query = useQuery({
    queryKey: patientKeys.notifications(),
    queryFn: () => patientApi.notifications(),
    staleTime: 10_000,
    refetchInterval: POLL_MS,
  });
  return withDemoFallback(query, (data) => !data || data.items.length === 0, demo);
}

export function useUnreadCount() {
  const { data } = useNotifications();
  return data?.unreadCount ?? 0;
}

export function useReadNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => patientApi.readNotification(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: patientKeys.notifications() }),
  });
}

export function useReadAllNotifications() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => patientApi.readAllNotifications(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: patientKeys.notifications() }),
  });
}
