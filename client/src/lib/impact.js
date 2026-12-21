// Rough average kg of e-waste kept in use per reused device, by category.
// These weights feed the dashboard's estimate card. They are approximations,
// never a measured value.
export const EWASTE_KG_BY_CATEGORY = Object.freeze({
  PHONE: 0.2,
  LAPTOP: 2.2,
  TABLET: 0.5,
  CHARGER: 0.1,
  EARPHONES: 0.05,
  BATTERY: 0.3,
  ACCESSORY: 0.1,
  ASSIGNMENT: 0,
  BOOKS: 0,
  PYQ: 0,
  DRAFTER: 0,
  STUDY_OTHER: 0,
  OTHER: 0,
});

export const FALLBACK_DEVICE_KG = 0;

// `doneByCategory` is { CATEGORY: count } from GET /users/me/stats.
// Each done deal is already counted once there, so we only multiply and sum.
export function estimateImpactKg(doneByCategory) {
  if (!doneByCategory || typeof doneByCategory !== 'object') return 0;

  let totalKg = 0;
  for (const [category, count] of Object.entries(doneByCategory)) {
    const deals = Number(count);
    if (!Number.isFinite(deals) || deals <= 0) continue;
    const weight = EWASTE_KG_BY_CATEGORY[category] ?? FALLBACK_DEVICE_KG;
    totalKg += deals * weight;
  }

  return Math.round(totalKg * 100) / 100;
}
