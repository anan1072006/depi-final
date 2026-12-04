import { DAY, HOUR, demoIso } from '@/lib/demo';

// Sample records for the patient screens (labelled "Sample data" on screen). Same shapes the
// API adapters produce. Ids start with "demo-", so no action on them ever reaches the backend (see lib/demo.js).

const T = {
  ar: {
    wound: 'تغيير ضماد جرح في المنزل',
    physio: 'علاج طبيعي بعد الجراحة',
    iv: 'محاليل وريدية في المنزل',
    nadia: 'ممرضة نادية السيد',
    karim: 'د. كريم منصور',
    mona: 'ممرضة منى عبد الرحمن',
    bio: 'خبرة سنين في الرعاية المنزلية.',
    cairo: 'القاهرة',
    maadi: 'المعادي',
    nasr: 'مدينة نصر',
    street: 'شارع 9',
    nursing: 'تمريض',
    physioProf: 'علاج طبيعي',
    woundCat: 'رعاية الجروح',
    reqWound: 'محتاجة ممرضة تغير على الجرح بعد العملية يوم بعد يوم.',
    reqPhysio: 'جلسات علاج طبيعي لكتف بعد كسر قديم.',
    offerMsg: 'أقدر أجيلك في الموعد ده ومعايا كل المستلزمات.',
    onWay: 'مقدم الرعاية في الطريق إليك',
    confirmed: 'تم تأكيد الحجز',
    offer: 'مقدم رعاية أرسل لك عرضًا',
    created: 'تم إنشاء طلب رعاية جديد',
    patient1: 'سارة أحمد',
    patient2: 'محمود علي',
    cond: 'سكر',
    allergy: 'بنسلين',
    note: 'بتاخد الدوا الساعة ٩ الصبح.',
  },
  en: {
    wound: 'Home wound dressing',
    physio: 'Post-surgery physiotherapy',
    iv: 'IV infusion at home',
    nadia: 'Nurse Nadia El-Sayed',
    karim: 'Dr. Karim Mansour',
    mona: 'Nurse Mona Abdelrahman',
    bio: 'Years of experience in home care.',
    cairo: 'Cairo',
    maadi: 'Maadi',
    nasr: 'Nasr City',
    street: '9 Street',
    nursing: 'Nursing',
    physioProf: 'Physiotherapy',
    woundCat: 'Wound care',
    reqWound: 'I need a nurse to change my dressing after surgery every day.',
    reqPhysio: 'Physiotherapy sessions for a shoulder after an old fracture.',
    offerMsg: 'I can come at this time and bring all supplies.',
    onWay: 'Your provider is on the way',
    confirmed: 'Booking confirmed',
    offer: 'A provider sent you an offer',
    created: 'New care request created',
    patient1: 'Sara Ahmed',
    patient2: 'Mahmoud Ali',
    cond: 'Diabetes',
    allergy: 'Penicillin',
    note: 'Takes medication at 9 AM.',
  },
};
const tx = (locale) => T[locale === 'ar' ? 'ar' : 'en'];

const providerOf = (x, n) => {
  const list = [
    { id: 'demo-p1', fullName: x.nadia, photoUrl: null, bio: x.bio, yearsOfExperience: 8, ratingAvg: 4.9, ratingCount: 42, isApproved: true, serviceArea: [] },
    { id: 'demo-p2', fullName: x.karim, photoUrl: null, bio: x.bio, yearsOfExperience: 11, ratingAvg: 4.8, ratingCount: 31, isApproved: true, serviceArea: [] },
    { id: 'demo-p3', fullName: x.mona, photoUrl: null, bio: x.bio, yearsOfExperience: 6, ratingAvg: 4.7, ratingCount: 19, isApproved: true, serviceArea: [] },
  ];
  return list[n];
};

const address = (x) => ({ governorate: x.cairo, city: x.maadi, street: x.street });

// ---------- patient: requests and offers ----------
function requests(x) {
  return [
    {
      id: 'demo-r1', status: 'open', description: x.reqWound, catalog: { id: 'demo-c1', name: x.wound }, address: address(x),
      preferredTime: { from: demoIso(2 * DAY), to: demoIso(2 * DAY + 3 * HOUR) }, budget: 400,
      expiresAt: demoIso(5 * DAY), createdAt: demoIso(-2 * DAY), offersCount: 2, assignedOfferId: null, assignedBookingId: null, cancellationReason: '',
    },
    {
      id: 'demo-r2', status: 'open', description: x.reqPhysio, catalog: { id: 'demo-c2', name: x.physio }, address: { ...address(x), city: x.nasr },
      preferredTime: { from: demoIso(4 * DAY), to: demoIso(4 * DAY + 2 * HOUR) }, budget: 600,
      expiresAt: demoIso(6 * DAY), createdAt: demoIso(-3 * DAY), offersCount: 1, assignedOfferId: null, assignedBookingId: null, cancellationReason: '',
    },
  ];
}

