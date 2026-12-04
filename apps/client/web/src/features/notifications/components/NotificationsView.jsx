'use client';

import { Bell, BellRing } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/features/patient/components/EmptyState';
import { PageHeader } from '@/features/patient/components/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { tokens } from '@/components/ui/tokens';
import { cn } from '@/lib/utils/cn';
import { useNotifications, useReadAllNotifications, useReadNotification } from '@/features/patient/hooks/useNotifications';
import { formatDateTime } from '@/features/patient/lib/format';

/** /patient/notifications — the API's in-app notifications, newest first. */
export function NotificationsView() {
  const t = useTranslations('patient.notifications');
  const tc = useTranslations('patient.common');
  const locale = useLocale();
  const { data, isLoading, isError, refetch, isDemo } = useNotifications();
  const read = useReadNotification();
  const readAll = useReadAllNotifications();

  const items = data?.items ?? [];

  return (
    <>
      <PageHeader
        demo={Boolean(isDemo)}
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          !isDemo && items.some((item) => !item.isRead) ? (
            <Button variant="secondary" size="md" loading={readAll.isPending} onClick={() => readAll.mutate()}>
              {t('markAll')}
            </Button>
          ) : null
        }
      />

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title={tc('errorTitle')}
          body={tc('errorBody')}
          action={
            <Button variant="secondary" size="md" onClick={() => refetch()}>
              {tc('retry')}
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title={t('empty')} body={t('emptyBody')} />
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => (!item.isRead ? read.mutate(item.id) : undefined)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition-colors',
                  tokens.surface,
                  item.isRead ? tokens.border : tokens.attentionBorder,
                  !item.isRead && tokens.hoverFill,
                  tokens.focusRing,
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full',
                    item.isRead ? cn(tokens.surfaceAlt, tokens.textMuted) : cn(tokens.fillBrandSoft, tokens.textBrand),
                  )}
                >
                  {item.isRead ? (
                    <Bell aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  ) : (
                    <BellRing aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-3">
                    <span className={cn('text-sm font-semibold', tokens.text)}>{item.title}</span>
                    <span className={cn('shrink-0 text-xs', tokens.textMuted)}>{formatDateTime(item.createdAt, locale)}</span>
                  </span>
                  {item.body ? (
                    <span className={cn('mt-1 block text-sm leading-6', tokens.textSecondary)}>{item.body}</span>
                  ) : null}
                  {!item.isRead ? (
                    <span className={cn('mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium', tokens.textBrand)}>
                      <span aria-hidden="true" className={cn('size-1.5 rounded-full', tokens.dotBrand)} />
                      {t('unread')}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
