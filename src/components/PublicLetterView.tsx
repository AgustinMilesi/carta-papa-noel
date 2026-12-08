import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, MailOpen, Sparkles, Wand2 } from 'lucide-react';
import { fetchPublicLetter } from '../lib/api';
import type { LetterData } from '../types';
import { LetterPreview } from './LetterPreview';
import { DiamondSparkle, EsperanzaMosaicRibbon, StarburstEight } from './NavidadMotifs';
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
          <Loader2 size={32} className="spin" style={{ color: '#F5E1A4', marginBottom: 12 }} />
          <div className="font-display" style={{ fontSize: '1.15rem', color: '#FFFFFF' }}>
            Buscando el sobre en el trineo...
          </div>
          <p style={{ fontSize: '0.84rem', color: '#F5E1A4', margin: '8px 0 0' }}>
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
          <StarburstEight size={42} color="#FFFFFF" accent="#F5E1A4" style={{ marginBottom: 10 }} />
          <h2 className="font-display" style={{ margin: '0 0 10px', color: '#FFFFFF' }}>
            Carta no encontrada
          </h2>
          <p style={{ color: '#F5E1A4', fontSize: '0.9rem', margin: '0 0 22px' }}>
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

  // Stage 1: Glittering Emerald & Gold Sealed Envelope with Navidad Esperanza Mosaic
  if (envelopeState !== 'opened') {
    return (
      <main className="envelope-stage">
        <div className="auth-hero-badge" style={{ marginBottom: 18 }}>
          <Sparkles size={14} />
          <span>Correo Expreso del Polo Norte</span>
        </div>

        <div className="sealed-envelope-wrap">
          <span
            className="washi-tape washi-crimson"
            style={{ top: -10, right: 34, transform: 'rotate(6deg)' }}
            aria-hidden="true"
          />
          <section
            className={`sealed-envelope ${envelopeState === 'opening' ? 'envelope-opening' : ''}`}
          >
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ marginBottom: 18 }}>
              <EsperanzaMosaicRibbon height={26} />
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <DiamondSparkle size={14} color="#F5E1A4" className="star-pulse-2" />
              <StarburstEight size={38} color="#FFFFFF" accent="#F5E1A4" className="star-pulse-1" />
              <DiamondSparkle size={14} color="#F5E1A4" className="star-pulse-2" />
            </div>

            <div
              style={{
                fontSize: '0.72rem',
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: '#F5E1A4',
                fontWeight: 800,
                marginBottom: 6,
              }}
            >
              PARA: PAPÁ NOEL · POLO NORTE
            </div>

            <h1
              className="font-display gold-shimmer-text"
              style={{
                margin: '0 0 8px',
                fontSize: 'clamp(1.78rem, 4.2vw, 2.55rem)',
                lineHeight: 1.15,
              }}
            >
              Carta de Navidad
            </h1>

            <div
              className="font-script"
              style={{
                fontSize: 'clamp(1.85rem, 3.8vw, 2.45rem)',
                color: '#FFF6DC',
                marginBottom: 22,
              }}
            >
              De: {letter.sender_name || 'Con mucha ilusión'}
            </div>

            <div
              style={{
                display: 'inline-flex',
                padding: 10,
                borderRadius: '50%',
                marginBottom: 22,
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
                style={{ padding: '14px 30px', fontSize: '0.98rem' }}
              >
                <MailOpen size={19} />
                <span>Abrir Carta Mágica ✨</span>
              </button>
            </div>

            <p
              style={{
                margin: '16px 0 0',
                fontSize: '0.79rem',
                color: '#F5E1A4',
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
        </div>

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
        padding: '104px 18px 64px',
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
