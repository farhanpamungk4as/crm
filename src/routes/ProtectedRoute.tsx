import { Navigate, Outlet } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = () => {
  const token = localStorage.getItem('token');

  return token
    ? <Outlet />
    : <Navigate to="/login" replace />;
};

export default ProtectedRoute;