/** Maps an ApiError (or any thrown value) to the `patient.errors.*` key that explains it. */
export function errorKey(error) {
  if (!error) return 'generic';
  if (error.code === 'PROFILE_INCOMPLETE') return 'profileIncomplete';
  if (error.code === 'TOO_SOON') return 'tooSoon';
  if (error.code === 'PROFILE_LOCKED') return 'profileLocked';
  if (error.code === 'UNDER_MINIMUM_AGE') return 'underAge';
  if (error.code === 'INSUFFICIENT_BALANCE') return 'offerUnavailable';
  if (error.code === 'OFFER_LOCKED') return 'offerLocked';
  if (error.code === 'DEMO_ITEM') return 'demoItem';
  if (error.code === 'PROPOSAL_EXPIRED') return 'proposalExpired';
  switch (error.status) {
    case 0:
      return 'network';
    case 401:
      return 'unauthorized';
    case 403:
      return 'forbidden';
    case 404:
      return 'notFound';
    case 409:
      return 'slotTaken';
    default:
      return 'generic';
  }
}
