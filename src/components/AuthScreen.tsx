import { useState } from 'react';
import { Gift, KeyRound, QrCode, ScrollText, Sparkles, User, Wand2 } from 'lucide-react';
import { loginAccount, registerAccount } from '../lib/api';
import type { LetterData, UserAccount } from '../types';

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
      <div className="auth-hero-badge">
        <Sparkles size={15} />
        <span>Correo Mágico Oficial del Polo Norte · Navidad 2026</span>
      </div>

      <div className="auth-shell">
        {/* Left: Sparkling Christmas Presentation */}
        <section>
          <h1
            className="font-display gold-shimmer-text"
            style={{
              fontSize: 'clamp(2.1rem, 4.4vw, 3.35rem)',
              lineHeight: 1.12,
              margin: '0 0 14px',
            }}
          >
            Tu Carta Brillante a Papá Noel
          </h1>

          <p
            className="font-formal"
            style={{
              fontSize: 'clamp(1.22rem, 2.2vw, 1.5rem)',
              lineHeight: 1.48,
              color: '#f9e6c0',
              margin: '0 0 18px',
            }}
          >
            Redactá una carta formal y mágica llena de detalles dorados, agregá tus deseos de{' '}
            <strong style={{ color: '#ffe694' }}>Mercado Libre</strong> mostrando directamente la
            foto del producto, editala cuando quieras y descargá un{' '}
            <strong style={{ color: '#ffe694' }}>código QR navideño</strong> listo para pegar en tu
            sobre de Navidad.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <ScrollText size={19} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff5d8', fontSize: '0.95rem' }}>
                  Carta Formal con Pergamino y Sello de Lacre
                </div>
                <div style={{ fontSize: '0.84rem', color: '#dfc9a2', marginTop: 2 }}>
                  Plantillas formales, encabezados del Polo Norte, papeles brillantes y sellos de
                  lacre personalizables.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <Gift size={19} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff5d8', fontSize: '0.95rem' }}>
                  Regalos de Mercado Libre con Foto Clickeable
                </div>
                <div style={{ fontSize: '0.84rem', color: '#dfc9a2', marginTop: 2 }}>
                  Pegás el link y se muestra solo la foto del producto enmarcado en oro: el enlace no
                  se ve, pero te lleva al tocar la imagen.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <div className="auth-feature-icon">
                <QrCode size={19} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff5d8', fontSize: '0.95rem' }}>
                  Tarjeta QR Lista para el Sobre de Navidad
                </div>
                <div style={{ fontSize: '0.84rem', color: '#dfc9a2', marginTop: 2 }}>
                  Guardada en base de datos en la nube. Al escanear el QR, se abre un sobre
                  navideño brillante con tu carta siempre actualizada.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Simple Account Creation / Login Card */}
        <section className="festive-panel" style={{ padding: '28px 26px' }}>
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <div
              className="pulse-gold-glow"
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                margin: '0 auto 12px',
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, #a7112a, #e22544)',
                border: '2px solid #ffe494',
                color: '#fff8dd',
              }}
            >
              <Wand2 size={26} />
            </div>
            <h2
              className="font-display"
              style={{ margin: 0, fontSize: '1.3rem', color: '#ffe9a8' }}
            >
              {mode === 'register' ? 'Crear tu Cuenta Navideña' : 'Entrar a tu Carta'}
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: '0.85rem', color: '#dfc9a2' }}>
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
                    color: '#e7bf67',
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
                    color: '#e7bf67',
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
                  background: 'rgba(185, 22, 48, 0.28)',
                  border: '1px solid rgba(255, 130, 150, 0.5)',
                  color: '#ffdce2',
                  fontSize: '0.86rem',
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
              style={{ width: '100%', padding: '13px 20px', fontSize: '0.98rem', marginTop: 4 }}
            >
              <Sparkles size={18} />
              <span>
                {loading
                  ? mode === 'register'
                    ? 'Preparando tu pergamino...'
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
              fontSize: '0.78rem',
              color: 'rgba(235, 210, 168, 0.72)',
              lineHeight: 1.45,
            }}
          >
            Tu carta y tus regalos se guardan en una base de datos segura para que puedas volver a
            editarlos en cualquier momento.
          </p>
        </section>
      </div>
    </main>
  );
}
