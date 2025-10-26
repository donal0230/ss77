import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../Common/LoadingSpinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  role?: 'user' | 'distributor' | 'admin';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, role }) => {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();

  // 로딩 중
  if (isLoading) {
    return <LoadingSpinner fullScreen text="인증 확인 중..." />;
  }

  // 로그인하지 않은 경우
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 역할 기반 접근 제어
  if (role) {
    const hasRole = checkUserRole(user?.role, role);
    if (!hasRole) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

// 역할 권한 확인 함수
const checkUserRole = (userRole?: string, requiredRole?: string): boolean => {
  if (!userRole || !requiredRole) return false;

  const roleHierarchy = {
    user: ['user'],
    distributor: ['user', 'distributor'],
    admin: ['user', 'distributor', 'admin']
  };

  return roleHierarchy[requiredRole as keyof typeof roleHierarchy]?.includes(userRole) || false;
};

export default ProtectedRoute;



