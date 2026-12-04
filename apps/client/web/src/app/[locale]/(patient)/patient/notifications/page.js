import { setRequestLocale } from 'next-intl/server';
import { NotificationsView } from '@/features/notifications/components/NotificationsView';

export default async function PatientNotificationsPage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NotificationsView />;
}
