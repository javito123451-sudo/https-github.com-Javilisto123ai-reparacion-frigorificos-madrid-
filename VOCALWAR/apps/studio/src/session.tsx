import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken, User } from './api';

interface Session { user: User | null; loading: boolean; login: (email: string, pw: string) => Promise<void>; register: (email: string, username: string, pw: string) => Promise<void>; logout: () => void;
  progress: any; refreshProgress: () => Promise<void>; toast: (m: string) => void; }
const Ctx = createContext<Session>(null as unknown as Session);
export const useSession = () => useContext(Ctx);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!getToken());
  const [progress, setProgress] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const toast = useCallback((m: string) => { setMsg(m); setTimeout(() => setMsg(''), 3800); }, []);

  const refreshProgress = useCallback(async () => { try { setProgress(await api.get('/api/me/progress')); } catch { /* sin sesión */ } }, []);
  const logout = useCallback(() => { setToken(null); setUser(null); setProgress(null); }, []);

  useEffect(() => {
    window.addEventListener('vocalwar:logout', logout);
    if (getToken()) api.get('/api/me').then((u) => { setUser(u); refreshProgress(); }).catch(() => setToken(null)).finally(() => setLoading(false));
    return () => window.removeEventListener('vocalwar:logout', logout);
  }, [logout, refreshProgress]);

  const enter = async (r: { token: string; user: User }) => { setToken(r.token); setUser(r.user); await refreshProgress(); };
  const value: Session = {
    user, loading, progress, refreshProgress, toast, logout,
    login: async (email, password) => enter(await api.post('/api/auth/login', { email, password })),
    register: async (email, username, password) => enter(await api.post('/api/auth/register', { email, username, password })),
  };
  return <Ctx.Provider value={value}>{children}{msg && <div className="toast" role="status" data-testid="toast">{msg}</div>}</Ctx.Provider>;
}

/** Muestra avisos de XP/logros devueltos por la API. */
export function announce(toast: (m: string) => void, r: any) {
  const parts: string[] = [];
  const un = [r?.unlocked].flat().filter(Boolean);
  for (const a of un) parts.push(`${a.badge} Logro: ${a.title} (+${a.reward_coins} 🪙)`);
  if (r?.progress) parts.push(`Nivel ${r.progress.level} · ${r.progress.xp} XP`);
  if (parts.length) toast(parts.join('  ·  '));
}
