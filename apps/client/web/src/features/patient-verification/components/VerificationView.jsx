'use client';

import { BadgeCheck, Clock, FileCheck2, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { tokens } from '@/components/ui/tokens';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { PageHeader } from '@/features/patient/components/PageHeader';
import { SectionCard } from '@/features/patient/components/SectionCard';
import { StatusBadge } from '@/features/patient/components/StatusBadge';
import { Skeleton } from '@/features/patient/components/common/states';
import { PATIENT_ROUTES } from '@/features/patient/constants/routes';
import { formatDate } from '@/features/patient/lib/format';
import { useDocumentRequirements, useSubmitVerification, useUploadDocument, useVerification } from '@/features/patient/hooks/useVerification';
import { usePatientProfile } from '@/features/patient/hooks/usePatientProfile';
import { acceptFor, checkFile } from '../lib/files';
import { FilePicker } from './FilePicker';
import { SelfieCapture } from './SelfieCapture';

const STATE_ICON = { none: ShieldQuestion, pending: Clock, verified: ShieldCheck, rejected: ShieldAlert };
const STATE_TONE = { none: 'inactive', pending: 'warning', verified: 'success', rejected: 'error' };
const STATE_RING = {
  none: 'bg-black/5 text-[#5B6B6C] dark:bg-white/10 dark:text-[#9DB0B1]',
  pending: 'bg-[#F2A65A]/20 text-[#B86A12] dark:text-[#F2A65A]',
  verified: 'bg-[#1F9D6B]/15 text-[#1F9D6B]',
  rejected: 'bg-[#D64545]/15 text-[#D64545]',
};
const DOC_TONE = { missing: 'inactive', pending_review: 'warning', approved: 'success', rejected: 'error' };

/** /patient/verification — identity check (ID + selfie) and the required documents, on the real API only. */
export function VerificationView() {
  const t = useTranslations('patient.verification');
  const tc = useTranslations('patient.common');
  const locale = useLocale();
  const profileQuery = usePatientProfile();
  const verificationQuery = useVerification();
  const requirementsQuery = useDocumentRequirements();

  if (profileQuery.isLoading || verificationQuery.isLoading || requirementsQuery.isLoading) {
    return (
      <>
        <PageHeader title={t('title')} subtitle={t('subtitle')} />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </>
    );
  }

  const profile = profileQuery.data;
  if (profileQuery.isError || verificationQuery.isError || requirementsQuery.isError || !profile) {
    const retry = () => {
      profileQuery.refetch();
      verificationQuery.refetch();
      requirementsQuery.refetch();
    };
    return (
      <>
        <PageHeader title={t('title')} subtitle={t('subtitle')} />
        <Alert tone="error" action={<Button variant="secondary" size="sm" onClick={retry}>{tc('retry')}</Button>}>
          {t('errors.load')}
        </Alert>
      </>
    );
  }

  const status = verificationQuery.data?.currentStatus ?? profile.identityStatus ?? 'none';
  const submissions = verificationQuery.data?.submissions ?? [];
  const requirements = requirementsQuery.data ?? [];
  const lastRejection = status === 'rejected' ? submissions.find((item) => item.status === 'rejected') : null;
  const Icon = STATE_ICON[status] ?? ShieldQuestion;

  return (
    <>
      <PageHeader
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          <Link href={PATIENT_ROUTES.profile} className={cn('text-sm font-medium', tokens.textBrand, tokens.focusRing)}>
            {t('back')}
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <SectionCard>
            <div className="flex items-start gap-4">
              <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-2xl', STATE_RING[status] ?? STATE_RING.none)}>
                <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <StatusBadge tone={STATE_TONE[status] ?? 'neutral'}>{t(`state.${status}`)}</StatusBadge>
                <p className={cn('mt-2 text-sm leading-6', tokens.textSecondary)}>{t(`stateBody.${status}`)}</p>
                {lastRejection?.rejectionReason ? (
                  <p className={cn('mt-1 text-sm leading-6 font-medium', tokens.textError)} dir="auto">
                    {t('history.reason', { reason: lastRejection.rejectionReason })}
                  </p>
                ) : null}
              </div>
            </div>
          </SectionCard>

          <IdentityCheck profile={profile} status={status} />
          <DocumentsCard requirements={requirements} />
        </div>

        <aside className="flex flex-col gap-5">
          <SectionCard title={t('eligibility.title')}>
            <p className={cn('flex items-center gap-2 text-sm font-medium', profile.bookingEligible ? tokens.textSuccess : tokens.textMuted)}>
              <BadgeCheck aria-hidden="true" className="size-4" strokeWidth={1.75} />
              {profile.bookingEligible ? t('eligibility.yes') : t('eligibility.no')}
            </p>
            <p className={cn('mt-2 text-sm leading-6', tokens.textSecondary)}>{t('eligibility.rule')}</p>
            {profile.missingFields?.length ? (
              <p className={cn('mt-3 text-sm leading-6', tokens.textWarning)}>
                {t('eligibility.profileMissing', { fields: profile.missingFields.join('، ') })}{' '}
                <Link href={PATIENT_ROUTES.profile} className="font-semibold underline">
                  {t('eligibility.completeProfile')}
                </Link>
              </p>
            ) : null}
          </SectionCard>

          <SectionCard title={t('history.title')}>
            {submissions.length === 0 ? (
              <p className={cn('text-sm', tokens.textMuted)}>{t('history.empty')}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {submissions.map((item) => (
                  <li key={item.id ?? item._id ?? item.submittedAt} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn('text-sm', tokens.textSecondary)}>{t('history.submittedAt', { date: formatDate(item.submittedAt, locale) })}</span>
                      <StatusBadge tone={STATE_TONE[item.status] ?? 'neutral'}>{t(`subStatus.${item.status}`)}</StatusBadge>
                    </div>
                    {item.rejectionReason ? (
                      <p className={cn('text-xs leading-5', tokens.textError)} dir="auto">{t('history.reason', { reason: item.rejectionReason })}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </aside>
      </div>
    </>
  );
}

/** ID photo + selfie → POST /uploads (twice) → POST /patient/verification. */
function IdentityCheck({ profile, status }) {
  const t = useTranslations('patient.verification');
  const [idFile, setIdFile] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const submit = useSubmitVerification({
    onSuccess: () => {
      setIdFile(null);
      setSelfie(null);
      setError(null);
      toast.success(t('id.sent'));
    },
    onError: (err) => {
      if (err?.code === 'ALREADY_VERIFIED') setError(t('errors.alreadyVerified'));
      else if (err?.code === 'PENDING_EXISTS') setError(t('errors.pendingExists'));
      else if (err?.code === 'PROFILE_INCOMPLETE') setError(t('errors.profileIncomplete'));
      else setError(t('errors.upload'));
    },
  });

  const profileReady = Boolean(profile.fullName && profile.dateOfBirth);
  const locked = status === 'pending' || status === 'verified';
  const options = { allowPdf: false };

  const pick = (setter) => (file) => {
    const problem = checkFile(file, options);
    if (problem) {
      setError(t(`errors.${problem}`, { pdf: '' }));
      return;
    }
    setError(null);
    setter(file);
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (!idFile || !selfie) {
      setError(t('id.bothRequired'));
      return;
    }
    setError(null);
    setProgress(0);
    submit.mutate({ idFile, selfieFile: selfie, onProgress: setProgress });
  };

  return (
    <SectionCard title={t('id.title')}>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <p className={cn('text-sm leading-6', tokens.textSecondary)}>{t('id.subtitle')}</p>
        {locked ? <Alert tone={status === 'verified' ? 'success' : 'info'}>{t(`id.locked.${status}`)}</Alert> : null}
        {!locked && !profileReady ? (
          <Alert
            tone="warning"
            action={
              <Link href={PATIENT_ROUTES.profile} className={cn('text-sm font-semibold underline', tokens.text)}>
                {t('eligibility.completeProfile')}
              </Link>
            }
          >
            {t('id.needProfile')}
          </Alert>
        ) : null}
        {error ? <Alert tone="error">{error}</Alert> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className={cn('flex flex-col gap-2 rounded-xl border p-3.5', tokens.border)}>
            <span className={cn('text-sm font-semibold', tokens.text)}>{t('id.idDoc')}</span>
            <FilePicker
              label={t('id.idDoc')}
              file={idFile}
              accept={acceptFor(options)}
              onPick={pick(setIdFile)}
              chooseLabel={t('id.choose')}
              changeLabel={t('id.change')}
              disabled={locked || !profileReady || submit.isPending}
            />
          </div>
          <div className={cn('flex flex-col gap-2 rounded-xl border p-3.5', tokens.border)}>
            <span className={cn('text-sm font-semibold', tokens.text)}>{t('id.selfie')}</span>
            <p className={cn('text-xs leading-5', tokens.textMuted)}>{t('selfie.hint')}</p>
            <SelfieCapture
              file={selfie}
              onChange={setSelfie}
              onError={(problem) => setError(problem ? t(`errors.${problem}`, { pdf: '' }) : null)}
              disabled={locked || !profileReady || submit.isPending}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          {submit.isPending ? <span className={cn('text-xs', tokens.textMuted)}>{progress}%</span> : null}
          <Button type="submit" size="md" className="w-auto" loading={submit.isPending} disabled={locked || !profileReady || !idFile || !selfie}>
            {submit.isPending ? t('id.submitting') : t('id.submit')}
          </Button>
        </div>
      </form>
    </SectionCard>
  );
}

/** The patient's required documents from GET /documents/requirements, each uploaded with POST /documents/upload. */
function DocumentsCard({ requirements }) {
  const t = useTranslations('patient.verification');
  const [active, setActive] = useState(null);
  const [errors, setErrors] = useState({});
  const [progress, setProgress] = useState(0);
  const upload = useUploadDocument({
    onSuccess: () => toast.success(t('docs.uploaded')),
  });

  const setError = (type, message) => setErrors((current) => ({ ...current, [type]: message }));

  const onPick = (item) => (file) => {
    const problem = checkFile(file, { allowPdf: item.allowPdf });
    if (problem) {
      setError(item.type, t(`errors.${problem}`, { pdf: item.allowPdf ? ', PDF' : '' }));
      return;
    }
    setError(item.type, null);
    setActive(item.type);
    setProgress(0);
    upload.mutate(
      { documentType: item.type, replaceDocumentId: item.documentId, file, onProgress: setProgress },
      {
        onError: () => setError(item.type, t('errors.upload')),
        onSettled: () => setActive(null),
      },
    );
  };

  const pdfAny = requirements.some((item) => item.allowPdf);
  return (
    <SectionCard title={t('docs.title')}>
      <p className={cn('mb-4 text-sm leading-6', tokens.textSecondary)}>{t('docs.subtitle', { pdf: pdfAny ? t('docs.pdfNote') : '' })}</p>
      {requirements.length === 0 ? (
        <p className={cn('text-sm', tokens.textMuted)}>{t('docs.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {requirements.map((item) => {
            const busy = active === item.type && upload.isPending;
            return (
              <li key={item.type} className={cn('flex flex-col gap-2 rounded-xl border p-3.5', tokens.border)}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={cn('flex items-center gap-2 text-sm font-semibold', tokens.text)}>
                    <FileCheck2 aria-hidden="true" className={cn('size-4', tokens.textMuted)} strokeWidth={1.75} />
                    {t(`docType.${item.type}`)}
                  </span>
                  <StatusBadge tone={DOC_TONE[item.status] ?? 'neutral'}>{t(`docStatus.${item.status}`)}</StatusBadge>
                </div>
                {item.fileName ? <p className={cn('truncate text-xs', tokens.textMuted)} dir="auto">{t('docs.file', { name: item.fileName })}</p> : null}
                {item.status === 'rejected' && item.rejectionReason ? (
                  <p className={cn('text-xs leading-5', tokens.textError)} dir="auto">{t('docs.reason', { reason: item.rejectionReason })}</p>
                ) : null}
                {errors[item.type] ? <p className={cn('text-xs leading-5', tokens.textError)}>{errors[item.type]}</p> : null}
                {item.status !== 'approved' ? (
                  <div className="flex items-center gap-3">
                    <FilePicker
                      label={t(`docType.${item.type}`)}
                      file={null}
                      accept={acceptFor(item)}
                      onPick={onPick(item)}
                      chooseLabel={item.status === 'missing' ? t('docs.upload') : t('docs.replace')}
                      changeLabel={t('docs.replace')}
                      disabled={upload.isPending}
                      loading={busy}
                      variant={item.status === 'missing' || item.status === 'rejected' ? 'primary' : 'secondary'}
                    />
                    {busy ? <span className={cn('text-xs', tokens.textMuted)}>{t('docs.uploading')} {progress}%</span> : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
