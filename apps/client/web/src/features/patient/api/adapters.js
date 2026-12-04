/**
 * Turns Client API responses into the shapes the patient UI uses. Tolerant on purpose (populated or raw ids,
 * `data.items` or `data`), so small backend differences don't break screens. Adapt here, not in components.
 */
export function unwrap(json) {
  return json?.data ?? json ?? null;
}

const idOf = (value) => (value && typeof value === 'object' ? (value._id ?? value.id ?? null) : (value ?? null));
const listFrom = (data, ...keys) => {
  if (Array.isArray(data)) return data;
  for (const key of keys) if (Array.isArray(data?.[key])) return data[key];
  return [];
};

export function adaptPagination(json) {
  const p = json?.pagination ?? json?.data?.pagination ?? null;
  if (!p) return null;
  return { total: p.total ?? 0, page: p.page ?? 1, pages: p.pages ?? 1, limit: p.limit ?? 20 };
}

function adaptNamed(raw) {
  if (!raw) return null;
  if (typeof raw !== 'object') return { id: raw, name: '' };
  return { id: idOf(raw), name: raw.name ?? raw.title ?? '' };
}

export function adaptNamedList(json) {
  return listFrom(unwrap(json), 'items', 'professions', 'categories', 'serviceTypes').map(adaptNamed).filter((item) => item?.id);
}

export function adaptProviderSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: idOf(raw),
    fullName: raw.fullName ?? raw.name ?? '',
    photoUrl: raw.photoUrl ?? null,
    bio: raw.bio ?? '',
    yearsOfExperience: raw.yearsOfExperience ?? 0,
    ratingAvg: raw.ratingAvg ?? 0,
    ratingCount: raw.ratingCount ?? 0,
    isApproved: raw.isApproved ?? true,
    serviceArea: raw.serviceArea ?? [],
  };
}

export function adaptService(raw) {
  if (!raw) return null;
  const provider = adaptProviderSummary(raw.providerId ?? raw.provider);
  return {
    id: idOf(raw),
    title: raw.title ?? '',
    description: raw.description ?? '',
    price: raw.price ?? null,
    currency: raw.currency ?? 'EGP',
    durationMinutes: raw.durationMinutes ?? null,
    serviceAreas: (raw.serviceAreas ?? []).map((area) => ({
      governorate: area.governorate ?? '',
      city: area.city ?? '',
    })),
    profession: adaptNamed(raw.professionId ?? raw.profession),
    category: adaptNamed(raw.categoryId ?? raw.category),
    provider,
    ratingAvg: raw.ratingAvg ?? provider?.ratingAvg ?? 0,
    ratingCount: raw.ratingCount ?? provider?.ratingCount ?? 0,
    publicationStatus: raw.publicationStatus ?? null,
  };
}

export function adaptServices(json) {
  return listFrom(unwrap(json), 'services', 'items').map(adaptService).filter((item) => item?.id);
}

export function adaptServiceResult(json) {
  const data = unwrap(json);
  return adaptService(data?.service ?? data);
}

/** GET /patient/profile → { profile, completeness, missingFields, identityStatus, bookingEligible } */
export function adaptPatientProfile(json) {
  const data = unwrap(json);
  const profile = data?.profile ?? data;
  if (!profile) return null;
  return {
    id: idOf(profile),
    fullName: profile.fullName ?? '',
    dateOfBirth: profile.dateOfBirth ?? null,
    gender: profile.gender ?? null,
    location: {
      governorate: profile.location?.governorate ?? '',
      city: profile.location?.city ?? '',
      address: profile.location?.address ?? '',
    },
    healthInfo: {
      conditions: profile.healthInfo?.conditions ?? [],
      allergies: profile.healthInfo?.allergies ?? [],
      notes: profile.healthInfo?.notes ?? '',
    },
    identityStatus: data?.identityStatus ?? profile.identityStatus ?? 'none',
    completeness: data?.completeness ?? 0,
    missingFields: data?.missingFields ?? [],
    bookingEligible: Boolean(data?.bookingEligible),
  };
}

/** A ServiceRequest: a visit booked on one published service. */
export function adaptVisit(raw) {
  if (!raw) return null;
  const service = raw.serviceId ?? raw.service ?? {};
  const provider = adaptProviderSummary(raw.providerId ?? raw.provider);
  const address = raw.address ?? raw.location ?? {};
  return {
    id: idOf(raw),
    kind: 'visit',
    status: raw.status ?? 'pending',
    scheduledAt: raw.scheduledAt ?? null,
    createdAt: raw.createdAt ?? null,
    price: raw.priceSnapshot ?? service.price ?? null,
    currency: raw.currencySnapshot ?? service.currency ?? 'EGP',
    title: service.title ?? raw.serviceTitleSnapshot ?? '',
    durationMinutes: service.durationMinutes ?? raw.serviceDurationMinutesSnapshot ?? null,
    serviceId: idOf(service),
    provider,
    address: {
      governorate: address.governorate ?? '',
      city: address.city ?? '',
      street: address.street ?? '',
      buildingNumber: address.buildingNumber ?? '',
      apartmentNumber: address.apartmentNumber ?? '',
      locationNotes: address.locationNotes ?? '',
    },
    patientNotes: raw.patientNotes ?? '',
    cancellationReason: raw.cancellationReason ?? raw.providerResponseReason ?? '',
    cancelledBy: raw.cancelledBy ?? null,
  };
}

