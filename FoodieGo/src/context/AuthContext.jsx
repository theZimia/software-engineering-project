// context/AuthContext.jsx
// ---------------------------------------------------------------------------
// React Context = a way to share data with EVERY component without passing props
// down level by level. Here we share "who is logged in".
//
// Any component can write:   const { user, login, logout } = useAuth();
//
// How the login works:
//   1. login() sends the student ID + password to the API.
//   2. The API answers with a JWT token and the user's public data.
//   3. We save the token in localStorage (so a page refresh keeps you logged in)
//      and the user in React state (so the navbar updates instantly).
//   4. api.js attaches the token to every later request.
// ---------------------------------------------------------------------------

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, clearToken, getToken, setToken, setUnauthorizedHandler } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // While we are checking a saved token with the server, pages must wait ("loading").
  const [loading, setLoading] = useState(Boolean(getToken()));

  // When the website opens: if a token is saved, ask the server who it belongs to.
  useEffect(() => {
    if (!getToken()) return;
    authApi
      .getMe()
      .then((data) => setUser(data.user))
      .catch(() => clearToken()) // expired or invalid token -> start logged out
      .finally(() => setLoading(false));
  }, []);

  // If ANY later request is answered with "401 unauthorized", log the user out.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearToken();
      setUser(null);
    });
  }, []);

  const value = useMemo(() => {
    // Shared by login and register: store the token and remember the user.
    function startSession(data) {
      setToken(data.token);
      setUser(data.user);
      return data.user;
    }

    return {
      user, // null when nobody is logged in
      loading,
      isAdmin: user?.role === 'admin',
      login: async (studentId, password) => startSession(await authApi.login({ studentId, password })),
      register: async (formValues) => startSession(await authApi.register(formValues)),
      logout: () => {
        clearToken();
        setUser(null);
      },
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// A custom hook so components can simply call useAuth().
// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
