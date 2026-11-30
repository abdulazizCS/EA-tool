import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './api.js';
import { canApprove, canModel, canEditRegisters } from '@shared/model.js';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [meta, setMeta] = useState(null);
  const [settings, setSettings] = useState({});

  const loadMeta = useCallback(async () => {
    const [m, s] = await Promise.all([api.get('/metamodel'), api.get('/settings')]);
    setMeta(m); setSettings(s);
  }, []);

  useEffect(() => {
    (async () => {
      if (getToken()) {
        try { setUser(await api.get('/auth/me')); await loadMeta(); } catch { setToken(null); }
      }
      setReady(true);
    })();
    const onLogout = () => { setUser(null); setMeta(null); };
    window.addEventListener('ea:logout', onLogout);
    return () => window.removeEventListener('ea:logout', onLogout);
  }, [loadMeta]);

  const login = async (username, password) => {
    const r = await api.post('/auth/login', { username, password });
    setToken(r.token);
    setUser(await api.get('/auth/me'));
    await loadMeta();
  };
  const logout = async () => { try { await api.post('/auth/logout'); } catch { /* ignore */ } setToken(null); setUser(null); setMeta(null); };

  const value = useMemo(() => {
    const typeMap = Object.fromEntries((meta?.types || []).map((t) => [t.code, t]));
    const relMap = Object.fromEntries((meta?.relTypes || []).map((r) => [r.code, r]));
    const domainColor = (code) => meta?.domains?.find((d) => d.code === code)?.color || '#64748b';
    return {
      user, ready, meta, settings, login, logout, reloadMeta: loadMeta, setUser,
      typeMap, relMap, domainColor,
      can: {
        model: user && canModel(user.role),
        approve: user && canApprove(user.role),
        registers: user && canEditRegisters(user.role),
        admin: user?.role === 'admin',
      },
      requireApproval: settings.require_approval === 'true',
    };
  }, [user, ready, meta, settings, login, logout, loadMeta]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
