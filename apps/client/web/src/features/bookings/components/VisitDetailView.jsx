'use client';

import { DemoBadge } from '@/components/ui/DemoBadge';
import { DEMO_ENABLED, isDemoId } from '@/lib/demo';
import { ArrowRight, CalendarClock, Clock, MapPin, UserRound } from 'lucide-react';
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
import { VISIT_STATUS, VISIT_TONE } from '@/features/patient/constants/statuses';
import { useAnswerTimeProposal, useBooking, useCancelBooking } from '@/features/patient/hooks/useBookings';
import { useCancelVisit, useVisit } from '@/features/patient/hooks/useVisits';
import { errorKey } from '@/features/patient/lib/errors';
import { formatDateTime, formatDuration, formatMoney } from '@/features/patient/lib/format';

const STEPS = [VISIT_STATUS.PENDING, VISIT_STATUS.CONFIRMED, VISIT_STATUS.IN_PROGRESS, VISIT_STATUS.COMPLETED];
const CANCELABLE = new Set([VISIT_STATUS.PENDING, VISIT_STATUS.ACCEPTED, VISIT_STATUS.CONFIRMED]);

function Steps({ status }) {
  const t = useTranslations('patient.bookings.steps');
  const labels = ['requested', 'accepted', 'inProgress', 'completed'];
  const current = STEPS.indexOf(status);

  return (
    <ol className="flex flex-wrap items-center gap-2">
      {STEPS.map((step, index) => {
        const done = current >= index && current !== -1;
        return (
          <li key={step} className="flex items-center gap-2">
            <span
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-xs font-semibold',
                done ? cn(tokens.fillBrand, tokens.textOnBrand) : cn(tokens.surfaceAlt, tokens.textMuted),
              )}
            >
              {index + 1}
            </span>
            <span className={cn('text-sm', done ? tokens.text : tokens.textMuted)}>{t(labels[index])}</span>
            {index < STEPS.length - 1 ? <ArrowRight aria-hidden="true" className={cn('size-4 rtl:rotate-180', tokens.textMuted)} /> : null}
          </li>
        );
      })}
    </ol>
  );
}

