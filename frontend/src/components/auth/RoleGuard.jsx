import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function RoleGuard({ children, allowedRoles }) {
  const { session, role, loading } = useAuth();
  const location = useLocation();

  // In Demo mode, we bypass the session and role checks
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-void text-secondary font-body">
        <div className="animate-pulse text-glow">Loading session...</div>
      </div>
    );
  }

  // Always allow access for demo
  return children ? children : <Outlet />;


  return children ? children : <Outlet />;
}
