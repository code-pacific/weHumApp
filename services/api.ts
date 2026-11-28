import * as SecureStore from 'expo-secure-store';
import { DeviceEventEmitter } from 'react-native';

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const API_BASE_URL = configuredApiUrl
  ? `${configuredApiUrl.replace(/\/+$/, '').replace(/\/(web|app|app\/mobile)$/, '')}/app`
  : '';
const TOKEN_KEY = 'userToken';
const USER_KEY = 'currentUser';
const REFRESH_TOKEN_KEY = 'refreshToken';

export type ApiUser = { _id?: string; username?: string; firstName?: string; lastName?: string; email?: string; avatar?: string; bio?: string };
export type ApiCommunity = { _id: string; title: string; description?: string; type?: 'public' | 'private'; location?: string; membersCount?: number; avatarUrl?: string; tags?: Array<{ id: string; name: string }>; createdAt?: string; createdBy?: { email?: string; id?: string }; permissions?: { isOwner: boolean; isMember: boolean; canPost: boolean } };
export type Invitation = { _id: string; communityId: string; communityTitle: string; status: string; memberEmail?: string };
export type MembershipInbox = { invites: Invitation[]; joined: Invitation[]; requests: Invitation[] };
export type SurveyMaster = { surveyId: string; communityId: string; surveyName: string; description?: string; indexes?: string[] };
export type SurveyQuestion = { quesId: string; surveyId: string; communityId: string; title: string; quesType: string; quesFamily?: string; required?: { active: number; message?: string }; options?: { row?: Array<{ optid: string; text: string; required?: boolean }>; col?: Array<{ optid: string; text: string }> } };
export type CommunityUpdate = { _id: string; communityId: string; senderId: string; senderName: string; text: string; likes: string[]; createdAt: string };

type Envelope<T> = { status: string; message?: string; data?: T; res?: T; mongoRes?: T; accessToken?: string; userDetails?: ApiUser; user?: T };

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  if (!API_BASE_URL) throw new Error('Configure EXPO_PUBLIC_API_URL with your backend origin.');
  const token = auth ? await SecureStore.getItemAsync(TOKEN_KEY) : null;
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  const send = (token: string | null) => fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...(!isFormData ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  });
  let response: Response;
  try { response = await send(token); }
  catch (error) { throw new Error(connectionErrorMessage(error)); }
  if (auth && response.status === 401 && path !== '/auth/refresh') {
    const refreshed = await refreshMobileSession();
    if (refreshed) {
      const nextToken = await SecureStore.getItemAsync(TOKEN_KEY);
      try { response = await send(nextToken); }
      catch (error) { throw new Error(connectionErrorMessage(error)); }
    } else if (refreshed === false) {
      await expireLocalSession();
      throw new Error('Your session expired. Please log in again.');
    } else {
      throw new Error('Could not verify your session. Check your connection and try again.');
    }
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || body.error?.message || `Request failed (${response.status}).`);
  if (body.status === 'failed') throw new Error(body.message || 'Request could not be completed.');
  return body as T;
}

function connectionErrorMessage(error: unknown) {
  const detail = error instanceof Error && error.message ? ` (${error.message})` : '';
  return `Could not connect to WeHum at ${API_BASE_URL || 'the configured API URL'}. Check that the backend is running and this address is reachable from your device.${detail}`;
}

export async function login(email: string, password: string) {
  const result = await request<Envelope<ApiUser> & { refreshToken?: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }, false);
  if (result.status !== 'ok' || !result.accessToken) throw new Error(result.message || 'Login failed. Check your credentials.');
  if (!result.refreshToken) throw new Error('The server did not start a secure session.');
  await SecureStore.setItemAsync(TOKEN_KEY, result.accessToken);
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, result.refreshToken);
  if (result.user) await SecureStore.setItemAsync(USER_KEY, JSON.stringify(result.user));
  return { token: result.accessToken, user: result.user };
}

