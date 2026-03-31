import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, tokenStore, merchantApi } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,        setUserState]  = useState(null);
  const [merchant,    setMerchant]   = useState(null);
  const [selectedVpa, setSelectedVpa]= useState(null);
  const [loading,     setLoading]    = useState(true);

  // Restore session on mount
  useEffect(() => {
    const tokens  = tokenStore.get();
    const payload = tokenStore.getPayload();
    if (tokens && payload) {
      setUserState(payload);
      const vpa = localStorage.getItem('idbi_selected_vpa');
      if (vpa) setSelectedVpa(vpa);
    }
    setLoading(false);
  }, []);

  // Called by Callback.jsx after successful token exchange
  const setUser = useCallback((payload) => {
    setUserState(payload);
  }, []);

  const logout = useCallback(() => {
    authApi.logout();
    setUserState(null); setMerchant(null); setSelectedVpa(null);
    localStorage.removeItem('idbi_selected_vpa');
  }, []);

  const fetchMerchant = useCallback(async (vpaId) => {
    if (!vpaId) return null;
    try {
      const res  = await merchantApi.fetchById({ vpa_id: vpaId });
      const data = res.data?.data?.[0] || null;
      setMerchant(data);
      return data;
    } catch { return null; }
  }, []);

  const selectVpa = useCallback((vpa) => {
    setSelectedVpa(vpa);
    localStorage.setItem('idbi_selected_vpa', vpa);
  }, []);

  return (
    <AuthContext.Provider value={{
      user, merchant, selectedVpa, loading,
      setUser, logout, fetchMerchant, selectVpa,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
