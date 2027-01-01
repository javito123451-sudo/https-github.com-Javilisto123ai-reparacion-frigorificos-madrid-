import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { NOTE_NAMES } from '@vocalwar/dsp';
import { announce, useSession } from '../session';
import { Tournaments } from './Tournaments';

const MODES: Record<string, string> = { solo: 'Solo', versus: 'Versus 1v1', battle: 'Battle', duet: 'Dueto', team: 'Equipos', daily: 'Reto diario', tournament: 'Torneo' };
const refLabel = (r: string) => { const [k, s] = (r ?? 'C:major').split(':'); return `${k} ${s === 'minor' ? 'menor' : s === 'major' ? 'mayor' : s}`; };

function Live({ room, username, lastScore }: { room: string; username: string; lastScore: number | null }) {
  const [users, setUsers] = useState<string[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const ws = useRef<WebSocket | null>(null);
  useEffect(() => {
    const w = new WebSocket(api.wsUrl(room)); ws.current = w;
    w.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.type === 'presence') setUsers(m.users);
      else setLog((l) => [`${m.from}: ${m.type === 'score' ? `puntuación ${m.data}` : m.type === 'ready' ? '¡listo!' : m.data}`, ...l].slice(0, 8));
    };
    return () => w.close();
  }, [room]);
  useEffect(() => { if (lastScore !== null && ws.current?.readyState === 1) ws.current.send(JSON.stringify({ type: 'score', data: String(lastScore) })); }, [lastScore]);
  return (
    <div className="live-room" data-testid="live-room">
      <div className="muted">Sala en vivo · conectados: <b data-testid="live-users">{users.join(', ') || '…'}</b> {users.includes(username) ? '' : ''}</div>
      <div className="row"><button onClick={() => ws.current?.send(JSON.stringify({ type: 'ready' }))} data-testid="live-ready">¡Estoy listo!</button></div>
      {log.map((l, i) => <div key={i} className="comment" data-testid="live-msg">{l}</div>)}
    </div>
  );
}

