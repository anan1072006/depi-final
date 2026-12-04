'use client';

import { DemoBadge } from '@/components/ui/DemoBadge';
import { DEMO_ENABLED, isDemoId } from '@/lib/demo';
import { ArrowRight, Clock, MapPin, Star, UserRound, Wallet } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/features/patient/components/EmptyState';
import { SectionCard } from '@/features/patient/components/SectionCard';
import { StatusBadge } from '@/features/patient/components/StatusBadge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { toast } from 'sonner';
import { PATIENT_ROUTES } from '@/features/patient/constants/routes';
import { OFFER_STATUS, OFFER_TONE, REQUEST_STATUS, REQUEST_TONE } from '@/features/patient/constants/statuses';
import { useAcceptOffer, useCancelRequest, useRequestDetail } from '@/features/patient/hooks/useRequests';
import { errorKey } from '@/features/patient/lib/errors';
import { formatDateTime, formatDuration, formatMoney } from '@/features/patient/lib/format';

/** /patient/requests/[requestId] — the request, its offers, accept one or cancel the request. */
export function RequestDetailView({ requestId }) {
  const t = useTranslations('patient.requests');
  const tp = useTranslations('patient');
  const tc = useTranslations('patient.common');
  const te = useTranslations('patient.errors');
  const locale = useLocale();
  const { data, isLoading, isError, refetch } = useRequestDetail(requestId);
  const [accepting, setAccepting] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [actionError, setActionError] = useState(null);

  const accept = useAcceptOffer({
    onSuccess: () => {
      toast.success(t('accepted'));
      setAccepting(null);
    },
    onError: (error) => setActionError(te(errorKey(error))),
  });

  const cancel = useCancelRequest({
    onSuccess: () => {
      toast.success(t('cancelled'));
      setCancelling(false);
      setReason('');
    },
    onError: (error) => setActionError(te(errorKey(error))),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    );
  }

  if (isError || !data?.request) {
    return (
      <EmptyState
        title={t('notFound')}
        body={t('notFoundBody')}
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="md" onClick={() => refetch()}>
              {tc('retry')}
            </Button>
            <Link
              href={PATIENT_ROUTES.requests}
              className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
            >
              {t('title')}
            </Link>
          </div>
        }
      />
    );
  }

  const { request, offers } = data;
  const isOpen = request.status === REQUEST_STATUS.OPEN;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <Link href={PATIENT_ROUTES.requests} className={cn('inline-flex items-center gap-1.5 text-sm', tokens.textSecondary)}>
          <ArrowRight aria-hidden="true" className="size-4 rotate-180 rtl:rotate-0" />
          {t('title')}
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {request.catalog?.name ? (
              <p className={cn('text-sm font-medium', tokens.textBrand)}>{request.catalog.name}</p>
            ) : null}
            {DEMO_ENABLED && isDemoId(requestId) ? <DemoBadge className="mb-1.5" /> : null}
            <h1 className={cn('text-xl leading-7 font-semibold sm:text-2xl', tokens.text)}>{t('detailTitle')}</h1>
          </div>
          <StatusBadge tone={REQUEST_TONE[request.status] ?? 'neutral'}>{tp(`status.request.${request.status}`)}</StatusBadge>
        </div>
      </div>

      {actionError ? <Alert tone="error">{actionError}</Alert> : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-5">
          <SectionCard title={t('detailTitle')}>
            <p className={cn('whitespace-pre-line text-sm leading-6', tokens.textSecondary)}>{request.description}</p>
            <dl className={cn('mt-4 flex flex-col gap-3 border-t pt-4 text-sm', tokens.border)}>
              <div className="flex items-start justify-between gap-3">
                <dt className={tokens.textMuted}>{t('preferredFrom')}</dt>
                <dd className={cn('flex items-center gap-1.5 font-medium', tokens.text)}>
                  <Clock aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  {formatDateTime(request.preferredTime?.from, locale)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className={tokens.textMuted}>{tp('common.address')}</dt>
                <dd className={cn('flex max-w-[60%] items-start gap-1.5 text-end font-medium', tokens.text)}>
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
                  {[request.address?.street, request.address?.city, request.address?.governorate].filter(Boolean).join(', ') ||
                    tc('none')}
                </dd>
              </div>
              {request.budget ? (
                <div className="flex items-start justify-between gap-3">
                  <dt className={tokens.textMuted}>{t('budget')}</dt>
                  <dd className={cn('flex items-center gap-1.5 font-medium', tokens.text)}>
                    <Wallet aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    {formatMoney(request.budget, 'EGP', locale)}
                  </dd>
                </div>
              ) : null}
              {request.expiresAt ? (
                <div className="flex items-start justify-between gap-3">
                  <dt className={tokens.textMuted}>{t('expiresAt')}</dt>
                  <dd className={tokens.textSecondary}>{formatDateTime(request.expiresAt, locale)}</dd>
                </div>
              ) : null}
            </dl>
          </SectionCard>

          <section className="flex flex-col gap-3">
            <h2 className={cn('text-base leading-6 font-semibold', tokens.text)}>
              {t('offersTitle')}
              {offers.length ? <span className={cn('ms-2 text-sm font-normal', tokens.textMuted)}>{offers.length}</span> : null}
            </h2>

            {offers.length === 0 ? (
              <EmptyState title={t('offersEmpty')} body={t('offersEmptyBody')} />
            ) : (
              <ul className="flex flex-col gap-3">
                {offers.map((offer) => (
                  <li key={offer.id} className={cn('rounded-2xl border p-5', tokens.surface, tokens.border)}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className={cn('flex size-10 items-center justify-center rounded-full', tokens.fillBrandSoft, tokens.textBrand)}>
                          <UserRound aria-hidden="true" className="size-5" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className={cn('truncate text-sm font-semibold', tokens.text)}>
                            {offer.provider?.fullName || tc('none')}
                          </p>
                          <p className={cn('flex items-center gap-2 text-xs', tokens.textMuted)}>
                            {offer.provider?.ratingCount > 0 ? (
                              <span className="inline-flex items-center gap-1">
                                <Star aria-hidden="true" className="size-3.5 fill-current" strokeWidth={0} />
                                {Number(offer.provider.ratingAvg ?? 0).toFixed(1)}
                              </span>
                            ) : null}
                            {offer.provider?.yearsOfExperience
                              ? tp('service.years', { count: offer.provider.yearsOfExperience })
                              : null}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {offer.status !== OFFER_STATUS.SENT ? (
                          <StatusBadge tone={OFFER_TONE[offer.status] ?? 'neutral'}>
                            {tp(`status.offer.${offer.status}`)}
                          </StatusBadge>
                        ) : null}
                        <p className={cn('text-base font-semibold', tokens.text)}>
                          {formatMoney(offer.price, 'EGP', locale)}
                        </p>
                      </div>
                    </div>

                    <dl className={cn('mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm', tokens.textSecondary)}>
                      {offer.availableAt ? (
                        <div className="flex items-center gap-1.5">
                          <dt className={tokens.textMuted}>{t('offerAvailableAt')}:</dt>
                          <dd>{formatDateTime(offer.availableAt, locale)}</dd>
                        </div>
                      ) : null}
                      {offer.durationMinutes ? (
                        <div className="flex items-center gap-1.5">
                          <dt className={tokens.textMuted}>{t('offerDuration')}:</dt>
                          <dd>{formatDuration(offer.durationMinutes, locale)}</dd>
                        </div>
                      ) : null}
                    </dl>

                    {offer.message ? (
                      <p className={cn('mt-3 rounded-lg p-3 text-sm leading-6 whitespace-pre-line', tokens.surfaceAlt, tokens.textSecondary)}>
                        {offer.message}
                      </p>
                    ) : null}

                    {isOpen && offer.status === OFFER_STATUS.SENT ? (
                      accepting === offer.id ? (
                        <div className={cn('mt-4 flex flex-col gap-3 rounded-xl p-3', tokens.surfaceAlt)}>
                          <p className={cn('text-sm', tokens.textSecondary)}>
                            {t('acceptBody', {
                              provider: offer.provider?.fullName || tc('none'),
                              price: formatMoney(offer.price, 'EGP', locale),
                            })}
                          </p>
                          <div className="flex gap-2">
                            <Button variant="secondary" size="md" onClick={() => setAccepting(null)}>
                              {tc('cancel')}
                            </Button>
                            <Button
                              size="md"
                              loading={accept.isPending}
                              onClick={() => accept.mutate({ id: request.id, offerId: offer.id })}
                            >
                              {tc('confirm')}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4">
                          <Button size="md" onClick={() => setAccepting(offer.id)}>
                            {t('accept')}
                          </Button>
                        </div>
                      )
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4">
          <SectionCard title={t('offersTitle')}>
            <p className={cn('text-2xl leading-8 font-semibold', tokens.text)}>{request.offersCount}</p>
            <p className={cn('text-xs', tokens.textMuted)}>{tp('common.offersCount', { count: request.offersCount })}</p>
          </SectionCard>

          {isOpen ? (
            <SectionCard title={t('cancel')}>
              {cancelling ? (
                <div className="flex flex-col gap-3">
                  <p className={cn('text-sm', tokens.textSecondary)}>{t('cancelBody')}</p>
                  <Textarea
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder={t('cancelReason')}
                    aria-label={t('cancelReason')}
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <Button variant="secondary" size="md" onClick={() => setCancelling(false)}>
                      {tc('cancel')}
                    </Button>
                    <Button
                      variant="ink"
                      size="md"
                      loading={cancel.isPending}
                      onClick={() => {
                        if (!reason.trim()) {
                          setActionError(te('cancelReasonRequired'));
                          return;
                        }
                        cancel.mutate({ id: request.id, reason: reason.trim() });
                      }}
                    >
                      {t('cancelConfirm')}
                    </Button>
                  </div>
                </div>
              ) : (
                <Button variant="secondary" size="md" onClick={() => setCancelling(true)}>
                  {t('cancel')}
                </Button>
              )}
            </SectionCard>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
