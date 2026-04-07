import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const TenantContext = createContext(null);

export function TenantProvider({ children }) {
  const { user } = useAuth();
  const [tenant, setTenant] = useState(null);
  const [loadingTenant, setLoadingTenant] = useState(false);

  useEffect(() => {
    if (user?.tenantId) {
      setLoadingTenant(true);
      api.get(`/tenants/${user.tenantId}`)
        .then(res => setTenant(res.data.tenant))
        .catch(() => setTenant(null))
        .finally(() => setLoadingTenant(false));
    } else {
      setTenant(null);
    }
  }, [user?.tenantId]);

  return (
    <TenantContext.Provider value={{ tenant, loadingTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  return useContext(TenantContext);
}