/** /patient/bookings/[bookingId] — a visit request, or a booking created from an accepted offer. */
export function VisitDetailView({ bookingId }) {
  const t = useTranslations('patient.bookings');
  const tp = useTranslations('patient');
  const tc = useTranslations('patient.common');
  const te = useTranslations('patient.errors');
  const locale = useLocale();
  const { data: visit, isLoading, isError, refetch } = useVisit(bookingId);
  // A booking made from an accepted offer has its own id space; /service-requests/:id answers 404 for it.
  const { data: booking, isLoading: bookingLoading } = useBooking(visit === null ? bookingId : null);
  const item = visit ?? booking;
  const [proposalError, setProposalError] = useState(null);
  const [now] = useState(() => Date.now());
  const answer = useAnswerTimeProposal({
    onSuccess: (action) => {
      setProposalError(null);
      toast.success(t(action === 'accept' ? 'proposal.accepted' : 'proposal.declined'));
    },
    onError: (error) => setProposalError(te(errorKey(error))),
  });
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState(null);

  const onCancelSuccess = () => {
    toast.success(t('cancelled'));
    setCancelling(false);
    setReason('');
  };
  const cancel = useCancelVisit({ onSuccess: onCancelSuccess, onError: (error) => setReasonError(te(errorKey(error))) });
  const cancelBooking = useCancelBooking({ onSuccess: onCancelSuccess, onError: (error) => setReasonError(te(errorKey(error))) });

  if (isLoading || bookingLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    );
  }

  if (isError || !item) {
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
              href={PATIENT_ROUTES.bookings}
              className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
            >
              {t('title')}
            </Link>
          </div>
        }
      />
    );
  }

  const proposal = item.kind === 'booking' && item.timeProposal?.status === 'pending' ? item.timeProposal : null;
  const proposalLive = proposal && (!proposal.expiresAt || new Date(proposal.expiresAt).getTime() > now);
  const canCancel = CANCELABLE.has(item.status);
  const cancellingNow = cancel.isPending || cancelBooking.isPending;
  const submitCancel = () => {
    if (!reason.trim()) {
      setReasonError(te('cancelReasonRequired'));
      return;
    }
    const payload = { id: item.id, reason: reason.trim() };
    if (item.kind === 'booking') cancelBooking.mutate(payload);
    else cancel.mutate(payload);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <Link href={PATIENT_ROUTES.bookings} className={cn('inline-flex items-center gap-1.5 text-sm', tokens.textSecondary)}>
          <ArrowRight aria-hidden="true" className="size-4 rotate-180 rtl:rotate-0" />
          {t('title')}
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {DEMO_ENABLED && isDemoId(bookingId) ? <DemoBadge className="mb-1.5" /> : null}
            <h1 className={cn('text-xl leading-7 font-semibold sm:text-2xl', tokens.text)}>{item.title || t('detailTitle')}</h1>
            <p className={cn('mt-1 text-sm', tokens.textSecondary)}>
              {tp('common.scheduledFor')}: {formatDateTime(item.scheduledAt, locale)}
            </p>
          </div>
          <StatusBadge tone={VISIT_TONE[item.status] ?? 'neutral'}>{tp(`status.visit.${item.status}`)}</StatusBadge>
        </div>
      </div>

      {item.kind !== 'booking' ? (
        <SectionCard>
          <Steps status={item.status} />
        </SectionCard>
      ) : null}

      {proposal ? (
        <SectionCard title={t('proposal.title')}>
          <div className="flex flex-col gap-3">
            <p className={cn('text-sm', tokens.textSecondary)}>{t('proposal.body')}</p>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className={tokens.textMuted}>{t('proposal.current')}</dt>
                <dd className={cn('font-medium', tokens.text)}>{formatDateTime(item.scheduledAt, locale)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className={tokens.textMuted}>{t('proposal.proposed')}</dt>
                <dd className={cn('font-semibold', tokens.text)}>{formatDateTime(proposal.proposedScheduledAt, locale)}</dd>
              </div>
              {proposal.expiresAt ? (
                <div className="flex items-start justify-between gap-3">
                  <dt className={tokens.textMuted}>{t('proposal.expiresAt')}</dt>
                  <dd className={cn('font-medium', tokens.text)}>{formatDateTime(proposal.expiresAt, locale)}</dd>
                </div>
              ) : null}
            </dl>
            {!proposalLive ? <Alert tone="warning">{te('proposalExpired')}</Alert> : null}
            {proposalError ? <Alert tone="error">{proposalError}</Alert> : null}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="md"
                disabled={answer.isPending}
                loading={answer.isPending && answer.variables?.action === 'decline'}
                onClick={() => answer.mutate({ id: item.id, action: 'decline' })}
              >
                {t('proposal.decline')}
              </Button>
              <Button
                size="md"
                disabled={answer.isPending}
                loading={answer.isPending && answer.variables?.action === 'accept'}
                onClick={() => answer.mutate({ id: item.id, action: 'accept' })}
              >
                {t('proposal.accept')}
              </Button>
            </div>
          </div>
        </SectionCard>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <SectionCard title={t('detailTitle')}>
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className={tokens.textMuted}>{tp('common.provider')}</dt>
              <dd className={cn('flex items-center gap-1.5 font-medium', tokens.text)}>
                <UserRound aria-hidden="true" className="size-4" strokeWidth={1.75} />
                {item.provider?.fullName || tc('none')}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className={tokens.textMuted}>{tp('common.duration')}</dt>
              <dd className={cn('flex items-center gap-1.5 font-medium', tokens.text)}>
                <Clock aria-hidden="true" className="size-4" strokeWidth={1.75} />
                {formatDuration(item.durationMinutes, locale) || tc('none')}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className={tokens.textMuted}>{tp('common.address')}</dt>
              <dd className={cn('max-w-[60%] text-end font-medium', tokens.text)}>
                <span className="inline-flex items-start gap-1.5">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
                  {[item.address?.street, item.address?.city, item.address?.governorate].filter(Boolean).join(', ') || tc('none')}
                </span>
              </dd>
            </div>
            {item.patientNotes ? (
              <div className="flex flex-col gap-1 border-t pt-3">
                <dt className={tokens.textMuted}>{t('patientNotes')}</dt>
                <dd className={cn('whitespace-pre-line', tokens.textSecondary)}>{item.patientNotes}</dd>
              </div>
            ) : null}
            {item.cancellationReason ? (
              <div className="flex flex-col gap-1 border-t pt-3">
                <dt className={tokens.textMuted}>{t('cancellationReason')}</dt>
                <dd className={cn('whitespace-pre-line', tokens.textSecondary)}>{item.cancellationReason}</dd>
              </div>
            ) : null}
          </dl>
        </SectionCard>

        <div className="flex flex-col gap-4">
          <SectionCard title={tp('common.price')}>
            <p className={cn('text-2xl leading-8 font-semibold', tokens.text)}>{formatMoney(item.price, item.currency, locale)}</p>
            {item.createdAt ? (
              <p className={cn('mt-2 flex items-center gap-1.5 text-xs', tokens.textMuted)}>
                <CalendarClock aria-hidden="true" className="size-4" strokeWidth={1.75} />
                {t('createdAt')}: {formatDateTime(item.createdAt, locale)}
              </p>
            ) : null}
          </SectionCard>

          {canCancel ? (
            <SectionCard title={t('cancel')}>
              {cancelling ? (
                <div className="flex flex-col gap-3">
                  <p className={cn('text-sm', tokens.textSecondary)}>{t('cancelBody')}</p>
                  <Textarea
                    value={reason}
                    onChange={(event) => {
                      setReason(event.target.value);
                      setReasonError(null);
                    }}
                    placeholder={t('cancelReason')}
                    aria-label={t('cancelReason')}
                    rows={3}
                  />
                  {reasonError ? <Alert tone="error">{reasonError}</Alert> : null}
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        setCancelling(false);
                        setReasonError(null);
                      }}
                    >
                      {tc('cancel')}
                    </Button>
                    <Button
                      variant="ink"
                      size="md"
                      loading={cancellingNow}
                      onClick={submitCancel}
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
        </div>
      </div>
    </div>
  );
}
