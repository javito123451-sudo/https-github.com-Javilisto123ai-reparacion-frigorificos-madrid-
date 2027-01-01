import { useEffect, useState } from 'react';
import { api } from '../api';
import { levelFor } from '../level';
import { useSession } from '../session';

export function Ranking({ active, onProfile }: { active: boolean; onProfile: (u: string) => void }) {
  const { user, toast } = useSession();
  const [g, setG] = useState<any[]>([]), [t, setT] = useState<any[]>([]);
  const [name, setName] = useState('');
  const load = async () => { try { setG(await api.get('/api/rankings/global')); setT(await api.get('/api/rankings/teams')); } catch (e) { toast((e as Error).message); } };
  useEffect(() => { if (active) load(); }, [active]);
  const create = async () => { try { await api.post('/api/teams', { name }); setName(''); await load(); toast('Equipo creado'); } catch (e) { toast((e as Error).message); } };
  return (
    <div className="stack">
      <section className="card"><header><h2>Clasificación global</h2></header>
        <ol className="board" data-testid="global-board">
          {g.map((r, i) => <li key={r.username} className={r.username === user?.username ? 'me' : ''}><span>#{i + 1}</span>
            <button className="link" onClick={() => onProfile(r.username)}>@{r.username}</button><em>Nv {levelFor(r.xp)} · {r.xp} XP</em></li>)}
          {!g.length && <li className="muted">Sin datos todavía.</li>}
        </ol></section>
      <section className="card"><header><h2>Equipos</h2></header>
        <ol className="board">{t.map((r, i) => <li key={r.name}><span>#{i + 1}</span><b>{r.name}</b><em>{r.avg_score} pts · {r.entries} part.</em></li>)}
          {!t.length && <li className="muted">Aún no hay equipos.</li>}</ol>
        <div className="row"><input data-testid="team-name" placeholder="Nombre del equipo" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="primary" data-testid="team-create" disabled={name.trim().length < 3} onClick={create}>Crear</button></div>
      </section>
    </div>
  );
}
