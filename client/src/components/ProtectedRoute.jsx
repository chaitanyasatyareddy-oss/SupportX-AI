import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400">Authenticating session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    // Map roles: citizen -> customer, officer -> agent
    const userRole = user.role === 'citizen' ? 'customer' : (user.role === 'officer' ? 'agent' : user.role);
    const hasRole = allowedRoles.includes(userRole) || allowedRoles.includes(user.role);
    if (!hasRole) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};
