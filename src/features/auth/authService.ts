import { SessionUser } from './sessionSlice';

const API_URL = 'https://dummyjson.com';

export class AuthRequestError extends Error {
  constructor(public readonly status: number | null) {
    super('Authentication request failed');
    this.name = 'AuthRequestError';
  }
}

type UserPayload = {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  accessToken?: string;
};

type RegistrationPayload = {
  fullName: string;
  username: string;
  email: string;
  password: string;
};

async function requestJson<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_URL + path, init);
  } catch {
    throw new AuthRequestError(null);
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new AuthRequestError(response.status);
  return payload as T;
}

function toSessionUser(payload: UserPayload): SessionUser {
  const name = [payload.firstName, payload.lastName].filter(Boolean).join(' ').trim();
  return {
    id: payload.id,
    name: name || payload.username,
    username: payload.username,
    email: payload.email,
  };
}

export async function loginWithCredentials(username: string, password: string) {
  const user = await requestJson<UserPayload>('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });

  if (!user.accessToken) throw new AuthRequestError(null);
  return { accessToken: user.accessToken, user: toSessionUser(user) };
}

export async function fetchCurrentUser(accessToken: string) {
  const user = await requestJson<UserPayload>('/auth/me', {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  return toSessionUser(user);
}

export async function registerDemoAccount(input: RegistrationPayload) {
  const nameParts = input.fullName.trim().split(/\s+/);
  const firstName = nameParts.shift() ?? '';
  const lastName = nameParts.join(' ');

  await requestJson('/users/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      firstName,
      lastName,
      username: input.username.trim(),
      email: input.email.trim(),
      password: input.password,
    }),
  });
}
