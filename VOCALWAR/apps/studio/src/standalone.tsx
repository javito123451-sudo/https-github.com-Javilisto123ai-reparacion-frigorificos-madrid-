import { createRoot } from 'react-dom/client';
import { Studio } from './screens/Studio';
import { SessionProvider } from './session';
import './styles.css';

/** Versión de un solo archivo: solo el Vocal Studio (todo el DSP corre en el navegador; sin servidor ni cuentas). */
createRoot(document.getElementById('root')!).render(
  <SessionProvider>
    <div className="app shell" style={{ paddingBottom: 28 }}>
      <header className="top"><div className="logo"><span>VOCAL</span><b>WAR</b></div><div className="sub">VOCAL STUDIO</div></header>
      <Studio effect={null} onEffectApplied={() => {}} standalone />
    </div>
  </SessionProvider>,
);
