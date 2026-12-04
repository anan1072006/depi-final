import { ApiError, apiRequest } from '@/lib/api/client';
import { assertNotDemo } from '@/lib/demo';
import * as adapt from './adapters';
import { uploadMultipart } from './upload';
import { PATIENT_ENDPOINTS as E, withQuery } from './patient-endpoints';

function call(endpoint, { params = [], body, query } = {}) {
  assertNotDemo(params); // sample records never reach the backend
  const path = endpoint.path(...params);
  return apiRequest(query ? withQuery(path, query) : path, {
    method: endpoint.method,
    body: body === undefined ? undefined : body,
  });
}

const notFoundToNull = (error) => {
  if (error instanceof ApiError && error.status === 404) return null;
  throw error;
};

/** Browser-side calls for the patient area (TanStack Query hooks use these). */
export const patientApi = {
  // ---------- Catalog ----------
  async professions() {
    // The catalog endpoints default to 20 rows; ask for enough to fill the filters.
    return adapt.adaptNamedList(await call(E.professions, { query: { limit: 100 } }));
  },
  async serviceTypes() {
    return adapt.adaptNamedList(await call(E.serviceTypes, { query: { limit: 100 } }));
  },
  async categories() {
    try {
      return adapt.adaptNamedList(await call(E.categories));
    } catch {
      return [];
    }
  },
  /** { items, pagination } — filters are the ones discoverServices() accepts. */
  async discover(query = {}) {
    const json = await call(E.discover, { query });
    return { items: adapt.adaptServices(json), pagination: adapt.adaptPagination(json) };
  },
  async service(id) {
    try {
      return adapt.adaptServiceResult(await call(E.service, { params: [id] }));
    } catch (error) {
      return notFoundToNull(error);
    }
  },
  async publicProvider(id) {
    try {
      const json = await call(E.publicProvider, { params: [id] });
      const data = adapt.unwrap(json);
      return {
        provider: adapt.adaptProviderSummary(data?.provider ?? data?.profile ?? data),
        services: adapt.adaptServices({ data: data?.services ?? [] }),
      };
    } catch (error) {
      return notFoundToNull(error);
    }
  },

  // ---------- Visits (service-requests) ----------
  async visits(query = {}) {
    const json = await call(E.visits, { query });
    return { items: adapt.adaptVisits(json), pagination: adapt.adaptPagination(json) };
  },
  async visit(id) {
    try {
      const data = adapt.unwrap(await call(E.visit, { params: [id] }));
      return adapt.adaptVisit(data?.request ?? data);
    } catch (error) {
      return notFoundToNull(error);
    }
  },
  async createVisit({ serviceId, scheduledAt, address, patientNotes }) {
    assertNotDemo(serviceId);
    return adapt.adaptVisit(
      adapt.unwrap(
        await call(E.createVisit, {
          body: { serviceId, scheduledAt, address, ...(patientNotes ? { patientNotes } : {}) },
        }),
      ),
    );
  },
  async cancelVisit(id, reason) {
    return adapt.adaptVisit(adapt.unwrap(await call(E.cancelVisit, { params: [id], body: { reason } })));
  },

  // ---------- Open care requests (marketplace) ----------
  async requests(query = {}) {
    const json = await call(E.requests, { query });
    return { items: adapt.adaptRequests(json), pagination: adapt.adaptPagination(json) };
  },
  async requestDetail(id) {
    try {
      return adapt.adaptRequestDetail(await call(E.request, { params: [id] }));
    } catch (error) {
      return notFoundToNull(error);
    }
  },
  async createRequest({ catalogId, description, address, preferredTime, budget }) {
    assertNotDemo(catalogId);
    return adapt.adaptRequest(
      adapt.unwrap(
        await call(E.createRequest, {
          body: {
            catalogId,
            description,
            address,
            preferredTime,
            ...(budget !== undefined && budget !== null && budget !== '' ? { budget: Number(budget) } : {}),
          },
        }),
      ),
    );
  },
  async cancelRequest(id, reason) {
    return adapt.adaptRequest(adapt.unwrap(await call(E.cancelRequest, { params: [id], body: { reason } })));
  },
  async acceptOffer(id, offerId) {
    const json = await call(E.acceptOffer, { params: [id, offerId] });
    const data = adapt.unwrap(json);
    return {
      request: adapt.adaptRequest(data?.request ?? data),
      booking: adapt.adaptBooking(data?.booking),
    };
  },

  // ---------- Bookings created from an accepted offer ----------
  async bookings(query = {}) {
    const json = await call(E.bookings, { query });
    return { items: adapt.adaptBookings(json), pagination: adapt.adaptPagination(json) };
  },
  async booking(id) {
    try {
      const json = await call(E.booking, { params: [id] });
      return adapt.adaptBooking(adapt.unwrap(json)?.booking ?? adapt.unwrap(json));
    } catch (error) {
      return notFoundToNull(error);
    }
  },
  /** action: 'accept' | 'decline' (the API also takes 'cancel', which the visit's own cancel button already covers). */
  async answerTimeProposal(id, action) {
    const data = adapt.unwrap(await call(E.answerTimeProposal, { params: [id], body: { action } }));
    return adapt.adaptBooking(data?.booking ?? data);
  },
  async cancelBooking(id, reason) {
    return adapt.adaptBooking(adapt.unwrap(await call(E.cancelBooking, { params: [id], body: { reason } })));
  },

  // ---------- Profile ----------
  async profile() {
    return adapt.adaptPatientProfile(await call(E.profile));
  },
  async updateProfile(values) {
    return adapt.adaptPatientProfile(await call(E.updateProfile, { body: values }));
  },
  async verification() {
    try {
      return adapt.unwrap(await call(E.verification));
    } catch (error) {
      return notFoundToNull(error);
    }
  },

  /** GET /documents/requirements → the patient's required documents with their status. */
  async requirements() {
    const data = adapt.unwrap(await call(E.requirements));
    return (data?.requirements ?? []).map((item) => ({
      type: item.documentType,
      required: item.required !== false,
      allowPdf: item.documentType !== 'profile_photo',
      status: item.status ?? 'missing',
      documentId: item.documentId ?? null,
      rejectionReason: item.rejectionReason ?? null,
      uploadedAt: item.uploadedAt ?? null,
      fileName: item.documents?.[0]?.originalFileName ?? null,
    }));
  },
  /** POST /documents/upload (multipart: documentType, replaceDocumentId?, file). */
  uploadDocument({ documentType, replaceDocumentId, file, onProgress }) {
    return uploadMultipart(
      E.uploadDocument.path(),
      { documentType, ...(replaceDocumentId ? { replaceDocumentId } : {}), file },
      { onProgress },
    );
  },
  /**
   * Identity check: POST /patient/verification takes two file URLs, and POST /uploads is the route that
   * turns a file into one. So: upload both files, then send the two returned fileUrl values.
   */
  async submitVerification({ idFile, selfieFile, onProgress }) {
    const [idUpload, selfieUpload] = [
      await uploadMultipart(E.uploadFile.path(), { file: idFile }, { onProgress: (p) => onProgress?.(Math.round(p / 2)) }),
      await uploadMultipart(E.uploadFile.path(), { file: selfieFile }, { onProgress: (p) => onProgress?.(50 + Math.round(p / 2)) }),
    ];
    const idDocumentUrl = idUpload?.data?.fileUrl;
    const selfieUrl = selfieUpload?.data?.fileUrl;
    if (!idDocumentUrl || !selfieUrl) throw new ApiError({ status: 500, code: 'UPLOAD_FAILED', message: 'Upload failed.' });
    return adapt.unwrap(await call(E.submitVerification, { body: { idDocumentUrl, selfieUrl } }));
  },

  // ---------- Notifications ----------
  async notifications(query = {}) {
    return adapt.adaptNotifications(await call(E.notifications, { query }));
  },
  readNotification(id) {
    return call(E.readNotification, { params: [id] });
  },
  readAllNotifications() {
    return call(E.readAllNotifications);
  },
};
