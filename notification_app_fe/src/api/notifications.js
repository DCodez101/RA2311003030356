// src/api/notifications.js
import { Log } from '../../../logging_middleware/index.js';

const BASE = '/api'; // vite proxies this to http://20.207.122.201/evaluation-service

function token() {
  return window.__authToken || null;
}

export async function fetchNotifications({ page = 1, limit = 20, notification_type = '' } = {}) {
  await Log('frontend', 'debug', 'api', `fetching page ${page}, limit ${limit}, type "${notification_type || 'all'}"`);

  const params = new URLSearchParams({ page, limit });
  if (notification_type) params.append('notification_type', notification_type);

  try {
    const res = await fetch(`${BASE}/notifications?${params}`, {
      headers: { Authorization: `Bearer ${token()}` },
    });

    if (!res.ok) {
      await Log('frontend', 'error', 'api', `notifications API returned ${res.status}`);
      throw new Error(`API error ${res.status}`);
    }

    const data = await res.json();
    await Log('frontend', 'info', 'api', `received ${data.notifications?.length ?? 0} notifications`);
    return data.notifications ?? [];
  } catch (err) {
    await Log('frontend', 'error', 'api', `fetch failed: ${err.message}`);
    throw err;
  }
}