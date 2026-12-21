// Shared Post enums and limits. Values match docs/SPEC.md section 5.
const POST_TYPES = Object.freeze(['SELL', 'REQUEST']);
const POST_CATEGORIES = Object.freeze([
  'PHONE',
  'LAPTOP',
  'TABLET',
  'CHARGER',
  'EARPHONES',
  'BATTERY',
  'ACCESSORY',
  'ASSIGNMENT',
  'BOOKS',
  'PYQ',
  'DRAFTER',
  'STUDY_OTHER',
  'OTHER',
]);
const POST_CONDITIONS = Object.freeze(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'SCRAP', 'FOR_PARTS']);
const POST_STATUSES = Object.freeze(['ACTIVE', 'DONE', 'REMOVED']);
const POST_SECTIONS = Object.freeze(['ELECTRONICS', 'STUDY']);
const STUDY_CATEGORIES = Object.freeze(['ASSIGNMENT', 'BOOKS', 'PYQ', 'DRAFTER', 'STUDY_OTHER']);

function getPostSection(category) {
  return STUDY_CATEGORIES.includes(category) ? 'STUDY' : 'ELECTRONICS';
}
const CONTACT_METHODS = Object.freeze(['instagram', 'email', 'phone']);
const HISTORY_TABS = Object.freeze(['bought', 'sold', 'fulfilled']);

const MAX_POSTS_PER_DAY = 20;
const MAX_ACTIVE_POSTS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const FEED_DEFAULT_LIMIT = 12;
const FEED_MAX_LIMIT = 30;

module.exports = {
  POST_TYPES,
  POST_CATEGORIES,
  POST_CONDITIONS,
  POST_STATUSES,
  POST_SECTIONS,
  STUDY_CATEGORIES,
  getPostSection,
  CONTACT_METHODS,
  HISTORY_TABS,
  MAX_POSTS_PER_DAY,
  MAX_ACTIVE_POSTS,
  DAY_MS,
  FEED_DEFAULT_LIMIT,
  FEED_MAX_LIMIT,
};
