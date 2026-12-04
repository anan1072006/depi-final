import { setRequestLocale } from 'next-intl/server';
import { VisitsView } from '@/features/bookings/components/VisitsView';

export default async function PatientBookingsPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <VisitsView />;
}
