import { apiRequest } from './api';

export function getFeedPage({
  cursor,
  limit = 12,
  signal,
  type,
  category,
  free,
  section,
  q,
} = {}) {
  // "Free only" is a UI chip, not a post type: send it as free=true, never as type.
  const freeOnly = free === true || type === 'FREE_ONLY';
  const postType = type === 'SELL' || type === 'REQUEST' ? type : '';
  const params = new URLSearchParams();
  params.set('limit', String(limit));
  if (cursor) params.set('cursor', cursor);
  if (postType) params.set('type', postType);
  if (category) params.set('category', category);
  if (freeOnly) params.set('free', 'true');
  if (section) params.set('section', section);
  const search = typeof q === 'string' ? q.trim() : '';
  if (search) params.set('q', search);
  return apiRequest(`/posts?${params.toString()}`, { signal });
}

export async function createPost(payload) {
  const data = await apiRequest('/posts', { method: 'POST', body: payload });
  return data.post;
}

export async function updatePost(id, payload) {
  const data = await apiRequest(`/posts/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  return data.post;
}

export async function getPostById(id, { signal } = {}) {
  const data = await apiRequest(`/posts/${encodeURIComponent(id)}`, { signal });
  return data.post;
}

export async function markPostDone(id, payload = {}) {
  const data = await apiRequest(`/posts/${encodeURIComponent(id)}/done`, {
    method: 'POST',
    body: payload,
  });
  return data.post;
}

export function getMyPosts({ cursor, limit = 12, signal } = {}) {
  const params = new URLSearchParams();
  params.set('limit', String(limit));
  if (cursor) params.set('cursor', cursor);
  return apiRequest(`/posts/mine?${params.toString()}`, { signal });
}

export function getHistory({ tab, cursor, limit = 12, signal } = {}) {
  const params = new URLSearchParams();
  params.set('tab', tab);
  params.set('limit', String(limit));
  if (cursor) params.set('cursor', cursor);
  return apiRequest(`/users/me/history?${params.toString()}`, { signal });
}

export function getMyStats({ signal } = {}) {
  return apiRequest('/users/me/stats', { signal });
}
