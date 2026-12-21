import { apiRequest } from './api';

export async function uploadImage(image) {
  const data = await apiRequest('/uploads/image', { method: 'POST', body: { image } });
  return data.url;
}

export function getUnifiedFeed({ cursor, limit = 12, type, category, skill, mode, q, signal } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  if (type && type !== 'ALL') params.set('type', type);
  if (category) params.set('category', category);
  if (skill?.trim()) params.set('skill', skill.trim());
  if (mode) params.set('mode', mode);
  if (q?.trim()) params.set('q', q.trim());
  return apiRequest(`/feed?${params}`, { signal });
}

export function getLostFoundFeed({ cursor, limit = 12, kind, category, q, signal } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  if (kind) params.set('kind', kind);
  if (category) params.set('category', category);
  if (q?.trim()) params.set('q', q.trim());
  return apiRequest(`/lost-found?${params}`, { signal });
}
export async function createLostFound(payload) {
  const data = await apiRequest('/lost-found', { method: 'POST', body: payload });
  return data.post;
}
export async function updateLostFound(id, payload) {
  const data = await apiRequest(`/lost-found/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  return data.post;
}
export function getLostFoundById(id) {
  return apiRequest(`/lost-found/${encodeURIComponent(id)}`).then((data) => data.post);
}
export async function markLostFoundDone(id, payload = {}) {
  const data = await apiRequest(`/lost-found/${encodeURIComponent(id)}/done`, { method: 'POST', body: payload });
  return data.post;
}
export function getMyLostFound({ cursor, limit = 12 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  return apiRequest(`/lost-found/mine?${params}`);
}

export function getTeamFeed({ cursor, limit = 12, q, skill, mode, signal } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  if (q?.trim()) params.set('q', q.trim());
  if (skill?.trim()) params.set('skill', skill.trim());
  if (mode) params.set('mode', mode);
  return apiRequest(`/teams?${params}`, { signal });
}
export async function createTeam(payload) {
  const data = await apiRequest('/teams', { method: 'POST', body: payload });
  return data.team;
}
export async function updateTeam(id, payload) {
  const data = await apiRequest(`/teams/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  return data.team;
}
export function getTeamById(id) {
  return apiRequest(`/teams/${encodeURIComponent(id)}`).then((data) => data.team);
}
export async function applyToTeam(id, payload) {
  const data = await apiRequest(`/teams/${encodeURIComponent(id)}/requests`, { method: 'POST', body: payload });
  return data.request;
}
export function getTeamRequests(id) {
  return apiRequest(`/teams/${encodeURIComponent(id)}/requests`).then((data) => data.requests);
}
export async function decideTeamRequest(teamId, requestId, status) {
  const data = await apiRequest(`/teams/${encodeURIComponent(teamId)}/requests/${encodeURIComponent(requestId)}`, { method: 'PATCH', body: { status } });
  return data.request;
}
export async function markTeamDone(id) {
  const data = await apiRequest(`/teams/${encodeURIComponent(id)}/done`, { method: 'POST', body: {} });
  return data.team;
}
export function getMyTeams({ cursor, limit = 12 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  return apiRequest(`/teams/mine?${params}`);
}
export function getMyTeamRequests({ cursor, limit = 12 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', cursor);
  return apiRequest(`/teams/requests/mine?${params}`);
}
