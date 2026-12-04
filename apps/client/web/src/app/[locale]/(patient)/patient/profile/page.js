import { setRequestLocale } from 'next-intl/server';
import { ProfileView } from '@/features/patient-profile/components/ProfileView';

export default async function PatientProfilePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ProfileView />;
}
