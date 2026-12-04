export const PATIENT_ROUTES = Object.freeze({
  home: '/patient/dashboard',
  dashboard: '/patient/dashboard',
  requests: '/patient/requests',
  newRequest: '/patient/requests/new',
  bookings: '/patient/bookings',
  newBooking: '/patient/bookings/new',
  profile: '/patient/profile',
  verification: '/patient/verification',
  notifications: '/patient/notifications',
  browse: '/services',
});

/** Public catalog, reachable without a session. */
export const CATALOG_ROUTES = Object.freeze({
  services: '/services',
});

export const requestRoute = (id) => `${PATIENT_ROUTES.requests}/${id}`;
export const bookingRoute = (id) => `${PATIENT_ROUTES.bookings}/${id}`;
export const serviceRoute = (id) => `${CATALOG_ROUTES.services}/${id}`;
export const bookServiceRoute = (id) => `${PATIENT_ROUTES.newBooking}?serviceId=${encodeURIComponent(id)}`;

/** Cookie that remembers the collapsed sidebar, read on the server so the first paint is right. */
export const SIDEBAR_COOKIE = 'tabibi-patient-sidebar';
