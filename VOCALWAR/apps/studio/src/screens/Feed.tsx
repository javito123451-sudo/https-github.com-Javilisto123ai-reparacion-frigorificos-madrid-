import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { playTake, stopAll } from '../audio/remote';
import { useSession } from '../session';

interface Post { id: number; caption: string; take_id: number; created_at: string; username: string; display_name: string; likes: number; comments: number; liked_by_me: boolean }

function PostCard({ post, onProfile }: { post: Post; onProfile: (u: string) => void }) {
  const { toast, user } = useSession();
  const [p, setP] = useState(post);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [text, setText] = useState('');
  const stopRef = useRef<(() => void) | null>(null);

  const toggle = async () => {
    if (playing) { stopRef.current?.(); return; }
    try { stopRef.current = await playTake(p.take_id, () => setPlaying(false)); setPlaying(true); }
    catch (e) { toast((e as Error).message || 'No se pudo reproducir'); }
  };
  const like = async () => {
    const r = await api[p.liked_by_me ? 'del' : 'post'](`/api/posts/${p.id}/like`);
    setP({ ...p, likes: r.likes, liked_by_me: !p.liked_by_me });
  };
  const loadComments = async () => { setOpen(!open); if (!open) setComments(await api.get(`/api/posts/${p.id}/comments`)); };
  const send = async () => {
    if (!text.trim()) return;
    try { await api.post(`/api/posts/${p.id}/comments`, { body: text }); setText(''); setComments(await api.get(`/api/posts/${p.id}/comments`)); setP({ ...p, comments: p.comments + 1 }); }
    catch (e) { toast((e as Error).message); }
  };
  useEffect(() => () => { stopRef.current?.(); }, []);

  return (
    <article className="post" data-testid="post">
      <div className={`orb ${playing ? 'on' : ''}`} onClick={toggle} role="button" aria-label={playing ? 'Pausar' : 'Reproducir'} data-testid="post-play">
        <div className="bars">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ animationDelay: `${(i * 67) % 600}ms` }} />)}</div>
        <span className="playicon">{playing ? '■' : '▶'}</span>
      </div>
      <div className="post-meta">
        <button className="link" onClick={() => onProfile(p.username)} data-testid="post-user">@{p.username}</button>
        <p>{p.caption || <span className="muted">Sin descripción</span>}</p>
      </div>
      <div className="post-actions">
        <button data-testid="post-like" className={p.liked_by_me ? 'liked' : ''} onClick={like} aria-pressed={p.liked_by_me}>♥ <b data-testid="post-likes">{p.likes}</b></button>
        <button data-testid="post-comments-btn" onClick={loadComments}>💬 <b>{p.comments}</b></button>
      </div>
      {open && (
        <div className="comments" data-testid="comments">
          {comments.map((c) => <div key={c.id} className="comment"><b>@{c.username}</b> {c.body}</div>)}
          {!comments.length && <div className="muted">Sé el primero en comentar.</div>}
          <div className="row"><input data-testid="comment-input" maxLength={500} placeholder="Escribe un comentario…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
            <button className="primary" data-testid="comment-send" onClick={send} disabled={!user}>Enviar</button></div>
        </div>
      )}
    </article>
  );
}

export function Feed({ onProfile, active }: { onProfile: (u: string) => void; active: boolean }) {
  const [tab, setTab] = useState<'all' | 'following'>('all');
  const [items, setItems] = useState<Post[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const load = useCallback(async (reset: boolean, before?: number | null) => {
    setLoading(true); setErr('');
    try {
      const r = await api.get(`/api/feed?limit=10&following=${tab === 'following'}${before ? `&before=${before}` : ''}`);
      setItems((prev) => (reset ? r.items : [...prev, ...r.items])); setNext(r.next);
    } catch (e) { setErr((e as Error).message); } finally { setLoading(false); }
  }, [tab]);
  useEffect(() => { if (active) load(true); else stopAll(); }, [active, load]);

  return (
    <div className="feed-wrap">
      <div className="seg"><button data-testid="feed-all" className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>Para ti</button>
        <button data-testid="feed-following" className={tab === 'following' ? 'on' : ''} onClick={() => setTab('following')}>Siguiendo</button></div>
      {err && <div className="error">{err}</div>}
      <div className="feed" data-testid="feed">
        {items.map((p) => <PostCard key={p.id} post={p} onProfile={onProfile} />)}
        {!items.length && !loading && <div className="empty">Aún no hay publicaciones{tab === 'following' ? ' de gente a la que sigues' : ''}.<br />Graba en el Studio y publica desde tu perfil.</div>}
        {next && <button className="ghost more" onClick={() => load(false, next)} disabled={loading}>{loading ? '…' : 'Cargar más'}</button>}
      </div>
    </div>
  );
}
