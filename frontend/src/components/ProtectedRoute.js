import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role) {
    const userRole = user.role?.toUpperCase();
    const targetRole = role.toUpperCase();
    
    const isSeeker = (userRole === 'SEEKER' || userRole === 'USER');
    const isEmployer = (userRole === 'EMPLOYER' || userRole === 'ADMIN');
    
    if (targetRole === 'SEEKER' && !isSeeker) return <Navigate to="/dashboard" replace />;
    if (targetRole === 'EMPLOYER' && !isEmployer) return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
