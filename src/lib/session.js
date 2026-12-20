import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "hu_token";
const USER_KEY = "hu_user";

export async function saveSession(token, user) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
}

export async function loadSession() {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const userText = await SecureStore.getItemAsync(USER_KEY);

  if (!token || !userText) {
    return null;
  }

  return { token: token, user: JSON.parse(userText) };
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}
