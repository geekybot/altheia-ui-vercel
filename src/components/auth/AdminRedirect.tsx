import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Component that handles automatic redirection for admin users
 * Should be used in components where admin users should be redirected
 */
export const AdminRedirect: React.FC = () => {
  const navigate = useNavigate();
  const { role, isRegistered, address } = useAuth();

  useEffect(() => {
    // Check if user is admin and redirect immediately
    if (role === 'admin' && isRegistered && address) {
      console.log(`Admin user detected (${address}), redirecting to admin dashboard`);
      navigate('/admin', { replace: true });
    }
  }, [role, isRegistered, address, navigate]);

  return null; // This component doesn't render anything
};

/**
 * Hook for checking if current user should be redirected to admin
 */
export const useAdminRedirect = () => {
  const navigate = useNavigate();
  const { role, isRegistered, address } = useAuth();

  const checkAndRedirect = () => {
    if (role === 'admin' && isRegistered && address) {
      console.log(`Admin user detected (${address}), redirecting to admin dashboard`);
      navigate('/admin', { replace: true });
      return true;
    }
    return false;
  };

  return {
    isAdmin: role === 'admin',
    shouldRedirect: role === 'admin' && isRegistered,
    checkAndRedirect
  };
};
