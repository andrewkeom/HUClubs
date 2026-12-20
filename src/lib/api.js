const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TIMEOUT_MS = 10000;

export async function apiRequest(path, options = {}) {
  const method = options.method || "GET";

  const headers = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, TIMEOUT_MS);

  let response;
  try {
    response = await fetch(API_URL + path, {
      method: method,
      headers: headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    console.error(e);
    throw new Error(
      "Can't reach the server. Check your connection and that the backend is running.",
    );
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    if (data && data.error) {
      message = data.error;
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}
