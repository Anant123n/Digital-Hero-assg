import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL ?? '';
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('golf_token') || '');
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === 'admin';
  const isSubscribed = user?.subscriptionStatus === 'active';

  const loadUser = async (authToken) => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/users/profile`, {
        headers: { token: authToken },
      });
      if (data.success) setUser(data.user);
    } catch {
      logout();
    }
  };

  useEffect(() => {
    const init = async () => {
      if (token) {
        await loadUser(token);
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('golf_token', authToken);
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('golf_token');
  };

  const refreshUser = () => {
    if (token) loadUser(token);
  };

  const value = {
    backendUrl,
    user,
    token,
    isAdmin,
    isSubscribed,
    loading,
    login,
    logout,
    refreshUser,
    setUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};


