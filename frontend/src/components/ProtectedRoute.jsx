import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallbackRoute =
      role === 'agent' ? '/agent' : role === 'admin' ? '/admin' : '/my-parcels';
    return <Navigate to={fallbackRoute} replace />;
  }

  return children ? children : <Outlet />;
}
