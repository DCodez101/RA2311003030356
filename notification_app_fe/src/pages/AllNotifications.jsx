// src/pages/AllNotifications.jsx
import React, { useState } from 'react';
import {
  Box, Typography, ToggleButton, ToggleButtonGroup,
  Button, CircularProgress, Alert,
} from '@mui/material';
import NotificationCard from '../components/NotificationCard.jsx';
import { useNotifications } from '../hooks/useNotifications.js';
import { Log } from '../../../logging_middleware/index.js';

const FILTERS = [
  { value: '',          label: 'All' },
  { value: 'Placement', label: 'Placements' },
  { value: 'Result',    label: 'Results' },
  { value: 'Event',     label: 'Events' },
];

export default function AllNotifications() {
  const [filterType, setFilterType] = useState('');
  const { notifications, readIds, loading, error, hasMore, markRead, markAllRead, loadMore } =
    useNotifications(filterType, 20);

  function handleFilter(_, val) {
    if (val === null) return;
    setFilterType(val);
    Log('frontend', 'info', 'page', `filter changed to "${val || 'all'}"`);
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={2}>
        <Typography variant="h6">All Notifications</Typography>
        <Button size="small" onClick={markAllRead}
          sx={{ color: '#7c5c3e', border: '1px solid #c8a97e' }}>
          Mark all read
        </Button>
      </Box>

      <ToggleButtonGroup
        value={filterType} exclusive onChange={handleFilter}
        size="small" sx={{ mb: 2, flexWrap: 'wrap', gap: 0.5 }}
      >
        {FILTERS.map(f => (
          <ToggleButton key={f.value} value={f.value}
            sx={{
              color: '#7a6050', border: '1px solid #d5ccc4 !important',
              borderRadius: '6px !important', px: 2, fontSize: 12,
              '&.Mui-selected': { background: '#7c5c3e', color: '#fdf8f2' },
            }}>
            {f.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {notifications.map(n => (
        <NotificationCard
          key={n.ID}
          notification={n}
          isRead={readIds.has(n.ID)}
          onMarkRead={markRead}
        />
      ))}

      {loading && (
        <Box display="flex" justifyContent="center" py={3}>
          <CircularProgress size={28} sx={{ color: '#c8a97e' }} />
        </Box>
      )}

      {!loading && notifications.length === 0 && (
        <Typography color="text.secondary" textAlign="center" py={4}>
          No notifications found.
        </Typography>
      )}

      {!loading && hasMore && (
        <Box display="flex" justifyContent="center" mt={2}>
          <Button onClick={loadMore} sx={{ color: '#7c5c3e', border: '1px solid #c8a97e' }}>
            Load more
          </Button>
        </Box>
      )}
    </Box>
  );
}