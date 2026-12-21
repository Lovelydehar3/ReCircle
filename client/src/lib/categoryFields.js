// Mirrors server/src/utils/categoryFields.js.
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

export { DETAIL_FIELDS, fieldsFor, isConditionAllowed, isConditionRequired };

const LABELS = {
  subject: 'Subject', brand: 'Brand', model: 'Model', semester: 'Semester', paperYear: 'Paper year',
  condition: 'Condition', ageYears: 'Used for', pickupPlace: 'Pickup place', accessories: 'Accessories',
  hasBill: 'Bill / Warranty', negotiable: 'Negotiable',
};
const CONDITION_LABELS = { NEW: 'New', LIKE_NEW: 'Like new', GOOD: 'Good', FAIR: 'Fair', SCRAP: 'Scrap', FOR_PARTS: 'For parts' };

export function getFieldLabel(field, category) {
  return field === 'brand' && category === 'BOOKS' ? 'Author' : LABELS[field];
}

// Display rows for a post, limited to what makes sense for its category.
export function getPostDetails(post) {
  return fieldsFor(post.category, post.type).flatMap((field) => {
    let value = post[field];
    if (value === undefined || value === null || value === '' || value === false) return [];
    if (field === 'condition') {
      if (!isConditionAllowed(post.category, value)) return [];
      value = CONDITION_LABELS[value] || value;
    }
    if (field === 'ageYears') value = value < 1 ? 'Under 1 year' : `${value} ${value === 1 ? 'year' : 'years'}`;
    if (value === true) value = field === 'hasBill' ? 'Available' : 'Yes';
    return [{ field, label: getFieldLabel(field, post.category), value: String(value) }];
  });
}