export function adaptVisits(json) {
  return listFrom(unwrap(json), 'requests', 'serviceRequests', 'items').map(adaptVisit).filter((item) => item?.id);
}

/** A Booking: created when the patient accepts an offer on an open request. */
/** Booking.status → the visit vocabulary the patient UI already speaks. */
const BOOKING_STATUS = {
  pending_provider: 'pending',
  confirmed: 'confirmed',
  upcoming: 'confirmed',
  in_progress: 'in_progress',
  completed: 'completed',
  cancelled: 'cancelled',
  provider_rejected: 'rejected',
};

export function adaptBooking(raw) {
  if (!raw) return null;
  const service = raw.serviceId ?? raw.service ?? {};
  const provider = adaptProviderSummary(raw.providerId ?? raw.provider);
  return {
    id: idOf(raw),
    kind: 'booking',
    rawStatus: raw.status ?? '',
    status: BOOKING_STATUS[raw.status] ?? raw.status ?? '',
    scheduledAt: raw.scheduledAt ?? null,
    createdAt: raw.createdAt ?? null,
    price: raw.agreedPrice ?? raw.price ?? service.price ?? null,
    currency: raw.currency ?? service.currency ?? 'EGP',
    title: service.title ?? raw.serviceTitleSnapshot ?? '',
    durationMinutes: raw.durationMinutes ?? service.durationMinutes ?? null,
    provider,
    address: raw.address ?? {},
    patientNotes: raw.patientNotes ?? '',
    cancellationReason: raw.cancellationReason ?? '',
    rating: raw.rating ?? null,
    timeProposal:
      raw.timeProposalId && typeof raw.timeProposalId === 'object'
        ? {
            id: idOf(raw.timeProposalId),
            status: raw.timeProposalId.status ?? '',
            proposedScheduledAt: raw.timeProposalId.proposedScheduledAt ?? null,
            expiresAt: raw.timeProposalId.expiresAt ?? null,
          }
        : null,
  };
}

export function adaptBookings(json) {
  return listFrom(unwrap(json), 'bookings', 'items').map(adaptBooking).filter((item) => item?.id);
}

/** A PatientRequest: an open care request providers answer with offers. */
export function adaptRequest(raw) {
  if (!raw) return null;
  const catalog = raw.catalogId ?? raw.catalog ?? {};
  const address = raw.address ?? {};
  return {
    id: idOf(raw),
    status: raw.status ?? 'open',
    description: raw.description ?? '',
    catalog: { id: idOf(catalog), name: catalog.name ?? '' },
    address: {
      governorate: address.governorate ?? '',
      city: address.city ?? '',
      street: address.street ?? '',
    },
    preferredTime: { from: raw.preferredTime?.from ?? null, to: raw.preferredTime?.to ?? null },
    budget: raw.budget ?? null,
    expiresAt: raw.expiresAt ?? null,
    createdAt: raw.createdAt ?? null,
    offersCount: raw.offersCount ?? 0,
    assignedOfferId: idOf(raw.assignedOfferId),
    assignedBookingId: idOf(raw.assignedBookingId),
    cancellationReason: raw.cancellationReason ?? '',
  };
}

export function adaptRequests(json) {
  return listFrom(unwrap(json), 'requests', 'items').map(adaptRequest).filter((item) => item?.id);
}

export function adaptOffer(raw) {
  if (!raw) return null;
  const provider = adaptProviderSummary(raw.providerId ?? raw.provider);
  return {
    id: idOf(raw),
    status: raw.status ?? 'sent',
    price: raw.price ?? null,
    message: raw.message ?? '',
    availableAt: raw.availableAt ?? null,
    durationMinutes: raw.durationMinutes ?? null,
    provider,
  };
}

/** GET /requests/:id → { request, offers } */
export function adaptRequestDetail(json) {
  const data = unwrap(json);
  const request = adaptRequest(data?.request ?? data);
  if (!request) return null;
  return {
    request,
    offers: listFrom(data, 'offers')
      .map(adaptOffer)
      .filter((offer) => offer?.id && offer.status !== 'withdrawn'),
  };
}

/** GET /notifications → { data: [...], unreadCount } */
export function adaptNotifications(json) {
  const data = unwrap(json);
  const items = listFrom(data, 'notifications', 'items').map((raw) => ({
    id: idOf(raw),
    type: raw.type ?? '',
    title: raw.title ?? '',
    body: raw.body ?? '',
    isRead: Boolean(raw.isRead),
    createdAt: raw.createdAt ?? null,
    referenceType: raw.referenceType ?? null,
    referenceId: idOf(raw.referenceId),
  }));
  return { items, unreadCount: json?.unreadCount ?? data?.unreadCount ?? items.filter((item) => !item.isRead).length };
}