export function demoRequests(locale) {
  return { items: requests(tx(locale)), pagination: null };
}

export function demoRequestDetail(locale, id) {
  const x = tx(locale);
  const request = requests(x).find((item) => item.id === id) ?? requests(x)[0];
  const offers =
    request.id === 'demo-r1'
      ? [
          { id: 'demo-o1', status: 'sent', price: 350, message: x.offerMsg, availableAt: demoIso(2 * DAY + HOUR), durationMinutes: 45, provider: providerOf(x, 0) },
          { id: 'demo-o2', status: 'sent', price: 380, message: x.offerMsg, availableAt: demoIso(2 * DAY + 2 * HOUR), durationMinutes: 45, provider: providerOf(x, 2) },
        ]
      : [{ id: 'demo-o3', status: 'sent', price: 550, message: x.offerMsg, availableAt: demoIso(4 * DAY + HOUR), durationMinutes: 60, provider: providerOf(x, 1) }];
  return { request, offers };
}

// ---------- patient: bookings ----------
function bookings(x) {
  const base = { kind: 'booking', currency: 'EGP', address: address(x), patientNotes: '', cancellationReason: '', rating: null, timeProposal: null };
  return [
    { ...base, id: 'demo-b1', rawStatus: 'confirmed', status: 'confirmed', scheduledAt: demoIso(DAY), createdAt: demoIso(-DAY), price: 350, title: x.wound, durationMinutes: 45, provider: providerOf(x, 0) },
    { ...base, id: 'demo-b2', rawStatus: 'completed', status: 'completed', scheduledAt: demoIso(-5 * DAY), createdAt: demoIso(-8 * DAY), price: 550, title: x.physio, durationMinutes: 60, provider: providerOf(x, 1) },
    { ...base, id: 'demo-b3', rawStatus: 'completed', status: 'completed', scheduledAt: demoIso(-12 * DAY), createdAt: demoIso(-15 * DAY), price: 400, title: x.iv, durationMinutes: 40, provider: providerOf(x, 2) },
  ];
}

export function demoBookings(locale) {
  return { items: bookings(tx(locale)), pagination: null };
}

export function demoBooking(locale, id) {
  return bookings(tx(locale)).find((item) => item.id === id) ?? null;
}

// ---------- patient: notifications ----------
export function demoNotifications(locale) {
  const x = tx(locale);
  return {
    unreadCount: 3,
    items: [
      { id: 'demo-n1', type: 'visit_on_the_way', title: x.onWay, body: '', referenceType: 'booking', referenceId: 'demo-b1', isRead: false, createdAt: demoIso(-5 * 60_000) },
      { id: 'demo-n2', type: 'booking_confirmed', title: x.confirmed, body: '', referenceType: 'booking', referenceId: 'demo-b1', isRead: false, createdAt: demoIso(-2 * HOUR) },
      { id: 'demo-n3', type: 'offer_received', title: x.offer, body: '', referenceType: 'request', referenceId: 'demo-r1', isRead: false, createdAt: demoIso(-26 * HOUR) },
      { id: 'demo-n4', type: 'request_created', title: x.created, body: '', referenceType: 'request', referenceId: 'demo-r1', isRead: true, createdAt: demoIso(-50 * HOUR) },
    ],
  };
}

// ---------- public catalog ----------
function services(x) {
  const area = [{ governorate: x.cairo, city: x.maadi }, { governorate: x.cairo, city: x.nasr }];
  const mk = (id, title, price, mins, prof, cat, p, rating) => ({
    id, title, description: x.bio, price, currency: 'EGP', durationMinutes: mins, serviceAreas: area,
    profession: { id: 'demo-pr', name: prof }, category: { id: 'demo-cat', name: cat },
    provider: providerOf(x, p), ratingAvg: rating, ratingCount: 20, publicationStatus: 'published',
  });
  return [
    mk('demo-s1', x.wound, 350, 45, x.nursing, x.woundCat, 0, 4.9),
    mk('demo-s2', x.physio, 550, 60, x.physioProf, x.physio, 1, 4.8),
    mk('demo-s3', x.iv, 400, 40, x.nursing, x.iv, 2, 4.7),
  ];
}

export function demoServices(locale) {
  return { items: services(tx(locale)), pagination: { total: 3, page: 1, pages: 1, limit: 20 } };
}

export function demoService(locale, id) {
  return services(tx(locale)).find((item) => item.id === id) ?? null;
}

export function demoPublicProvider(locale, id) {
  const x = tx(locale);
  const n = Number(String(id).replace(/\D/g, '')) - 1;
  const provider = providerOf(x, n >= 0 && n < 3 ? n : 0);
  return { provider, services: services(x).filter((item) => item.provider.id === provider.id) };
}
