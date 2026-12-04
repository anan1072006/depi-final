import { getTranslations, setRequestLocale } from 'next-intl/server';
import { VerificationView } from '@/features/patient-verification/components/VerificationView';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'patient.verification' });
  return { title: t('title') };
}

export default async function PatientVerificationPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <VerificationView />;
}
