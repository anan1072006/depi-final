import { setRequestLocale } from 'next-intl/server';
import { VisitDetailView } from '@/features/bookings/components/VisitDetailView';

export default async function BookingDetailPage({ params }) {
  const { locale, bookingId } = await params;
  setRequestLocale(locale);
  return <VisitDetailView bookingId={bookingId} />;
}
