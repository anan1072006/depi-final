/** PatientRequest.status — the open marketplace request a provider answers with an offer. */
export const REQUEST_STATUS = Object.freeze({
  OPEN: 'open',
  ASSIGNED: 'assigned',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
});

/** ServiceRequest.status — a visit booked on one of a provider's published services. */
export const VISIT_STATUS = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
});

/** A visit still waiting on the provider, then the ones on the calendar, then the history. */
export const UPCOMING_VISIT_STATUSES = Object.freeze([VISIT_STATUS.PENDING, VISIT_STATUS.ACCEPTED, VISIT_STATUS.CONFIRMED]);
export const ACTIVE_VISIT_STATUSES = Object.freeze([VISIT_STATUS.IN_PROGRESS]);
export const PAST_VISIT_STATUSES = Object.freeze([VISIT_STATUS.COMPLETED, VISIT_STATUS.REJECTED, VISIT_STATUS.CANCELLED]);

/** Offer.status — a provider's answer to an open request. */
export const OFFER_STATUS = Object.freeze({
  SENT: 'sent',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
  LOCKED: 'locked',
});

export const OFFER_TONE = Object.freeze({
  sent: 'warning',
  accepted: 'success',
  rejected: 'error',
  withdrawn: 'inactive',
  locked: 'info',
});

export const REQUEST_TONE = Object.freeze({
  open: 'warning',
  assigned: 'success',
  cancelled: 'inactive',
  expired: 'inactive',
});

export const VISIT_TONE = Object.freeze({
  pending: 'warning',
  accepted: 'info',
  confirmed: 'success',
  in_progress: 'info',
  completed: 'success',
  rejected: 'error',
  cancelled: 'inactive',
});

export function visitGroup(status) {
  if (UPCOMING_VISIT_STATUSES.includes(status)) return 'upcoming';
  if (ACTIVE_VISIT_STATUSES.includes(status)) return 'active';
  return 'past';
}

/** Booking.status (an accepted offer), the raw API names the dashboard counts. */
export const BOOKING_STATUS = Object.freeze({
  CONFIRMED: 'confirmed',
  UPCOMING: 'upcoming',
  COMPLETED: 'completed',
});
export const UPCOMING_BOOKING_STATUSES = new Set([BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.UPCOMING]);
