import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { ThemeModeProvider } from '../context/ThemeModeContext';
import AppProviders from './providers/AppProviders';
import AppRoutes from './routes';

const SystemLandingPage = lazy(() => import('../pages/public/SystemLandingPage'));

export default function App() {
  return (
    <BrowserRouter>
      <ThemeModeProvider>
        <Suspense fallback={<Box sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>}>
          <Routes>
            <Route path="/" element={<SystemLandingPage />} />
            <Route path="/*" element={<AppProviders><AppRoutes /></AppProviders>} />
          </Routes>
        </Suspense>
      </ThemeModeProvider>
    </BrowserRouter>
  );
}
