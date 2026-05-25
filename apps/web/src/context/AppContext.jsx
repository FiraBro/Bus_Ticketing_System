import { useState, useEffect, useCallback, createContext, useContext } from "react";

const AppCtx = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [toasts, setToasts] = useState([]);
  
  const toast = useCallback((msg, type = 'default') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const login = useCallback(u => setUser(u), []);
  const logout = useCallback(() => { setUser(null); }, []);

  return (
    <AppCtx.Provider value={{ user, login, logout, toast, toasts }}>
      {children}
    </AppCtx.Provider>
  );
}

export const useApp = () => useContext(AppCtx);