export async function signup(payload: { username: string; email: string; password: string }) {
  const result = await request<Envelope<unknown> & { accessToken?: string; refreshToken?: string; user?: ApiUser }>('/user/sign-up', { method: 'POST', body: JSON.stringify(payload) }, false);
  if (result.status !== 'ok') throw new Error(result.message || 'Could not create your account.');
  if (result.accessToken && result.refreshToken) {
    await SecureStore.setItemAsync(TOKEN_KEY, result.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, result.refreshToken);
    if (result.user) await SecureStore.setItemAsync(USER_KEY, JSON.stringify(result.user));
  }
  return result;
}

export async function validateToken(token: string) {
  if (!API_BASE_URL) return true;
  try {
    const response = await fetch(`${API_BASE_URL}/user/me`, { headers: { Authorization: `Bearer ${token}` } });
    if (response.status === 401) return (await refreshMobileSession()) !== false;
    return response.status !== 403;
  } catch { return true; }
}

async function expireLocalSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
  DeviceEventEmitter.emit('wehum:session-expired');
}

let refreshPromise: Promise<boolean | null> | null = null;
async function refreshMobileSession(): Promise<boolean | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = performMobileSessionRefresh();
  try { return await refreshPromise; }
  finally { refreshPromise = null; }
}

async function performMobileSessionRefresh(): Promise<boolean | null> {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  if (!refreshToken || !API_BASE_URL) return false;
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.status !== 'ok' || !result.accessToken || !result.refreshToken) return false;
    await SecureStore.setItemAsync(TOKEN_KEY, result.accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, result.refreshToken);
    return true;
  } catch { return null; }
}

export async function logout() {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  if (refreshToken && API_BASE_URL) {
    try { await fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) }); } catch { /* Clear locally even while offline. */ }
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

export const getStoredToken = () => SecureStore.getItemAsync(TOKEN_KEY);
export async function getStoredUser(): Promise<ApiUser | null> {
  const value = await SecureStore.getItemAsync(USER_KEY);
  if (!value) return null;
  try { return JSON.parse(value) as ApiUser; } catch { return null; }
}

export async function updateProfile(payload: Pick<ApiUser, 'username' | 'firstName' | 'lastName' | 'bio'>) {
  const result = await request<Envelope<ApiUser> & { user?: ApiUser }>('/user/me', { method: 'PUT', body: JSON.stringify(payload) });
  const user = result.data ?? result.user;
  if (!user) throw new Error(result.message || 'Your profile could not be updated.');
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  return user;
}

export async function getCommunityUpdates(communityId: string) {
  const result = await request<Envelope<CommunityUpdate[]>>(`/api/messages/community/${encodeURIComponent(communityId)}`);
  return result.data ?? [];
}

