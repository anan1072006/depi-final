'use client';

import { ArrowRight, CalendarCheck2, CircleCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/features/patient/components/EmptyState';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { SectionCard } from '@/features/patient/components/SectionCard';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { toast } from 'sonner';
import { CATALOG_ROUTES, PATIENT_ROUTES } from '@/features/patient/constants/routes';
import { usePatientProfile } from '@/features/patient/hooks/usePatientProfile';
import { useService } from '@/features/patient/hooks/useServices';
import { useCreateVisit } from '@/features/patient/hooks/useVisits';
import { errorKey } from '@/features/patient/lib/errors';
import { formatDateTime, formatDuration, formatMoney, toIso, todayInputValue } from '@/features/patient/lib/format';

const STEPS = ['stepDateTime', 'stepAddress', 'stepReview'];

/** /patient/bookings/new?serviceId=… — date and time, address, review. POST /service-requests. */
export function BookingWizard({ serviceId }) {
  const t = useTranslations('patient.booking');
  const tp = useTranslations('patient');
  const tc = useTranslations('patient.common');
  const te = useTranslations('patient.errors');
  const locale = useLocale();
  const { data: service, isLoading, isError, refetch } = useService(serviceId);
  const { data: profile } = usePatientProfile();

  const [step, setStep] = useState(0);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const profileAddress = useMemo(
    () => ({
      governorate: profile?.location?.governorate ?? '',
      city: profile?.location?.city ?? '',
      street: profile?.location?.address ?? '',
    }),
    [profile],
  );
  const [addressEdit, setAddressEdit] = useState(null);
  const address = addressEdit ?? {
    governorate: profileAddress.governorate,
    city: profileAddress.city,
    street: profileAddress.street,
    buildingNumber: '',
    apartmentNumber: '',
    locationNotes: '',
  };
  const setAddress = (updater) =>
    setAddressEdit((current) => {
      const base = current ?? {
        governorate: profileAddress.governorate,
        city: profileAddress.city,
        street: profileAddress.street,
        buildingNumber: '',
        apartmentNumber: '',
        locationNotes: '',
      };
      return typeof updater === 'function' ? updater(base) : updater;
    });
  const [patientNotes, setPatientNotes] = useState('');
  const [formError, setFormError] = useState(null);
  const [done, setDone] = useState(null);


  const create = useCreateVisit({
    onSuccess: (visit) => {
      setDone(visit);
      toast.success(t('successTitle'));
    },
    onError: (error) => setFormError(te(errorKey(error))),
  });

  const scheduledAt = useMemo(() => toIso(date, time), [date, time]);
  const whenLabel = scheduledAt ? formatDateTime(scheduledAt, locale) : '';

  // The API only accepts a visit inside the service's own areas, so offer those instead of free text.
  const areas = useMemo(() => service?.serviceAreas ?? [], [service]);
  const areaGovernorates = useMemo(
    () => [...new Set(areas.map((area) => area.governorate).filter(Boolean))],
    [areas],
  );
  const areaCities = useMemo(() => {
    const forGov = areas.filter((area) => !address.governorate || area.governorate === address.governorate);
    return [...new Set(forGov.map((area) => area.city).filter(Boolean))];
  }, [areas, address.governorate]);
  const governorateOptions = areaGovernorates.map((value) => ({ value, label: value }));
  const cityOptions = areaCities.map((value) => ({ value, label: value }));

  // Booking needs a complete profile plus verified identity (or approved documents); the API says which.
  const notEligible = Boolean(profile) && profile.bookingEligible === false;

  if (!serviceId) {
    return (
      <EmptyState
        title={t('missingService')}
        body={t('missingServiceBody')}
        action={
          <Link
            href={CATALOG_ROUTES.services}
            className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
          >
            {tc('browseServices')}
          </Link>
        }
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (isError || !service) {
    return (
      <EmptyState
        title={tp('service.notFound')}
        body={tp('service.notFoundBody')}
        action={
          <Button variant="secondary" size="md" onClick={() => refetch()}>
            {tc('retry')}
          </Button>
        }
      />
    );
  }

  if (done) {
    return (
      <SectionCard className="mx-auto max-w-xl text-center">
        <div className="flex flex-col items-center gap-3 py-4">
          <span className={cn('flex size-12 items-center justify-center rounded-full', tokens.fillSuccessSoft, tokens.textSuccess)}>
            <CircleCheck aria-hidden="true" className="size-6" strokeWidth={1.75} />
          </span>
          <h1 className={cn('text-xl leading-7 font-semibold', tokens.text)}>{t('successTitle')}</h1>
          <p className={cn('text-sm leading-6', tokens.textSecondary)}>{t('successBody')}</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Link
              href={PATIENT_ROUTES.bookings}
              className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.primaryButton, tokens.focusRing)}
            >
              {t('successCta')}
            </Link>
            <Link
              href={CATALOG_ROUTES.services}
              className={cn('inline-flex h-10 items-center rounded-lg px-3.5 text-sm font-semibold', tokens.secondaryButton, tokens.focusRing)}
            >
              {tc('browseServices')}
            </Link>
          </div>
        </div>
      </SectionCard>
    );
  }

  const next = () => {
    setFormError(null);
    if (step === 0) {
      if (!scheduledAt || new Date(scheduledAt).getTime() <= Date.now()) {
        setFormError(te('tooSoon'));
        return;
      }
    }
    if (step === 1 && (!address.governorate.trim() || !address.city.trim() || !address.street.trim())) {
      setFormError(te('addressRequired'));
      return;
    }
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const submit = () => {
    setFormError(null);
    if (!scheduledAt) {
      setFormError(te('tooSoon'));
      setStep(0);
      return;
    }
    create.mutate({
      serviceId,
      scheduledAt,
      address: {
        governorate: address.governorate.trim(),
        city: address.city.trim(),
        street: address.street.trim(),
        ...(address.buildingNumber.trim() ? { buildingNumber: address.buildingNumber.trim() } : {}),
        ...(address.apartmentNumber.trim() ? { apartmentNumber: address.apartmentNumber.trim() } : {}),
        ...(address.locationNotes.trim() ? { locationNotes: address.locationNotes.trim() } : {}),
      },
      patientNotes: patientNotes.trim() || undefined,
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Link href={CATALOG_ROUTES.services} className={cn('inline-flex items-center gap-1.5 text-sm', tokens.textSecondary)}>
          <ArrowRight aria-hidden="true" className="size-4 rotate-180 rtl:rotate-0" />
          {tc('browseServices')}
        </Link>
        <h1 className={cn('text-xl leading-7 font-semibold sm:text-2xl', tokens.text)}>{t('title')}</h1>
        <p className={cn('text-sm', tokens.textSecondary)}>
          {t('subtitle', { service: service.title, provider: service.provider?.fullName || tc('none') })}
        </p>
      </header>

      <ol className="flex flex-wrap items-center gap-2">
        {STEPS.map((key, index) => (
          <li key={key} className="flex items-center gap-2">
            <span
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-xs font-semibold',
                index <= step ? cn(tokens.fillBrand, tokens.textOnBrand) : cn(tokens.surfaceAlt, tokens.textMuted),
              )}
            >
              {index + 1}
            </span>
            <span className={cn('text-sm', index <= step ? tokens.text : tokens.textMuted)}>{t(key)}</span>
          </li>
        ))}
      </ol>

      {notEligible ? (
        <Alert
          tone="warning"
          action={
            <span className="flex flex-wrap gap-x-4 gap-y-1">
              <Link href={PATIENT_ROUTES.profile} className={cn('text-sm font-semibold underline', tokens.text)}>
                {t('completeProfile')}
              </Link>
              <Link href={PATIENT_ROUTES.verification} className={cn('text-sm font-semibold underline', tokens.text)}>
                {tp('verification.openLink')}
              </Link>
            </span>
          }
        >
          {t('notEligibleBody')}
        </Alert>
      ) : null}

      {formError ? <Alert tone="error">{formError}</Alert> : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <SectionCard>
          {step === 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="booking-date" label={t('date')}>
                {(props) => (
                  <Input
                    {...props}
                    type="date"
                    min={todayInputValue()}
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                  />
                )}
              </Field>
              <Field id="booking-time" label={t('time')} hint={t('timeHint')}>
                {(props) => <Input {...props} type="time" value={time} onChange={(event) => setTime(event.target.value)} />}
              </Field>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="grid gap-4">
              <p className={cn('text-sm', tokens.textSecondary)}>{t('addressHint')}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="booking-governorate" label={tp('common.governorate')}>
                  {(props) =>
                    governorateOptions.length > 0 ? (
                      <Select
                        {...props}
                        value={address.governorate}
                        options={governorateOptions}
                        placeholder={tp('common.governorate')}
                        onChange={(event) =>
                          setAddress((current) => ({ ...current, governorate: event.target.value, city: '' }))
                        }
                      />
                    ) : (
                      <Input
                        {...props}
                        value={address.governorate}
                        onChange={(event) => setAddress({ ...address, governorate: event.target.value })}
                      />
                    )
                  }
                </Field>
                <Field id="booking-city" label={tp('common.city')}>
                  {(props) =>
                    cityOptions.length > 0 ? (
                      <Select
                        {...props}
                        value={address.city}
                        options={cityOptions}
                        placeholder={tp('common.city')}
                        onChange={(event) => setAddress((current) => ({ ...current, city: event.target.value }))}
                      />
                    ) : (
                      <Input
                        {...props}
                        value={address.city}
                        onChange={(event) => setAddress({ ...address, city: event.target.value })}
                      />
                    )
                  }
                </Field>
              </div>
              <Field id="booking-street" label={tp('common.street')}>
                {(props) => (
                  <Input {...props} value={address.street} onChange={(event) => setAddress({ ...address, street: event.target.value })} />
                )}
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="booking-building" label={`${t('buildingNumber')} (${tc('optional')})`}>
                  {(props) => (
                    <Input
                      {...props}
                      value={address.buildingNumber}
                      onChange={(event) => setAddress({ ...address, buildingNumber: event.target.value })}
                    />
                  )}
                </Field>
                <Field id="booking-apartment" label={`${t('apartmentNumber')} (${tc('optional')})`}>
                  {(props) => (
                    <Input
                      {...props}
                      value={address.apartmentNumber}
                      onChange={(event) => setAddress({ ...address, apartmentNumber: event.target.value })}
                    />
                  )}
                </Field>
              </div>
              <Field id="booking-landmark" label={`${t('locationNotes')} (${tc('optional')})`}>
                {(props) => (
                  <Input
                    {...props}
                    value={address.locationNotes}
                    onChange={(event) => setAddress({ ...address, locationNotes: event.target.value })}
                  />
                )}
              </Field>
              <Field id="booking-notes" label={`${t('notes')} (${tc('optional')})`} hint={t('notesHint')}>
                {(props) => (
                  <Textarea {...props} rows={3} value={patientNotes} onChange={(event) => setPatientNotes(event.target.value)} />
                )}
              </Field>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="flex flex-col gap-3">
              <h2 className={cn('text-base font-semibold', tokens.text)}>{t('reviewTitle')}</h2>
              <dl className="flex flex-col gap-3 text-sm">
                {[
                  [t('reviewService'), service.title],
                  [t('reviewProvider'), service.provider?.fullName || tc('none')],
                  [t('reviewWhen'), whenLabel],
                  [
                    t('reviewAddress'),
                    [address.street, address.city, address.governorate].filter(Boolean).join(', '),
                  ],
                  [t('reviewPrice'), formatMoney(service.price, service.currency, locale)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-3">
                    <dt className={tokens.textMuted}>{label}</dt>
                    <dd className={cn('max-w-[60%] text-end font-medium', tokens.text)}>{value}</dd>
                  </div>
                ))}
              </dl>
              {patientNotes.trim() ? (
                <div className={cn('rounded-lg p-3 text-sm', tokens.surfaceAlt)}>
                  <p className={cn('mb-1 text-xs', tokens.textMuted)}>{t('notes')}</p>
                  <p className={cn('whitespace-pre-line', tokens.textSecondary)}>{patientNotes}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className={cn('mt-5 flex items-center justify-between gap-3 border-t pt-4', tokens.border)}>
            <Button
              variant="ghost"
              size="md"
              disabled={step === 0}
              onClick={() => {
                setFormError(null);
                setStep((current) => Math.max(0, current - 1));
              }}
            >
              {tc('previous')}
            </Button>
            {step < STEPS.length - 1 ? (
              <Button size="md" onClick={next}>
                {tc('next')}
              </Button>
            ) : (
              <Button size="md" loading={create.isPending} onClick={submit}>
                {create.isPending ? t('submitting') : t('submit')}
              </Button>
            )}
          </div>
        </SectionCard>

        <aside className={cn('h-fit rounded-2xl border p-5', tokens.surface, tokens.border)}>
          <h2 className={cn('mb-3 flex items-center gap-2 text-sm font-semibold', tokens.text)}>
            <CalendarCheck2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {service.title}
          </h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className={tokens.textMuted}>{tp('common.duration')}</dt>
              <dd className={tokens.text}>{formatDuration(service.durationMinutes, locale) || tc('none')}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className={tokens.textMuted}>{tp('common.price')}</dt>
              <dd className={cn('font-semibold', tokens.text)}>{formatMoney(service.price, service.currency, locale)}</dd>
            </div>
            {whenLabel ? (
              <div className="flex justify-between gap-2">
                <dt className={tokens.textMuted}>{tp('common.scheduledFor')}</dt>
                <dd className={cn('text-end', tokens.text)}>{whenLabel}</dd>
              </div>
            ) : null}
          </dl>
        </aside>
      </div>
    </div>
  );
}
