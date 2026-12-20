import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import AuthLoader from './auth/AuthLoader';

export default function ProtectedRoute({ adminOnly = false }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <AuthLoader />;
  }

  if (status !== 'authenticated') {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (adminOnly && user?.role !== 'ADMIN') {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
