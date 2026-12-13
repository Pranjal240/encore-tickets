import { Toaster } from 'react-hot-toast';
import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { BookingsPage } from './pages/BookingsPage';
import { CalendarPage } from './pages/CalendarPage';
import { EventPage } from './pages/EventPage';
import { EventsPage } from './pages/EventsPage';
import { LandingPage } from './pages/LandingPage';
import { SavedPage } from './pages/SavedPage';
import { SessionProvider, useSession } from './session';

function AppRoutes() {
  const { session } = useSession();

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<EventsPage />} />
        <Route path="/events/:id" element={<EventPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        {/* The API enforces the role; this only keeps the screen out of the way. */}
        {session.user.role === 'admin' && <Route path="/admin" element={<AdminPage />} />}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <SessionProvider>
      <AppRoutes />
      <Toaster
        position="bottom-center"
        // Clear of the dock that phones have along the bottom.
        containerClassName="max-sm:!bottom-24"
        toastOptions={{ style: { background: '#101011', color: '#f5f5f7', borderRadius: 12, border: '1px solid #ffffff33' } }}
      />
    </SessionProvider>
  );
}
