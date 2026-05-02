// src/pages/PriorityInbox.jsx
import React, { useState } from 'react';
import { Box, Typography, Slider, CircularProgress, Alert, Chip } from '@mui/material';
import NotificationCard from '../components/NotificationCard.jsx';
import { useNotifications } from '../hooks/useNotifications.js';
import { usePriorityInbox } from '../hooks/usePriorityInbox.js';
import { Log } from '../../../logging_middleware/index.js';

export default function PriorityInbox() {
  const [topN, setTopN] = useState(10);
  const { notifications, readIds, loading, error, markRead } = useNotifications('', 100);
  const prioritized = usePriorityInbox(notifications, topN);

  function handleSlider(_, val) {
    setTopN(val);
    Log('frontend', 'debug', 'component', `top-N changed to ${val}`);
  }

  return (
    <Box>
      <Typography variant="h6" mb={0.5}>Priority Inbox</Typography>
      <Typography variant="body2" sx={{ color: '#7a6050', mb: 2 }}>
        Ranked by type weight + recency using a min-heap
      </Typography>

      <Box sx={{ background: '#f2e8de', borderRadius: 2, p: 2, mb: 3 }}>
        <Box display="flex" justifyContent="space-between" mb={0.5}>
          <Typography variant="body2" sx={{ color: '#7c5c3e', fontWeight: 500 }}>Show top</Typography>
          <Chip label={`${topN} notifications`} size="small"
            sx={{ background: '#7c5c3e', color: '#fdf8f2', fontSize: 11 }} />
        </Box>
        <Slider
          value={topN} min={5} max={20} step={5}
          onChange={handleSlider}
          marks={[5, 10, 15, 20].map(v => ({ value: v, label: `${v}` }))}
          sx={{
            color: '#7c5c3e',
            '& .MuiSlider-markLabel': { color: '#9e8472', fontSize: 11 },
          }}
        />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress size={28} sx={{ color: '#c8a97e' }} />
        </Box>
      )}

      {!loading && prioritized.map((n, i) => (
        <Box key={n.ID} display="flex" gap={1.5} alignItems="flex-start">
          <Typography sx={{ mt: 1.8, minWidth: 26, color: '#c8a97e', fontWeight: 700, fontSize: 13 }}>
            #{i + 1}
          </Typography>
          <Box flex={1}>
            <NotificationCard
              notification={n}
              isRead={readIds.has(n.ID)}
              onMarkRead={markRead}
              score={n.score}
            />
          </Box>
        </Box>
      ))}

      {!loading && prioritized.length === 0 && (
        <Typography color="text.secondary" textAlign="center" py={4}>
          No notifications yet.
        </Typography>
      )}
    </Box>
  );
}