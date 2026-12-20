import { CATEGORIES, CONDITIONS } from './constants';

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

export function formatINR(amount) {
  return `₹${inr.format(Number(amount) || 0)}`;
}

// Returns { text, tone } where tone is 'free' | 'price' | 'budget' | 'open'.
export function getPriceDisplay(post) {
  const price = Number(post?.price) || 0;
  if (post?.type === 'REQUEST') {
    return price === 0
      ? { text: 'Open budget', tone: 'open' }
      : { text: `Budget ${formatINR(price)}`, tone: 'budget' };
  }
  return price === 0 ? { text: 'FREE', tone: 'free' } : { text: formatINR(price), tone: 'price' };
}

export function relativeTime(value, now = Date.now()) {
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return '';
  const seconds = Math.max(0, Math.round((now - time) / 1000));
  if (seconds < 45) return 'Just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const categoryLabels = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.label]));
const conditionLabels = Object.fromEntries(CONDITIONS.map((item) => [item.value, item.label]));

export function getPostMeta(post) {
  const meta = [];
  if (categoryLabels[post.category]) meta.push(categoryLabels[post.category]);
  const brandModel = [post.brand, post.model].filter(Boolean).join(' ');
  if (brandModel) meta.push(brandModel);
  if (typeof post.ageYears === 'number') {
    const age = post.ageYears < 1 ? 'Under 1 yr old' : `${post.ageYears} yr old`;
    meta.push(post.type === 'REQUEST' ? `Up to ${age}` : age);
  }
  if (conditionLabels[post.condition]) meta.push(conditionLabels[post.condition]);
  return meta;
}

export function getInitials(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  );
}
