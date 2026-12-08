import { useState } from 'react';
import { Gift, KeyRound, QrCode, ScrollText, Sparkles, User } from 'lucide-react';
import { loginAccount, registerAccount } from '../lib/api';
import type { LetterData, UserAccount } from '../types';
import {
  DiamondSparkle,
  EsperanzaMosaicRibbon,
  LayeredGoldStar,
  StarburstEight,
} from './NavidadMotifs';

interface AuthScreenProps {
  onAuthenticated: (user: UserAccount, letter: LetterData) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = username.trim();
    if (cleanName.length < 2) {
      setError('Escribí un nombre de al menos 2 caracteres.');
      return;
    }
    if (password.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await registerAccount(cleanName, password)
          : await loginAccount(cleanName, password);

      if (!res.ok || !res.user || !res.letter) {
        setError(res.error || 'No se pudo completar el acceso.');
        return;
      }
      onAuthenticated(res.user, res.letter);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión con la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      {/* Signature Navidad Esperanza Editorial Lockup */}
      <div style={{ textAlign: 'center', marginBottom: 26, maxWidth: 740 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <DiamondSparkle size={18} color="#F5E1A4" className="star-pulse-2" />
          <StarburstEight size={50} color="#FFFFFF" accent="#F5E1A4" className="star-pulse-1" />
          <DiamondSparkle size={18} color="#F5E1A4" className="star-pulse-2" />
        </div>

        <div
          style={{
            fontSize: '0.82rem',
            fontWeight: 700,
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: '#F5E1A4',
            marginBottom: 4,
          }}
        >
          ESCRIBIENDO LA
        </div>

        <h1
          className="font-display gold-shimmer-text"
          style={{
            fontSize: 'clamp(2.55rem, 6vw, 4.35rem)',
            lineHeight: 1.04,
            margin: '0 0 8px',
            letterSpacing: '0.03em',
          }}
        >
          Navidad
        </h1>

        <div
          style={{
            fontSize: '0.92rem',
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#FFFFFF',
          }}
        >
          CON <span style={{ fontWeight: 800, color: '#F5E1A4' }}>MAGIA Y ESPERANZA</span> · CARTA A
          PAPÁ NOEL
        </div>
      </div>

      <div className="auth-shell">
        {/* Left: Editorial Storytelling + Geometric Mosaic Ribbon + 3 Pillars */}
        <section>
          <EsperanzaMosaicRibbon height={44} />

          <p
            className="font-formal"
            style={{
              fontSize: 'clamp(1.25rem, 2.2vw, 1.52rem)',
              lineHeight: 1.48,
              color: '#FFF9EC',
              margin: '20px 0 6px',
            }}
          >
            Redactá tu <strong style={{ color: '#F5E1A4' }}>carta formal a Papá Noel</strong> en
            un pergamino lleno de luz, agregá tus deseos de{' '}
            <strong style={{ color: '#F5E1A4' }}>Mercado Libre</strong> mostrando directamente la
            foto clickeable de cada regalo y descargá una{' '}
            <strong style={{ color: '#F5E1A4' }}>tarjeta QR navideña</strong> lista para pegar en tu
            sobre.
          </p>

          {/* 3 Navidad Esperanza Editorial Pillars: COMPARTIR · MAGIA · ESPERANZA */}
          <div className="auth-pillars-grid">
            <div className="pillar-card">
              <div className="pillar-title">
                <ScrollText size={14} />
                <span>MAGIA</span>
              </div>
              <div className="pillar-desc">
                Carta formal editable con sellos de lacre, papeles dorados y plantillas navideñas.
              </div>
            </div>

            <div className="pillar-card">
              <div className="pillar-title">
                <Gift size={14} />
                <span>ESPERANZA</span>
              </div>
              <div className="pillar-desc">
                Pegá links de Mercado Libre: se muestra solo la foto y el link se abre al tocarla.
              </div>
            </div>

            <div className="pillar-card">
              <div className="pillar-title">
                <QrCode size={14} />
                <span>COMPARTIR</span>
              </div>
              <div className="pillar-desc">
                Tarjeta QR lista para el sobre de Navidad que abre un sobre animado con tu carta.
              </div>
            </div>
          </div>
        </section>

        {/* Right: Layered Hand-Cut Pine Emerald Account Card */}
        <div className="paper-stack">
          <span
            className="washi-tape washi-gold"
            style={{ top: -10, right: 26, transform: 'rotate(7deg)' }}
            aria-hidden="true"
          />
          <section className="festive-panel" style={{ padding: '28px 26px' }}>
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div
              className="pulse-gold-glow"
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                margin: '0 auto 12px',
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, #9B231E, #E1251B)',
                border: '2px solid #F5E1A4',
              }}
            >
              <LayeredGoldStar size={34} />
            </div>
            <h2
              className="font-display"
              style={{ margin: 0, fontSize: '1.26rem', color: '#FFFFFF' }}
            >
              {mode === 'register' ? 'Crear tu Cuenta' : 'Abrir tu Carta'}
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#F5E1A4' }}>
              Simple y rápido: solo un nombre y una contraseña.
            </p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError(null);
              }}
            >
              Crear Cuenta
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError(null);
              }}
            >
              Ya tengo Cuenta
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 15 }}>
            <div>
              <label className="festive-label" htmlFor="auth-username">
                Tu Nombre o Usuario
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={17}
                  style={{
                    position: 'absolute',
                    left: 13,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9B231E',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="auth-username"
                  type="text"
                  className="festive-input"
                  style={{ paddingLeft: 40 }}
                  placeholder="Ej: Agustín"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  maxLength={40}
                  required
                />
              </div>
            </div>

            <div>
              <label className="festive-label" htmlFor="auth-password">
                Contraseña
              </label>
              <div style={{ position: 'relative' }}>
                <KeyRound
                  size={17}
                  style={{
                    position: 'absolute',
                    left: 13,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9B231E',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="auth-password"
                  type="password"
                  className="festive-input"
                  style={{ paddingLeft: 40 }}
                  placeholder="Mínimo 4 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  minLength={4}
                  maxLength={128}
                  required
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  padding: '10px 13px',
                  borderRadius: 12,
                  background: 'rgba(225, 37, 27, 0.34)',
                  border: '1px solid #F5E1A4',
                  color: '#FFFFFF',
                  fontSize: '0.84rem',
                  lineHeight: 1.4,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-gold"
              disabled={loading}
              style={{ width: '100%', padding: '13px 20px', fontSize: '0.94rem', marginTop: 4 }}
            >
              <Sparkles size={18} />
              <span>
                {loading
                  ? mode === 'register'
                    ? 'Preparando tu carta...'
                    : 'Abriendo tu carta...'
                  : mode === 'register'
                    ? 'Crear Cuenta y Escribir Carta'
                    : 'Ingresar a Mi Carta'}
              </span>
            </button>
          </form>

          <p
            style={{
              margin: '16px 0 0',
              textAlign: 'center',
              fontSize: '0.75rem',
              color: 'rgba(245, 225, 164, 0.86)',
              lineHeight: 1.45,
            }}
          >
            Tu carta y tus regalos se guardan en nuestra base de datos segura para editarlos cuando
            quieras.
          </p>
          </section>
        </div>
      </div>
    </main>
  );
}
