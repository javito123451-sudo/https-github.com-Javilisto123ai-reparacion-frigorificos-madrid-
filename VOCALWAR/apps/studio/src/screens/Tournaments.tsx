import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import { NOTE_NAMES } from '@vocalwar/dsp';
import { useSession } from '../session';

const STATUS: Record<string, string> = { registration: 'Inscripción abierta', running: 'En curso', finished: 'Terminado' };
const refLabel = (r: string) => { const [k, s] = (r ?? 'C:major').split(':'); return `${k} ${s === 'minor' ? 'menor' : s === 'major' ? 'mayor' : s}`; };
const roundName = (r: number, total: number) => (r === total ? 'Final' : r === total - 1 && total > 1 ? 'Semifinal' : `Ronda ${r}`);
const left = (iso: string) => { const ms = new Date(iso).getTime() - Date.now(); if (ms <= 0) return 'plazo vencido'; const h = Math.floor(ms / 3600000); return h >= 1 ? `${h} h restantes` : `${Math.max(1, Math.round(ms / 60000))} min restantes`; };

function MatchCard({ m, me }: { m: any; me?: string }) {
  const row = (name: string | null, score: any, sent: boolean) => (
    <div className={`mrow ${m.winner && m.winner === name ? 'win' : ''} ${name && name === me ? 'me' : ''}`}>
      <b>{name ? `@${name}` : m.status === 'waiting' ? 'Por decidir' : m.bye ? 'Pasa directo' : '—'}</b>
      <em>{score !== null ? Number(score).toFixed(1) : sent ? '✓ enviada' : ''}</em>
    </div>);
  return (
    <div className={`match ${m.status}`} data-testid="match" data-status={m.status}>
      {row(m.a, m.score_a, m.sent_a)}{row(m.b, m.score_b, m.sent_b)}
      <small>{m.status === 'open' ? `Abierto · ${left(m.ends_at)}` : m.status === 'done' ? (m.bye ? 'Bye' : 'Terminado') : 'Esperando rivales'}</small>
    </div>);
}

