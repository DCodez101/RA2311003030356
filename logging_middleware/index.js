// logging_middleware/index.js
// Reusable Log function — call this everywhere in your code

const LOG_API = 'http://20.207.122.201/evaluation-service/logs';

export async function Log(stack, level, pkg, message) {
  // works in Node.js AND in browser
  const token =
    (typeof process !== 'undefined' && process.env?.AUTH_TOKEN) ||
    (typeof window !== 'undefined' && window.__authToken) ||
    null;

  if (!token) {
    console.warn('[Log] No AUTH_TOKEN — skipping log');
    return null;
  }

  try {
    const res = await fetch(LOG_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    });

    if (!res.ok) {
      console.warn(`[Log] server said ${res.status}`);
      return null;
    }

    return await res.json();
  } catch (e) {
    console.error('[Log] network error:', e.message);
    return null;
  }
}