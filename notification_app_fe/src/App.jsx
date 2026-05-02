// src/App.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Tabs, Tab, Box, Container,
  Drawer, List, ListItem, ListItemText, IconButton,
  useMediaQuery, useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AllNotifications from './pages/AllNotifications.jsx';
import PriorityInbox from './pages/PriorityInbox.jsx';
import { Log } from '../../logging_middleware/index.js';

const ROUTES = [
  { label: 'All Notifications', path: '/notifications' },
  { label: 'Priority Inbox',    path: '/priority' },
];

export default function App() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const theme     = useTheme();
  const isMobile  = useMediaQuery(theme.breakpoints.down('sm'));
  const [drawer, setDrawer] = useState(false);

  const activeTab = Math.max(0, ROUTES.findIndex(r => location.pathname.startsWith(r.path)));

  useEffect(() => {
    Log('frontend', 'info', 'page', `page loaded: ${location.pathname}`);
    if (location.pathname === '/') navigate('/notifications');
  }, [location.pathname]);

  function goTo(path) {
    navigate(path);
    setDrawer(false);
  }

  return (
    <Box sx={{ minHeight: '100vh', background: '#f4ede4' }}>
      <AppBar position="sticky" sx={{ background: '#7c5c3e', boxShadow: '0 2px 8px rgba(0,0,0,0.18)' }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, color: '#fdf8f2', letterSpacing: 0.4 }}>
            Campus Notifications
          </Typography>

          {isMobile ? (
            <IconButton onClick={() => setDrawer(true)} sx={{ color: '#fdf8f2' }}>
              <MenuIcon />
            </IconButton>
          ) : (
            <Tabs
              value={activeTab}
              onChange={(_, i) => goTo(ROUTES[i].path)}
              sx={{
                '& .MuiTab-root':   { color: '#d5ccc4', fontWeight: 500, minWidth: 150 },
                '& .Mui-selected':  { color: '#fdf8f2 !important' },
                '& .MuiTabs-indicator': { background: '#c8a97e', height: 3 },
              }}
            >
              {ROUTES.map(r => <Tab key={r.path} label={r.label} />)}
            </Tabs>
          )}
        </Toolbar>
      </AppBar>

      {/* mobile drawer */}
      <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)}>
        <Box sx={{ width: 230, background: '#fdf8f2', height: '100%' }}>
          <Box sx={{ p: 2, background: '#7c5c3e' }}>
            <Typography sx={{ color: '#fdf8f2', fontWeight: 600 }}>Menu</Typography>
          </Box>
          <List>
            {ROUTES.map((r, i) => (
              <ListItem key={r.path} button selected={activeTab === i} onClick={() => goTo(r.path)}
                sx={{
                  '&.Mui-selected': { background: '#f2e8de', color: '#7c5c3e' },
                  '&:hover': { background: '#f7ede2' },
                }}>
                <ListItemText primary={r.label} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Container maxWidth="md" sx={{ py: 3 }}>
        <Routes>
          <Route path="/notifications" element={<AllNotifications />} />
          <Route path="/priority"      element={<PriorityInbox />} />
          <Route path="*"              element={<AllNotifications />} />
        </Routes>
      </Container>
    </Box>
  );
}