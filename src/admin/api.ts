export interface LlmSettings {
  provider: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export interface TestResult {
  ok: boolean;
  message?: string;
  reply?: string;
  latencyMs?: number;
  model?: string;
}

export interface ScanResult {
  ok: boolean;
  message?: string;
  models?: string[];
  count?: number;
}

const TOKEN_KEY = 'floor3-admin-token';

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.body !== undefined) headers['Content-Type'] = 'application/json';
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: init.method ?? 'GET',
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'The server did not answer. Is the Python server running?');
  }
  let data: Record<string, unknown> = {};
  try {
    data = await response.json();
  } catch {
    // Not JSON; keep the empty object.
  }
  if (!response.ok) {
    const message = typeof data.error === 'string' ? data.error : `Request failed (HTTP ${response.status}).`;
    throw new ApiError(response.status, message);
  }
  return data as T;
}

export async function login(username: string, password: string) {
  return request<{ ok: boolean; token: string; username: string }>('/admin/login', {
    method: 'POST',
    body: { username, password },
  });
}

export async function logout() {
  try {
    await request('/admin/logout', { method: 'POST' });
  } catch {
    // Signing out locally is enough.
  }
  setToken(null);
}

export async function getSession() {
  return request<{ ok: boolean; username: string }>('/admin/session');
}

export async function changePassword(currentPassword: string, newPassword: string) {
  return request<{ ok: boolean }>('/admin/password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}

export async function getLlmSettings() {
  return request<{ ok: boolean; settings: LlmSettings }>('/admin/llm');
}

export async function saveLlmSettings(settings: LlmSettings) {
  return request<{ ok: boolean; settings: LlmSettings }>('/admin/llm', { method: 'PUT', body: { settings } });
}

export async function testLlm(settings: LlmSettings) {
  return request<TestResult>('/admin/llm/test', { method: 'POST', body: { settings } });
}

export async function scanModels(settings: LlmSettings) {
  return request<ScanResult>('/admin/llm/models', { method: 'POST', body: { settings } });
}

export interface CharacterRecord {
  id: string;
  name: string;
  firstName: string;
  role: string;
  tagline: string;
  bio: string;
  color: string;
  soft: string;
  deskStatus: string;
  personality: string;
}

export type CharacterInput = Omit<CharacterRecord, 'id' | 'firstName'>;

export async function getCharacters() {
  return request<{ ok: boolean; characters: CharacterRecord[]; coreIds: string[] }>('/admin/characters');
}

export async function createCharacter(character: CharacterInput) {
  return request<{ ok: boolean; character: CharacterRecord; characters: CharacterRecord[] }>('/admin/characters', {
    method: 'POST',
    body: character,
  });
}

export async function updateCharacter(id: string, character: CharacterInput) {
  return request<{ ok: boolean; character: CharacterRecord; characters: CharacterRecord[] }>(
    `/admin/characters/${encodeURIComponent(id)}`,
    { method: 'PUT', body: character },
  );
}

export async function deleteCharacter(id: string) {
  return request<{ ok: boolean; characters: CharacterRecord[] }>(`/admin/characters/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function getPrompt() {
  return request<{ ok: boolean; prompt: string; defaultPrompt: string }>('/admin/prompt');
}

export async function savePrompt(roleplay: string) {
  return request<{ ok: boolean; prompt: string }>('/admin/prompt', { method: 'PUT', body: { roleplay } });
}
