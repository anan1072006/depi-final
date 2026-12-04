import { setRequestLocale } from 'next-intl/server';
import { BookingWizard } from '@/features/bookings/components/BookingWizard';

export default async function NewBookingPage({ params, searchParams }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  return <BookingWizard serviceId={typeof query?.serviceId === 'string' ? query.serviceId : ''} />;
}
