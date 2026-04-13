import { config } from "./config.js";

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${config.apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data?.message || "API request failed";
    const errorCode = data?.errorCode || "INTERNAL_SERVER_ERROR";
    throw new Error(`${errorCode}: ${message}`);
  }

  return data;
}