export async function getOwnedCommunities(_page = 1) {
  const result = await request<Envelope<ApiCommunity[]>>(`/community/mine?page=${_page}`);
  return result.data ?? [];
}
export async function searchCommunities(query: string) {
  const result = await request<Envelope<ApiCommunity[]>>(`/community/search?q=${encodeURIComponent(query)}`);
  return result.data ?? [];
}
export async function createCommunity(values: { title: string; description: string; type: 'public' | 'private'; location?: string; tags: Array<{ id: string; name: string }>; imageUri?: string }) {
  const form = new FormData();
  form.append('title', values.title); form.append('description', values.description); form.append('type', values.type); form.append('location', values.location ?? ''); form.append('tags', JSON.stringify(values.tags));
  if (values.imageUri) {
    const ext = values.imageUri.split('.').pop()?.split('?')[0] || 'jpg';
    form.append('avatarUrl', { uri: values.imageUri, name: `community.${ext}`, type: `image/${ext === 'jpg' ? 'jpeg' : ext}` } as unknown as Blob);
  }
  const result = await request<Envelope<unknown>>('/community', { method: 'POST', body: form });
  if (result.status !== 'ok') throw new Error(result.message || 'Community was not created.');
}
export async function getCommunity(id: string) {
  const result = await request<Envelope<ApiCommunity> & { permissions?: ApiCommunity['permissions'] }>(`/community/${encodeURIComponent(id)}`);
  return result.data ? { ...result.data, permissions: result.permissions ?? result.data.permissions } : null;
}
export async function updateCommunity(id: string, values: { title: string; description: string; location?: string; tags: Array<{ id: string; name: string }>; imageUri?: string }) {
  const form = new FormData();
  form.append('title', values.title); form.append('description', values.description); form.append('location', values.location ?? ''); form.append('tags', JSON.stringify(values.tags));
  if (values.imageUri) {
    const ext = values.imageUri.split('.').pop()?.split('?')[0] || 'jpg';
    form.append('avatarUrl', { uri: values.imageUri, name: `community.${ext}`, type: `image/${ext === 'jpg' ? 'jpeg' : ext}` } as unknown as Blob);
  }
  const result = await request<Envelope<ApiCommunity>>(`/community/${encodeURIComponent(id)}`, { method: 'PUT', body: form });
  if (result.status !== 'ok' || !result.data) throw new Error(result.message || 'Community could not be updated.');
  return result.data;
}
export async function requestToJoin(id: string) {
  const result = await request<Envelope<unknown>>(`/community/${encodeURIComponent(id)}/join`, { method: 'POST' });
  if (result.status !== 'ok') throw new Error(result.message || 'Could not request to join.');
}
export async function getInbox(): Promise<MembershipInbox> {
  const result = await request<Envelope<MembershipInbox>>('/member/inbox');
  return result.data ?? { invites: [], joined: [], requests: [] };
}
export async function getCommunityInvitations(communityId: string) {
  const result = await request<Envelope<Invitation[]>>(`/member/community/${encodeURIComponent(communityId)}/invitations`);
  return result.data ?? [];
}
export async function respondCommunityInvitation(communityId: string, inviteId: string, action: 'Accepted' | 'Rejected') {
  const result = await request<Envelope<unknown>>(`/member/community/${encodeURIComponent(communityId)}/invitations/${encodeURIComponent(inviteId)}`, { method: 'PATCH', body: JSON.stringify({ action }) });
  if (result.status !== 'ok') throw new Error(result.message || 'Could not update community invitation.');
}
export async function respondInvitation(inviteId: string, communityId: string, action: 'Accepted' | 'Rejected') {
  const result = await request<Envelope<unknown>>(`/member/invitations/${encodeURIComponent(inviteId)}`, { method: 'PATCH', body: JSON.stringify({ action }) });
  if (result.status !== 'ok') throw new Error(result.message || 'Could not update invitation.');
}
export async function inviteMember(communityId: string, communityTitle: string, email: string) {
  const result = await request<Envelope<unknown> & { emailSent?: boolean }>(`/community/${encodeURIComponent(communityId)}/invitations`, { method: 'POST', body: JSON.stringify({ email, communityTitle }) });
  if (result.status !== 'ok') throw new Error(result.message || 'Could not send invitation.');
  return { emailSent: Boolean(result.emailSent), message: result.message || 'Invitation saved.' };
}
export async function getMySurveys() {
  const result = await request<Envelope<SurveyMaster[]>>('/survey/mine');
  return result.data ?? [];
}
export async function getSurvey(surveyId: string) {
  const result = await request<Envelope<{ survey: SurveyMaster; questions: SurveyQuestion[]; indexes?: string[] }>>(`/survey/${encodeURIComponent(surveyId)}`);
  return result.data?.questions ?? [];
}

export async function getCommunitySurveys(communityId: string) {
  const result = await request<Envelope<SurveyMaster[]>>(`/survey/community/${encodeURIComponent(communityId)}`);
  return result.data ?? [];
}
export async function sendCommunityUpdate(communityId: string, text: string) {
  const result = await request<Envelope<CommunityUpdate>>('/api/messages/community', { method: 'POST', body: JSON.stringify({ communityId, text }) });
  if (result.status !== 'ok' || !result.data) throw new Error(result.message || 'Unable to send update.');
  return result.data;
}
export async function likeCommunityUpdate(messageId: string) {
  const result = await request<Envelope<CommunityUpdate>>(`/api/messages/${encodeURIComponent(messageId)}/like`, { method: 'PUT', body: JSON.stringify({}) });
  if (result.status !== 'ok' || !result.data) throw new Error(result.message || 'Unable to react to update.');
  return result.data;
}
