// src/hooks/useNotifications.js
import { useState, useEffect, useCallback } from 'react';
import { fetchNotifications } from '../api/notifications.js';
import { Log } from '../../../logging_middleware/index.js';

const READ_KEY = 'read_notification_ids';

function getReadIds() {
  try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]')); }
  catch { return new Set(); }
}

function saveReadIds(set) {
  localStorage.setItem(READ_KEY, JSON.stringify([...set]));
}

export function useNotifications(filterType = '', limit = 20) {
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(getReadIds);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const load = useCallback(async (pg, type) => {
    setLoading(true);
    setError(null);
    try {
      await Log('frontend', 'info', 'hook', `loading page ${pg}, filter "${type || 'all'}"`);
      const data = await fetchNotifications({ page: pg, limit, notification_type: type });
      setNotifications(prev => pg === 1 ? data : [...prev, ...data]);
      setHasMore(data.length === limit);
    } catch (e) {
      setError(e.message);
      await Log('frontend', 'error', 'hook', `load failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    setPage(1);
    load(1, filterType);
  }, [filterType]);

  function markRead(id) {
    const updated = new Set(readIds);
    updated.add(id);
    setReadIds(updated);
    saveReadIds(updated);
    Log('frontend', 'info', 'component', `notification ${id} marked read`);
  }

  function markAllRead() {
    const updated = new Set([...readIds, ...notifications.map(n => n.ID)]);
    setReadIds(updated);
    saveReadIds(updated);
    Log('frontend', 'info', 'component', 'all notifications marked read');
  }

  function loadMore() {
    const next = page + 1;
    setPage(next);
    load(next, filterType);
  }

  return { notifications, readIds, loading, error, hasMore, markRead, markAllRead, loadMore };
}