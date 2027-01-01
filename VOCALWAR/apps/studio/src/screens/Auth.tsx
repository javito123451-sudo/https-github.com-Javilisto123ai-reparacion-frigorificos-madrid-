import { FormEvent, useState } from 'react';
import { useSession } from '../session';

export function Auth() {
  const { login, register } = useSession();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(''), [username, setUsername] = useState(''), [pw, setPw] = useState('');
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { mode === 'login' ? await login(email, pw) : await register(email, username, pw); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  return (
    <form className="card auth" onSubmit={submit} data-testid="auth-form">
      <header><h2>{mode === 'login' ? 'Entrar' : 'Crear cuenta'}</h2></header>
      <p className="muted">Inicia sesión para guardar tus tomas, competir, publicar y subir de nivel.</p>
      <label className="field">Email<input data-testid="auth-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {mode === 'register' && <label className="field">Usuario (3-20: letras, números, _)<input data-testid="auth-username" required pattern="[A-Za-z0-9_]{3,20}" value={username} onChange={(e) => setUsername(e.target.value)} /></label>}
      <label className="field">Contraseña (mín. 8)<input data-testid="auth-password" type="password" required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      {err && <div className="error" role="alert" data-testid="auth-error">{err}</div>}
      <button className="primary full" data-testid="auth-submit" disabled={busy}>{busy ? '…' : mode === 'login' ? 'Entrar' : 'Registrarme'}</button>
      <button type="button" className="ghost full" data-testid="auth-switch" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>
        {mode === 'login' ? '¿Sin cuenta? Regístrate' : '¿Ya tienes cuenta? Entra'}
      </button>
    </form>
  );
}
