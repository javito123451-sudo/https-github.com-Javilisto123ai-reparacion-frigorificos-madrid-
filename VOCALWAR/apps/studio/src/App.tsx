import { useState } from 'react';
import { SessionProvider, useSession } from './session';
import { Auth } from './screens/Auth';
import { Studio } from './screens/Studio';
import { Feed } from './screens/Feed';
import { Compete } from './screens/Compete';
import { Ranking } from './screens/Ranking';
import { Shop } from './screens/Shop';
import { Profile } from './screens/Profile';

type Tab = 'studio' | 'feed' | 'compete' | 'rank' | 'shop' | 'me';
const TABS: { id: Tab; icon: string; label: string; auth: boolean }[] = [
  { id: 'studio', icon: '🎙', label: 'Studio', auth: false }, { id: 'feed', icon: '▶', label: 'Feed', auth: true },
  { id: 'compete', icon: '⚔', label: 'Competir', auth: true }, { id: 'rank', icon: '🏆', label: 'Ranking', auth: true },
  { id: 'shop', icon: '🪙', label: 'Tienda', auth: true }, { id: 'me', icon: '👤', label: 'Perfil', auth: false },
];

function Shell() {
  const { user, loading, progress } = useSession();
  const [tab, setTab] = useState<Tab>('studio');
  const [profileOf, setProfileOf] = useState<string | null>(null);
  const [effect, setEffect] = useState<any>(null);
  const openProfile = (u: string) => { setProfileOf(u); setTab('me'); };
  const go = (t: Tab) => { if (t === 'me') setProfileOf(null); setTab(t); };

  const gate = (t: Tab, node: JSX.Element) => (
    <div className={tab === t ? 'screen' : 'screen hidden'} data-screen={t}>
      {TABS.find((x) => x.id === t)!.auth && !user ? <div className="card muted" data-testid="need-login">Inicia sesión en la pestaña «Perfil» para usar esta sección.</div> : node}
    </div>);

  return (
    <div className="app shell">
      <header className="top">
        <div className="logo"><span>VOCAL</span><b>WAR</b></div>
        {user ? <div className="chip-user" data-testid="hud">Nv {progress?.level ?? 1} · 🪙 {progress?.coins ?? 0}</div> : <div className="sub">VOCAL STUDIO</div>}
      </header>
      <main>
        <div className={tab === 'studio' ? 'screen' : 'screen hidden'} data-screen="studio"><Studio effect={effect} onEffectApplied={() => setEffect(null)} /></div>
        {gate('feed', <Feed active={tab === 'feed'} onProfile={openProfile} />)}
        {gate('compete', <Compete active={tab === 'compete'} />)}
        {gate('rank', <Ranking active={tab === 'rank'} onProfile={openProfile} />)}
        {gate('shop', <Shop active={tab === 'shop'} onUse={(it) => { setEffect(it); setTab('studio'); }} />)}
        <div className={tab === 'me' ? 'screen' : 'screen hidden'} data-screen="me">
          {loading ? <div className="card muted">Cargando…</div> : user ? <Profile username={profileOf} active={tab === 'me'} onBack={() => { setProfileOf(null); setTab('feed'); }} /> : <Auth />}
        </div>
      </main>
      <nav className="tabbar" aria-label="Navegación">
        {TABS.map((t) => <button key={t.id} data-testid={`tab-${t.id}`} className={tab === t.id ? 'on' : ''} onClick={() => go(t.id)}><span>{t.icon}</span>{t.label}</button>)}
      </nav>
    </div>
  );
}
export const App = () => <SessionProvider><Shell /></SessionProvider>;
