import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import api, { setToken, clearToken } from '../services/api';
import { logout as firebaseLogout } from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const idToken = await firebaseUser.getIdToken();
          const res = await api.post('/auth/login', { idToken });
          const { token: jwt, user: userData } = res.data;
          setToken(jwt);
          setTokenState(jwt);
          setUser(userData);
        } catch (err) {
          console.error('Auth sync failed:', err.message);
          clearToken();
          setUser(null);
          setTokenState(null);
        }
      } else {
        clearToken();
        setUser(null);
        setTokenState(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function loginSuccess(jwt, userData) {
    setToken(jwt);
    setTokenState(jwt);
    setUser(userData);
  }

  async function logout() {
    await firebaseLogout();
    clearToken();
    setUser(null);
    setTokenState(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, loginSuccess, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