function Detail({ comp, onBack }: { comp: any; onBack: () => void }) {
  const { user, toast, refreshProgress } = useSession();
  const [board, setBoard] = useState<any[]>([]);
  const [takes, setTakes] = useState<any[]>([]);
  const [pick, setPick] = useState<number | ''>('');
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const loadBoard = async () => setBoard(await api.get(`/api/competitions/${comp.id}/leaderboard`));
  useEffect(() => { loadBoard(); api.get('/api/takes').then((t) => { const w = t.filter((x: any) => /wav/.test(x.mime)); setTakes(w); if (w[0]) setPick(w[0].id); }); }, [comp.id]);
  const mine = board.find((b) => b.username === user?.username);
  const join = async () => {
    if (!pick) return; setBusy(true);
    try { const r = await api.post(`/api/competitions/${comp.id}/entries`, { take_id: pick }); setScore(r.pitch_score); announce(toast, r); refreshProgress(); await loadBoard(); }
    catch (e) { toast((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <section className="card" data-testid="comp-detail">
      <header><h2>{comp.mode === 'daily' ? comp.title : `${MODES[comp.mode]} · ${comp.title}`}</h2><button className="ghost" onClick={onBack} data-testid="comp-back">← Volver</button></header>
      <p className="muted">Se puntúa tu afinación respecto a <b>{refLabel(comp.song_ref)}</b>. Sube la toma <b>sin AutoTune</b> (botón «Guardar original» del Studio).</p>
      {mine ? <div className="ok" data-testid="my-score">Tu puntuación: <b>{mine.pitch_score}</b> · puesto #{mine.rank}</div> : (
        <div className="row">
          <select data-testid="take-pick" value={pick} onChange={(e) => setPick(+e.target.value)}>
            {takes.map((t) => <option key={t.id} value={t.id}>{t.title} · {((t.duration_ms ?? 0) / 1000).toFixed(1)} s</option>)}
            {!takes.length && <option value="">No tienes tomas WAV guardadas</option>}
          </select>
          <button className="primary" data-testid="join" disabled={!pick || busy} onClick={join}>{busy ? 'Puntuando…' : 'Participar'}</button>
        </div>)}
      <h3>Clasificación</h3>
      <ol className="board" data-testid="board">
        {board.map((b) => <li key={b.username} className={b.username === user?.username ? 'me' : ''}><span>#{b.rank}</span><b>@{b.username}</b><em>{b.pitch_score}</em></li>)}
        {!board.length && <li className="muted">Nadie ha participado todavía.</li>}
      </ol>
      {['versus', 'battle', 'duet', 'team'].includes(comp.mode) && user && <Live room={`comp-${comp.id}`} username={user.username} lastScore={score} />}
    </section>
  );
}

export function Compete({ active }: { active: boolean }) {
  const { toast } = useSession();
  const [list, setList] = useState<any[]>([]);
  const [daily, setDaily] = useState<any>(null);
  const [sel, setSel] = useState<any>(null);
  const [section, setSection] = useState<'comp' | 'tour'>('comp');
  const [form, setForm] = useState({ mode: 'versus', title: '', key: 'C', scale: 'major' });
  const load = async () => { try { setDaily(await api.get('/api/challenges/daily')); setList(await api.get('/api/competitions')); } catch (e) { toast((e as Error).message); } };
  useEffect(() => { if (active && !sel) load(); }, [active, sel]);
  const create = async () => {
    try { const c = await api.post('/api/competitions', { mode: form.mode, title: form.title, song_ref: `${form.key}:${form.scale}` }); setForm({ ...form, title: '' }); setSel(c); }
    catch (e) { toast((e as Error).message); }
  };
  if (sel) return <Detail comp={sel} onBack={() => setSel(null)} />;
  const tabs = (
    <div className="seg"><button data-testid="sec-comp" className={section === 'comp' ? 'on' : ''} onClick={() => setSection('comp')}>Competiciones</button>
      <button data-testid="sec-tour" className={section === 'tour' ? 'on' : ''} onClick={() => setSection('tour')}>Torneos</button></div>);
  if (section === 'tour') return <div>{tabs}<Tournaments active={active} /></div>;
  return (
    <div className="stack">{tabs}
      {daily && (
        <section className="card daily">
          <header><h2>Reto diario</h2><span className="badge">{refLabel(daily.song_ref)}</span></header>
          <p>{daily.title}. Canta en {refLabel(daily.song_ref)} y suma XP y monedas.</p>
          <button className="primary full" data-testid="daily-open" onClick={() => setSel(daily)}>Participar</button>
        </section>)}
      <section className="card">
        <header><h2>Competiciones abiertas</h2></header>
        {list.filter((c) => c.mode !== 'daily').map((c) => (
          <button key={c.id} className="listrow" data-testid="comp-item" onClick={() => setSel(c)}>
            <b>{c.title}</b><span>{MODES[c.mode]} · {refLabel(c.song_ref)} · {c.entries} part.</span></button>))}
        {!list.filter((c) => c.mode !== 'daily').length && <div className="muted">No hay competiciones abiertas. Crea la primera.</div>}
      </section>
      <section className="card">
        <header><h2>Crear competición</h2></header>
        <label className="field">Título<input data-testid="comp-title" maxLength={80} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <div className="keyrow3">
          <label className="field">Modo<select data-testid="comp-mode" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
            {Object.entries(MODES).filter(([k]) => k !== 'daily').map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="field">Tónica<select value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })}>{NOTE_NAMES.map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className="field">Escala<select value={form.scale} onChange={(e) => setForm({ ...form, scale: e.target.value })}><option value="major">Mayor</option><option value="minor">Menor</option><option value="minorPentatonic">Pent. menor</option><option value="majorPentatonic">Pent. mayor</option><option value="blues">Blues</option></select></label>
        </div>
        <button className="primary full" data-testid="comp-create" disabled={form.title.trim().length < 3} onClick={create}>Crear</button>
      </section>
    </div>
  );
}
