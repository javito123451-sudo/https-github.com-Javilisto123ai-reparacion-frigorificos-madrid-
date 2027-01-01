import { useEffect, useState } from 'react';
import { api } from '../api';
import { useSession } from '../session';

export function Shop({ active, onUse }: { active: boolean; onUse: (item: any) => void }) {
  const { progress, refreshProgress, toast, user } = useSession();
  const [items, setItems] = useState<any[]>([]);
  const load = async () => { try { setItems(await api.get('/api/shop')); await refreshProgress(); } catch (e) { toast((e as Error).message); } };
  useEffect(() => { if (active) load(); }, [active]);
  const buy = async (it: any) => { try { await api.post(`/api/shop/${it.code}/buy`); toast(`Comprado: ${it.name}`); await load(); } catch (e) { toast((e as Error).message); } };
  const KIND: Record<string, string> = { vocal_effect: 'Efecto vocal', theme: 'Tema', badge: 'Insignia' };
  return (
    <div className="stack">
      <section className="card"><header><h2>Tienda</h2><span className="badge" data-testid="coins">🪙 {progress?.coins ?? 0}</span></header>
        <p className="muted">Las monedas se ganan compitiendo, publicando y desbloqueando logros. Sin dinero real.</p>
        {items.map((it) => {
          const locked = it.premium_only && user?.plan !== 'premium';
          return (
            <div className="shop-item" key={it.code} data-testid="shop-item">
              <div><b>{it.name}</b><small>{KIND[it.kind]}{it.premium_only ? ' · Premium' : ''}</small></div>
              {it.owned
                ? (it.kind === 'vocal_effect' ? <button data-testid={`use-${it.code}`} className="primary" onClick={() => onUse(it)}>Usar en Studio</button> : <span className="ok">Tuyo ✓</span>)
                : <button data-testid={`buy-${it.code}`} disabled={locked} onClick={() => buy(it)}>{locked ? '🔒 Premium' : `🪙 ${it.price_coins}`}</button>}
            </div>);
        })}
      </section>
    </div>
  );
}
