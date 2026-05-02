// src/components/NotificationCard.jsx
import React from 'react';
import { Card, CardContent, Typography, Chip, Box, IconButton, Tooltip } from '@mui/material';
import DoneIcon from '@mui/icons-material/Done';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import EventIcon from '@mui/icons-material/Event';

const typeConfig = {
  Placement: { color: '#7c5c3e', bg: '#f2e8de', icon: <WorkIcon fontSize="small" /> },
  Result:    { color: '#4a6741', bg: '#e8f0e6', icon: <SchoolIcon fontSize="small" /> },
  Event:     { color: '#3a5878', bg: '#e0eaf5', icon: <EventIcon fontSize="small" /> },
};

function niceTime(ts) {
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function NotificationCard({ notification, isRead, onMarkRead, score }) {
  const cfg = typeConfig[notification.Type] || typeConfig.Event;

  return (
    <Card sx={{
      mb: 1.5,
      borderLeft: `4px solid ${isRead ? '#d5ccc4' : cfg.color}`,
      opacity: isRead ? 0.72 : 1,
      background: isRead ? '#faf6f1' : '#fdf8f2',
      boxShadow: isRead ? 'none' : '0 2px 10px rgba(124,92,62,0.09)',
      transition: 'all 0.2s ease',
      '&:hover': { boxShadow: '0 4px 16px rgba(124,92,62,0.15)' },
    }}>
      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box display="flex" alignItems="flex-start" gap={1.5}>

          {/* unread dot */}
          {!isRead && (
            <Box sx={{
              mt: 0.7, width: 8, height: 8, borderRadius: '50%',
              background: cfg.color, flexShrink: 0,
            }} />
          )}

          <Box flex={1}>
            <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
              <Chip
                icon={cfg.icon}
                label={notification.Type}
                size="small"
                sx={{ background: cfg.bg, color: cfg.color, fontWeight: 600, fontSize: 11 }}
              />
              {score !== undefined && (
                <Chip
                  label={`Score ${score.toFixed(1)}`}
                  size="small"
                  sx={{ background: '#ede3d8', color: '#7c5c3e', fontSize: 10 }}
                />
              )}
            </Box>

            <Typography variant="body1" sx={{ mt: 0.8, fontWeight: isRead ? 400 : 500, color: '#2b1d10' }}>
              {notification.Message}
            </Typography>

            <Typography variant="caption" sx={{ color: '#9e8472', mt: 0.4, display: 'block' }}>
              {niceTime(notification.Timestamp)}
            </Typography>
          </Box>

          {!isRead && (
            <Tooltip title="Mark as read">
              <IconButton size="small" onClick={() => onMarkRead(notification.ID)}
                sx={{ color: '#c8a97e', '&:hover': { color: '#7c5c3e' } }}>
                <DoneIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}