function Detail({ id, onBack }: { id: number; onBack: () => void }) {
  const { user, toast, refreshProgress } = useSession();
  const [t, setT] = useState<any>(null);
  const [takes, setTakes] = useState<any[]>([]);
  const [pick, setPick] = useState<number | ''>('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { setT(await api.get(`/api/tournaments/${id}`)); } catch (e) { toast((e as Error).message); } }, [id]);
  useEffect(() => { load(); api.get('/api/takes').then((x) => { const w = x.filter((y: any) => /wav/.test(y.mime)); setTakes(w); if (w[0]) setPick(w[0].id); }); }, [id]);
  if (!t) return <div className="card muted">Cargando torneo…</div>;

  const act = async (path: string, ok: string) => { setBusy(true); try { await api.post(`/api/tournaments/${id}/${path}`); toast(ok); await load(); } catch (e) { toast((e as Error).message); } finally { setBusy(false); } };
  const myMatch = t.matches.find((m: any) => m.status === 'open' && (m.a === user?.username || m.b === user?.username));
  const iSent = myMatch && ((myMatch.a === user?.username && myMatch.sent_a) || (myMatch.b === user?.username && myMatch.sent_b));
  const submit = async () => {
    if (!pick || !myMatch) return; setBusy(true);
    try { const r = await api.post(`/api/tournaments/${id}/matches/${myMatch.id}/submit`, { take_id: pick });
      toast(r.matchDone ? (r.youWon ? `¡Ganaste el duelo! (${r.score})` : `Duelo perdido (${r.score})`) : `Toma enviada: ${r.score} pts. Esperando a tu rival.`);
      await load(); refreshProgress(); }
    catch (e) { toast((e as Error).message); } finally { setBusy(false); }
  };
  const byRound: Record<number, any[]> = {};
  for (const m of t.matches) (byRound[m.round] ??= []).push(m);

  return (
    <section className="card" data-testid="tour-detail">
      <header><h2>{t.title}</h2><button className="ghost" onClick={onBack} data-testid="tour-back">← Volver</button></header>
      <p className="muted">{STATUS[t.status]} · se puntúa contra <b>{refLabel(t.song_ref)}</b> · {t.round_hours} h por ronda · organiza @{t.owner}</p>
      {t.status === 'finished' && <div className="champion" data-testid="champion">👑 Campeón: @{t.champion}</div>}

      {t.status === 'registration' && (<>
        <div className="players" data-testid="tour-players">{t.players.map((p: any) => <span key={p.username} className="pill">@{p.username}</span>)}<span className="muted"> {t.players.length}/{t.max_players}</span></div>
        <div className="row">
          {!t.joined && <button className="primary" data-testid="tour-join" disabled={busy} onClick={() => act('join', 'Te has inscrito')}>Unirme</button>}
          {t.owner === user?.username && <button className="primary" data-testid="tour-start" disabled={busy || t.players.length < 2} onClick={() => act('start', '¡Torneo iniciado!')}>Iniciar torneo</button>}
        </div>
        {t.owner === user?.username && t.players.length < 2 && <small className="muted">Necesitas al menos 2 jugadores para empezar.</small>}
      </>)}

      {t.status !== 'registration' && (
        <div className="bracket" data-testid="bracket">
          {Object.entries(byRound).map(([r, ms]) => (
            <div className="round" key={r}><h3>{roundName(+r, t.rounds)}</h3>{ms.map((m) => <MatchCard key={m.id} m={m} me={user?.username} />)}</div>))}
        </div>)}

      {myMatch && (
        <div className="mymatch" data-testid="my-match">
          <h3>Tu partido</h3>
          <p className="muted">{myMatch.a ? `@${myMatch.a}` : '—'} vs {myMatch.b ? `@${myMatch.b}` : '—'} · {left(myMatch.ends_at)}. Envía tu toma <b>sin AutoTune</b>.</p>
          {iSent ? <div className="ok" data-testid="sent-ok">Ya has enviado tu toma. Esperando al rival…</div> : (
            <div className="row">
              <select data-testid="tour-take" value={pick} onChange={(e) => setPick(+e.target.value)}>
                {takes.map((x) => <option key={x.id} value={x.id}>{x.title} · {((x.duration_ms ?? 0) / 1000).toFixed(1)} s</option>)}
                {!takes.length && <option value="">No tienes tomas WAV</option>}
              </select>
              <button className="primary" data-testid="tour-submit" disabled={!pick || busy} onClick={submit}>{busy ? 'Puntuando…' : 'Enviar'}</button>
            </div>)}
        </div>)}
      {t.status === 'running' && !myMatch && t.joined && <small className="muted">No tienes ningún partido abierto ahora mismo.</small>}
    </section>
  );
}

export function Tournaments({ active }: { active: boolean }) {
  const { toast } = useSession();
  const [list, setList] = useState<any[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [form, setForm] = useState({ title: '', size: 8, hours: 24, key: 'C', scale: 'major' });
  const load = async () => { try { setList(await api.get('/api/tournaments')); } catch (e) { toast((e as Error).message); } };
  useEffect(() => { if (active && sel === null) load(); }, [active, sel]);
  const create = async () => {
    try { const t = await api.post('/api/tournaments', { title: form.title, max_players: form.size, round_hours: form.hours, song_ref: `${form.key}:${form.scale}` }); setForm({ ...form, title: '' }); setSel(t.id); }
    catch (e) { toast((e as Error).message); }
  };
  if (sel !== null) return <Detail id={sel} onBack={() => setSel(null)} />;
  return (
    <div className="stack">
      <section className="card"><header><h2>Torneos</h2><button className="ghost" data-testid="tour-refresh" onClick={load}>↻ Actualizar</button></header>
        {list.map((t) => (
          <button key={t.id} className="listrow" data-testid="tour-item" onClick={() => setSel(t.id)}>
            <b>{t.title}</b><span>{STATUS[t.status]} · {t.players}/{t.max_players} jugadores · {refLabel(t.song_ref)}{t.champion ? ` · 👑 @${t.champion}` : ''}</span></button>))}
        {!list.length && <div className="muted">No hay torneos todavía. Crea el primero.</div>}
      </section>
      <section className="card"><header><h2>Crear torneo</h2></header>
        <label className="field">Título<input data-testid="tour-title" maxLength={80} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <div className="keyrow3">
          <label className="field">Jugadores<select data-testid="tour-size" value={form.size} onChange={(e) => setForm({ ...form, size: +e.target.value })}>{[4, 8, 16].map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className="field">Tónica<select value={form.key} onChange={(e) => setForm({ ...form, key: e.target.value })}>{NOTE_NAMES.map((n) => <option key={n}>{n}</option>)}</select></label>
          <label className="field">Escala<select value={form.scale} onChange={(e) => setForm({ ...form, scale: e.target.value })}><option value="major">Mayor</option><option value="minor">Menor</option><option value="minorPentatonic">Pent. menor</option><option value="blues">Blues</option></select></label>
        </div>
        <label className="field">Horas por ronda<select data-testid="tour-hours" value={form.hours} onChange={(e) => setForm({ ...form, hours: +e.target.value })}>{[1, 6, 12, 24, 48, 72].map((n) => <option key={n} value={n}>{n} h</option>)}</select></label>
        <button className="primary full" data-testid="tour-create" disabled={form.title.trim().length < 3} onClick={create}>Crear torneo</button>
      </section>
    </div>
  );
}
