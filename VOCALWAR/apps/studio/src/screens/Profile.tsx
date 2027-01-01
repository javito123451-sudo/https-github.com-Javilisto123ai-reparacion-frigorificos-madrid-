import { useEffect, useState } from 'react';
import { api } from '../api';
import { useSession } from '../session';

const BAR = (p: any) => Math.max(0, Math.min(100, ((p.xp - p.level_start_xp) / (p.next_level_xp - p.level_start_xp)) * 100));

export function Profile({ username, active, onBack }: { username: string | null; active: boolean; onBack: () => void }) {
  const { user, progress, refreshProgress, logout, toast } = useSession();
  const target = username ?? user?.username ?? '';
  const mine = target === user?.username;
  const [p, setP] = useState<any>(null);
  const [takes, setTakes] = useState<any[]>([]);
  const [caption, setCaption] = useState<Record<number, string>>({});
  const load = async () => {
    try { setP(await api.get(`/api/users/${target}`)); if (mine) { setTakes(await api.get('/api/takes')); await refreshProgress(); } }
    catch (e) { toast((e as Error).message); }
  };
  useEffect(() => { if (active && target) load(); }, [active, target]);
  const follow = async () => { try { await api[p.followed_by_me ? 'del' : 'post'](`/api/users/${target}/follow`); await load(); } catch (e) { toast((e as Error).message); } };
  const publish = async (t: any) => {
    try { const r = await api.post('/api/posts', { take_id: t.id, caption: caption[t.id] ?? '' }); toast(r.unlocked ? `${r.unlocked.badge} Logro: ${r.unlocked.title}` : 'Publicado en el feed'); await load(); }
    catch (e) { toast((e as Error).message); }
  };
  const remove = async (t: any) => { try { await api.del(`/api/takes/${t.id}`); await load(); } catch (e) { toast((e as Error).message); } };
  if (!p) return <div className="card muted">Cargando perfil…</div>;
  return (
    <div className="stack">
      <section className="card profile">
        {!mine && <button className="ghost" onClick={onBack}>← Volver</button>}
        <div className="avatar">{p.username[0].toUpperCase()}</div>
        <h1 data-testid="profile-name">@{p.username}</h1>
        <div className="stats"><div><b data-testid="followers">{p.followers}</b>seguidores</div><div><b>{p.following}</b>siguiendo</div><div><b>{p.posts}</b>posts</div></div>
        {!mine && <button className={p.followed_by_me ? 'ghost full' : 'primary full'} data-testid="follow" onClick={follow}>{p.followed_by_me ? 'Siguiendo ✓' : 'Seguir'}</button>}
        {mine && progress && (<>
          <div className="lvl" data-testid="level">Nivel {progress.level}<small>{progress.xp} XP · 🪙 {progress.coins}</small></div>
          <div className="xpbar"><i style={{ width: `${BAR(progress)}%` }} /></div>
          <small className="muted">{progress.next_level_xp - progress.xp} XP para el nivel {progress.level + 1}</small>
        </>)}
      </section>
      {mine && progress && (
        <section className="card"><header><h2>Logros ({progress.achievements.length})</h2></header>
          <div className="badges" data-testid="achievements">{progress.achievements.map((a: any) => <div key={a.code} className="ach" title={a.title}><span>{a.badge}</span><small>{a.title}</small></div>)}
            {!progress.achievements.length && <span className="muted">Graba, compite y publica para desbloquear logros.</span>}</div></section>)}
      {mine && (
        <section className="card"><header><h2>Mis tomas</h2></header>
          {takes.map((t) => (
            <div className="take" key={t.id} data-testid="take">
              <div><b>{t.title}</b><small>{((t.duration_ms ?? 0) / 1000).toFixed(1)} s · {t.is_public ? 'pública' : 'privada'}</small></div>
              <input data-testid="take-caption" placeholder="Descripción del post" maxLength={300} value={caption[t.id] ?? ''} onChange={(e) => setCaption({ ...caption, [t.id]: e.target.value })} />
              <div className="row"><button className="primary" data-testid="take-publish" onClick={() => publish(t)}>Publicar</button><button className="ghost" data-testid="take-delete" onClick={() => remove(t)}>Borrar</button></div>
            </div>))}
          {!takes.length && <div className="muted">Aún no has guardado tomas. Hazlo desde el Studio.</div>}
        </section>)}
      {mine && <button className="ghost full" data-testid="logout" onClick={logout}>Cerrar sesión</button>}
    </div>
  );
}
