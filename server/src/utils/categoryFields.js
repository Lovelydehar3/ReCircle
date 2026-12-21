const DEVICE = ['brand', 'model', 'condition', 'ageYears', 'pickupPlace', 'accessories', 'hasBill', 'negotiable'];
const PART = ['brand', 'model', 'condition', 'ageYears', 'pickupPlace', 'negotiable'];

const CATEGORY_FIELDS = {
  PHONE: DEVICE,
  LAPTOP: DEVICE,
  TABLET: DEVICE,
  CHARGER: PART,
  EARPHONES: PART,
  BATTERY: PART,
  ACCESSORY: PART,
  OTHER: PART,
  BOOKS: ['subject', 'brand', 'semester', 'condition', 'pickupPlace', 'negotiable'],
  DRAFTER: ['brand', 'condition', 'pickupPlace', 'negotiable'],
  PYQ: ['subject', 'semester', 'paperYear', 'negotiable'],
  ASSIGNMENT: ['subject', 'semester', 'negotiable'],
  STUDY_OTHER: ['subject', 'semester', 'condition', 'pickupPlace', 'negotiable'],
};

// Every category-specific field. Anything not allowed for a category is dropped.
const DETAIL_FIELDS = ['brand', 'model', 'condition', 'ageYears', 'subject', 'semester', 'paperYear', 'pickupPlace', 'usageAge', 'accessories', 'hasBill', 'negotiable'];
const SELL_ONLY = ['ageYears', 'accessories', 'hasBill', 'negotiable'];
const STUDY_WITH_CONDITION = ['BOOKS', 'DRAFTER', 'STUDY_OTHER'];
const STUDY_CONDITIONS = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'];

function fieldsFor(category, type) {
  const fields = CATEGORY_FIELDS[category] || [];
  return type === 'REQUEST' ? fields.filter((field) => !SELL_ONLY.includes(field)) : fields;
}

function isConditionAllowed(category, condition) {
  return !STUDY_WITH_CONDITION.includes(category) || STUDY_CONDITIONS.includes(condition);
}

function isConditionRequired(category, type) {
  return type === 'SELL' && category !== 'STUDY_OTHER' && fieldsFor(category, type).includes('condition');
}

module.exports = { DETAIL_FIELDS, fieldsFor, isConditionAllowed, isConditionRequired };
