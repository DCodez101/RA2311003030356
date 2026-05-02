import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App.jsx';
import './index.css';


window.__authToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJkazEwOTRAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwOTY5MSwiaWF0IjoxNzc3NzA4NzkxLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiYjhlMzdkNTMtNmVjNy00NmZhLWI2YjMtMmI2NDNlNTdiOTYwIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiZGFyc2hhbmEga3Jpc2huYSIsInN1YiI6ImI3NzE4Y2RhLTUxOTUtNDFlMy05ZDNlLTBhZjU4ZTQ0ZDAxMiJ9LCJlbWFpbCI6ImRrMTA5NEBzcm1pc3QuZWR1LmluIiwibmFtZSI6ImRhcnNoYW5hIGtyaXNobmEiLCJyb2xsTm8iOiJyYTIzMTEwMDMwMzAzNTYiLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiJiNzcxOGNkYS01MTk1LTQxZTMtOWQzZS0wYWY1OGU0NGQwMTIiLCJjbGllbnRTZWNyZXQiOiJueVFnRGtlelF0WUF5Q1liIn0.8v8AMFD5GUfx4KvfKLS-9ofiEj_hT2E3DMPetTmfH3g';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary:   { main: '#7c5c3e' },   // warm brown
    secondary: { main: '#c8a97e' },   // muted gold
    background: { default: '#f4ede4', paper: '#fdf8f2' },
    text: { primary: '#2b1d10', secondary: '#7a6050' },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h6: { fontWeight: 700 },
  },
  shape: { borderRadius: 10 },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);