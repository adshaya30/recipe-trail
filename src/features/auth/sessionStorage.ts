import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'recipe-trail.access-token';

export function readAccessToken() {
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export function saveAccessToken(token: string) {
  return SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken() {
  return SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
}
