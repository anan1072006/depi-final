/** Dates, money and durations for the patient area. One place, so every screen reads the same. */

const intlLocale = (locale) => (locale === 'ar' ? 'ar-EG' : 'en-GB');

export function formatDateTime(value, locale = 'ar') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatDate(value, locale = 'ar') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function formatTime(value, locale = 'ar') {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(intlLocale(locale), { hour: 'numeric', minute: '2-digit' }).format(date);
}

/** 350 → "350 EGP" (the API stores EGP; currencySnapshot may override). */
export function formatMoney(amount, currency = 'EGP', locale = 'ar') {
  if (amount === null || amount === undefined || amount === '') return '';
  const value = Number(amount);
  if (Number.isNaN(value)) return '';
  const number = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 2 }).format(value);
  return `${number} ${currency}`;
}

export function formatDuration(minutes, locale = 'ar') {
  const value = Number(minutes);
  if (!value) return '';
  if (value < 60) return locale === 'ar' ? `${value} دقيقة` : `${value} min`;
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  if (!rest) return locale === 'ar' ? `${hours} ساعة` : `${hours} h`;
  return locale === 'ar' ? `${hours} س ${rest} د` : `${hours} h ${rest} min`;
}

/** Local date + time inputs → the ISO string the API stores. */
export function toIso(dateValue, timeValue) {
  if (!dateValue) return null;
  const [hours, minutes] = (timeValue || '00:00').split(':').map(Number);
  const date = new Date(`${dateValue}T00:00:00`);
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function todayInputValue() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** The earliest a marketplace request may start: two hours from now (the API rejects sooner). */
export function earliestRequestInput() {
  const date = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
