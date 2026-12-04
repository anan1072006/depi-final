/**
 * THE ONLY FILE THAT KNOWS THE CLIENT API ROUTES FOR THE PATIENT AREA.
 * Paths are relative to CLIENT_API_URL (e.g. http://localhost:5000/api). The browser reaches them through
 * the same-origin /api/v1 rewrite, so session cookies travel with every call.
 *
 * Source of truth: apps/client/api/src/app.js + src/routes/*.js.
 *   catalog.routes.js        /api/catalog
 *   service.routes.js        /api/services
 *   serviceRequest.routes.js /api/service-requests   (a visit booked on one published service)
 *   request.routes.js        /api/requests           (an open care request answered with offers)
 *   booking.routes.js        /api/bookings           (a confirmed booking; created when an offer is accepted)
 *   patient.routes.js        /api/patient
 *   notification.routes.js   /api/notifications
 *   publicProvider.routes.js /api/providers
 */
export const PATIENT_ENDPOINTS = {
  // Catalog — public
  professions: { method: 'GET', path: () => '/catalog/professions' },
  serviceTypes: { method: 'GET', path: () => '/catalog/service-types' },
  categories: { method: 'GET', path: () => '/services/categories' },
  discover: { method: 'GET', path: () => '/services/discover' },
  service: { method: 'GET', path: (id) => `/services/${id}` },
  publicProvider: { method: 'GET', path: (id) => `/providers/${id}` },

  // Visits — a request for one of a provider's published services (provider accepts, then runs it)
  createVisit: { method: 'POST', path: () => '/service-requests' },
  visits: { method: 'GET', path: () => '/service-requests/my-requests' },
  visit: { method: 'GET', path: (id) => `/service-requests/${id}` },
  cancelVisit: { method: 'POST', path: (id) => `/service-requests/${id}/cancel` },

  // Open care requests — providers answer with offers, the patient accepts one
  createRequest: { method: 'POST', path: () => '/requests' },
  requests: { method: 'GET', path: () => '/requests' },
  request: { method: 'GET', path: (id) => `/requests/${id}` },
  cancelRequest: { method: 'PATCH', path: (id) => `/requests/${id}/cancel` },
  acceptOffer: { method: 'POST', path: (id, offerId) => `/requests/${id}/offers/${offerId}/accept` },

  // Bookings created from an accepted offer
  bookings: { method: 'GET', path: () => '/bookings' },
  booking: { method: 'GET', path: (id) => `/bookings/${id}` },
  cancelBooking: { method: 'PATCH', path: (id) => `/bookings/${id}/cancel` },
  answerTimeProposal: { method: 'PATCH', path: (id) => `/bookings/${id}/time-proposal` },

  // Patient profile and identity
  profile: { method: 'GET', path: () => '/patient/profile' },
  updateProfile: { method: 'PATCH', path: () => '/patient/profile' },
  verification: { method: 'GET', path: () => '/patient/verification' },
  submitVerification: { method: 'POST', path: () => '/patient/verification' },
  // Shared document and upload routes (the same ones the provider documents screen uses).
  requirements: { method: 'GET', path: () => '/documents/requirements' },
  uploadDocument: { method: 'POST', path: () => '/documents/upload' },
  uploadFile: { method: 'POST', path: () => '/uploads' },

  // Notifications
  notifications: { method: 'GET', path: () => '/notifications' },
  readNotification: { method: 'PATCH', path: (id) => `/notifications/${id}/read` },
  readAllNotifications: { method: 'PATCH', path: () => '/notifications/read-all' },
};

/** Query string helper for the endpoints that take filters. */
export function withQuery(path, query = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
