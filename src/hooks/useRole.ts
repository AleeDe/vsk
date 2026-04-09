import { useMemo } from 'react';
import { useAuthStore } from '../store/authStore';
import type { UserRole } from '../types';

export const useRole = () => {
  const user = useAuthStore((state) => state.user);

  return useMemo(() => {
    const role = user?.role;

    return {
      role,
      isCustomer: role === 'customer',
      isPartner: role === 'partner',
      isAdmin: role === 'admin',
      hasRole: (requiredRole: UserRole) => role === requiredRole,
    };
  }, [user]);
};
