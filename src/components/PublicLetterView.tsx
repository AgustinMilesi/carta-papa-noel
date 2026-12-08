import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, MailOpen, Sparkles, Wand2 } from 'lucide-react';
import { fetchPublicLetter } from '../lib/api';
import type { LetterData } from '../types';
import { LetterPreview } from './LetterPreview';
import { WaxSeal } from './WaxSeal';

interface PublicLetterViewProps {
  slug: string;
  isOwnSession: boolean;
  onGoHome: () => void;
}

export function PublicLetterView({ slug, isOwnSession, onGoHome }: PublicLetterViewProps) {
  const [letter, setLetter] = useState<LetterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [envelopeState, setEnvelopeState] = useState<'sealed' | 'opening' | 'opened'>('sealed');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setEnvelopeState('sealed');

    fetchPublicLetter(slug)
      .then((res) => {
        if (!active) return;
        if (!res.ok || !res.letter) {
          setError(res.error || 'No encontramos esta carta navideña.');
          return;
        }
        setLetter(res.letter);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'No pudimos cargar la carta.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleOpenEnvelope = () => {
    setEnvelopeState('opening');
    window.setTimeout(() => {
      setEnvelopeState('opened');
    }, 380);
  };

  if (loading) {
    return (
      <main className="envelope-stage">
        <div className="festive-panel" style={{ padding: '36px 32px', textAlign: 'center', maxWidth: 420 }}>
          <Loader2 size={32} style={{ color: '#ffe082', marginBottom: 12 }} />
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#ffeaa7' }}>
            Buscando el sobre en el trineo...
          </div>
          <p style={{ fontSize: '0.86rem', color: '#dfc9a2', margin: '8px 0 0' }}>
            Conectando con el Correo del Polo Norte ✨
          </p>
        </div>
      </main>
    );
  }

  if (error || !letter) {
    return (
      <main className="envelope-stage">
        <div className="festive-panel" style={{ padding: '36px 30px', textAlign: 'center', maxWidth: 460 }}>
          <Sparkles size={32} style={{ color: '#ffe082', marginBottom: 10 }} />
          <h2 className="font-display" style={{ margin: '0 0 10px', color: '#ffeaa7' }}>
            Carta no encontrada
          </h2>
          <p style={{ color: '#dfc9a2', fontSize: '0.92rem', margin: '0 0 22px' }}>
            {error || 'Este código QR no corresponde a ninguna carta guardada.'}
          </p>
          <button type="button" className="btn-gold" onClick={onGoHome}>
            <Wand2 size={16} />
            <span>Escribir mi propia Carta a Papá Noel</span>
          </button>
        </div>
      </main>
    );
  }

  // Stage 1: Glittering Sealed Christmas Envelope
  if (envelopeState !== 'opened') {
    return (
      <main className="envelope-stage">
        <div className="auth-hero-badge" style={{ marginBottom: 18 }}>
          <Sparkles size={14} />
          <span>Correo Expreso del Polo Norte</span>
        </div>

        <section
          className={`sealed-envelope ${envelopeState === 'opening' ? 'envelope-opening' : ''}`}
        >
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#ffe394',
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              ✦ Para: Papá Noel · Polo Norte ✦
            </div>

            <h1
              className="font-display gold-shimmer-text"
              style={{
                margin: '0 0 8px',
                fontSize: 'clamp(1.75rem, 4.2vw, 2.55rem)',
                lineHeight: 1.15,
              }}
            >
              Carta de Navidad
            </h1>

            <div
              className="font-script"
              style={{
                fontSize: 'clamp(1.8rem, 3.8vw, 2.4rem)',
                color: '#fff2cc',
                marginBottom: 24,
              }}
            >
              De: {letter.sender_name || 'Con mucha ilusión'}
            </div>

            <div
              style={{
                display: 'inline-flex',
                padding: 10,
                borderRadius: '50%',
                marginBottom: 24,
              }}
              className="pulse-gold-glow"
            >
              <WaxSeal style={letter.seal_style} size={104} />
            </div>

            <div>
              <button
                type="button"
                className="btn-gold"
                onClick={handleOpenEnvelope}
                style={{ padding: '14px 30px', fontSize: '1.02rem' }}
              >
                <MailOpen size={19} />
                <span>Abrir Carta Mágica ✨</span>
              </button>
            </div>

            <p
              style={{
                margin: '16px 0 0',
                fontSize: '0.8rem',
                color: 'rgba(255, 236, 194, 0.8)',
              }}
            >
              {letter.wishes.length > 0
                ? `Contiene una carta formal y ${letter.wishes.length} ${
                    letter.wishes.length === 1 ? 'deseo especial' : 'deseos especiales'
                  } de Navidad.`
                : 'Tocá el sello para abrir y leer la carta de Navidad.'}
            </p>
          </div>
        </section>

        <div style={{ marginTop: 22 }}>
          <button type="button" className="btn-ghost" onClick={onGoHome}>
            <ArrowLeft size={15} />
            <span>{isOwnSession ? 'Volver a editar mi carta' : 'Crear mi propia carta a Papá Noel'}</span>
          </button>
        </div>
      </main>
    );
  }

  // Stage 2: Opened Sparkling Formal Letter
  return (
    <main
      className="letter-reveal"
      style={{
        maxWidth: 920,
        margin: '0 auto',
        padding: '66px 18px 64px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 18,
        }}
      >
        <button type="button" className="btn-ghost" onClick={onGoHome}>
          <ArrowLeft size={15} />
          <span>{isOwnSession ? 'Volver al Editor' : 'Hacer mi propia Carta'}</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => setEnvelopeState('sealed')}
          style={{ fontSize: '0.82rem' }}
        >
          <Sparkles size={14} />
          <span>Volver a ver el sobre</span>
        </button>
      </div>

      <LetterPreview letter={letter} />

      <div style={{ textAlign: 'center', marginTop: 28 }}>
        <button type="button" className="btn-gold" onClick={onGoHome}>
          <Wand2 size={16} />
          <span>
            {isOwnSession ? 'Editar esta carta navideña' : 'Crear mi propia Carta a Papá Noel ✨'}
          </span>
        </button>
      </div>
    </main>
  );
}
