import { ExternalLink, Gift, Sparkles, Star } from 'lucide-react';
import { PRIORITY_LABELS } from '../lib/templates';
import { isValidHttpUrl } from '../lib/mercadolibre';
import type { LetterData, WishItem } from '../types';
import { WaxSeal } from './WaxSeal';

interface LetterPreviewProps {
  letter: LetterData;
  onEditWish?: (wish: WishItem) => void;
  interactiveEditHints?: boolean;
}

function CornerFlourish({ pos }: { pos: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <svg className={`parchment-corner ${pos}`} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M6 58 V18 C6 11 11 6 18 6 H58"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M14 48 V22 C14 17 17 14 22 14 H48"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M22 22 L25 14 L28 22 L36 25 L28 28 L25 36 L22 28 L14 25 Z"
        fill="currentColor"
        fillOpacity="0.82"
      />
      <circle cx="13" cy="13" r="3" fill="#b41a32" />
    </svg>
  );
}

function FestiveFallbackGiftArt({ title }: { title: string }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        padding: 18,
        background:
          'radial-gradient(circle at 50% 35%, #fff6d9 0%, #f4ddab 60%, #e6c37d 100%)',
        color: '#7c1224',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: 'linear-gradient(135deg, #a7142d, #d82342)',
          color: '#ffefbd',
          border: '2px solid #f7d270',
          boxShadow: '0 8px 18px rgba(124, 18, 36, 0.28)',
        }}
      >
        <Gift size={30} />
      </div>
      <span
        className="font-formal"
        style={{
          fontSize: '0.96rem',
          fontWeight: 700,
          color: '#5a1e18',
          lineHeight: 1.25,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {title}
      </span>
    </div>
  );
}

export function LetterPreview({ letter, onEditWish, interactiveEditHints = false }: LetterPreviewProps) {
  const paperClass = `paper-${letter.paper_style || 'parchment'}`;

  return (
    <article className="parchment-outer" aria-label="Carta formal a Papá Noel">
      <div className={`parchment-sheet ${paperClass}`}>
        <CornerFlourish pos="tl" />
        <CornerFlourish pos="tr" />
        <CornerFlourish pos="bl" />
        <CornerFlourish pos="br" />

        {/* Decorative Top Header */}
        <header
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            borderBottom: '1.5px solid rgba(176, 128, 42, 0.38)',
            paddingBottom: 18,
            marginBottom: 24,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 220px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#9b162c',
                marginBottom: 4,
              }}
            >
              <Sparkles size={13} />
              <span>Correo Oficial del Polo Norte</span>
            </div>
            <h2
              className="font-display"
              style={{
                margin: 0,
                fontSize: 'clamp(1.38rem, 2.8vw, 1.95rem)',
                color: '#6b0f1e',
                lineHeight: 1.18,
              }}
            >
              Carta de Navidad
            </h2>
            <div
              className="font-formal"
              style={{
                marginTop: 4,
                fontSize: '1.05rem',
                fontStyle: 'italic',
                color: '#704b2d',
              }}
            >
              Para: Papá Noel · Taller de Navidad, Polo Norte
            </div>
          </div>

          <div className="postmark-stamp" aria-hidden="true">
            <Star size={12} fill="currentColor" style={{ marginBottom: 2 }} />
            <span>POLO NORTE</span>
            <span style={{ fontSize: '0.56rem', opacity: 0.85 }}>EXPRESO</span>
            <span>NAVIDAD</span>
          </div>
        </header>

        {/* Place and Date */}
        <div
          className="font-formal"
          style={{
            position: 'relative',
            zIndex: 1,
            textAlign: 'right',
            fontSize: '1.12rem',
            fontStyle: 'italic',
            color: '#6f482a',
            marginBottom: 18,
          }}
        >
          {[letter.city, letter.letter_date].filter(Boolean).join(', ')}
        </div>

        {/* Formal Salutation */}
        <h3
          className="font-script"
          style={{
            position: 'relative',
            zIndex: 1,
            margin: '0 0 18px',
            fontSize: 'clamp(1.85rem, 3.6vw, 2.45rem)',
            fontWeight: 400,
            color: '#8f1227',
            lineHeight: 1.2,
          }}
        >
          {letter.salutation || 'Estimado y Querido Papá Noel,'}
        </h3>

        {/* Formal Letter Body */}
        <div
          className="font-formal"
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'grid',
            gap: 16,
            fontSize: 'clamp(1.15rem, 2vw, 1.28rem)',
            lineHeight: 1.66,
            color: '#382016',
            whiteSpace: 'pre-wrap',
          }}
        >
          {letter.intro && <p style={{ margin: 0, textIndent: '1.4em' }}>{letter.intro}</p>}
          {letter.body && <p style={{ margin: 0, textIndent: '1.4em' }}>{letter.body}</p>}
        </div>

        {/* Sparkling Wishes Section (Mercado Libre Photos with Hidden Hyperlink!) */}
        <section
          style={{
            position: 'relative',
            zIndex: 1,
            margin: '28px 0',
            padding: '22px 20px',
            borderRadius: 18,
            background:
              'linear-gradient(155deg, rgba(168, 20, 44, 0.06), rgba(214, 158, 46, 0.11))',
            border: '1.5px solid rgba(186, 134, 38, 0.42)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 11,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'linear-gradient(135deg, #a61129, #d92241)',
                  color: '#ffeaa7',
                  boxShadow: '0 4px 12px rgba(166, 17, 41, 0.3)',
                }}
              >
                <Gift size={18} />
              </div>
              <div>
                <h4
                  className="font-display"
                  style={{ margin: 0, fontSize: '1.08rem', color: '#7a1123' }}
                >
                  Mis Deseos de Navidad
                </h4>
                <div style={{ fontSize: '0.78rem', color: '#765031' }}>
                  Tocá la foto de cada regalo para verlo directamente
                </div>
              </div>
            </div>
            {letter.wishes.length > 0 && (
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  color: '#7a1123',
                  background: 'rgba(255, 245, 214, 0.9)',
                  border: '1px solid rgba(196, 144, 45, 0.48)',
                  padding: '4px 11px',
                  borderRadius: 999,
                }}
              >
                {letter.wishes.length} {letter.wishes.length === 1 ? 'deseo' : 'deseos'}
              </span>
            )}
          </div>

          {letter.wishes.length === 0 ? (
            <div
              style={{
                marginTop: 16,
                padding: '24px 18px',
                borderRadius: 14,
                border: '1.5px dashed rgba(180, 126, 36, 0.45)',
                background: 'rgba(255, 252, 244, 0.6)',
                textAlign: 'center',
                color: '#765031',
              }}
            >
              <Sparkles size={22} style={{ color: '#c48a1d', marginBottom: 6 }} />
              <div className="font-formal" style={{ fontSize: '1.12rem', fontWeight: 600 }}>
                Todavía no agregaste regalos a tu lista navideña.
              </div>
              {interactiveEditHints && (
                <div style={{ fontSize: '0.82rem', marginTop: 4 }}>
                  Usá el botón <strong>“Agregar Regalo de Mercado Libre”</strong> del panel izquierdo
                  para sumar productos con foto clickeable.
                </div>
              )}
            </div>
          ) : (
            <div className="wishes-grid">
              {letter.wishes.map((wish) => {
                const prio = PRIORITY_LABELS[wish.priority] || PRIORITY_LABELS.deseado;
                const hasLink = isValidHttpUrl(wish.mlUrl);

                const imageContent = (
                  <>
                    <span className={`priority-pill ${prio.badgeClass}`}>
                      <Star size={10} fill="currentColor" />
                      <span>{prio.label}</span>
                    </span>

                    {wish.imageUrl ? (
                      <img
                        src={wish.imageUrl}
                        alt={wish.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    ) : (
                      <FestiveFallbackGiftArt title={wish.title} />
                    )}

                    {hasLink && (
                      <span className="gift-hover-ribbon">
                        <ExternalLink size={12} />
                        <span>Ver regalo</span>
                      </span>
                    )}
                  </>
                );

                return (
                  <div key={wish.id} className="gift-ornament-card">
                    {/* Hyperlink is intentionally HIDDEN: clicking the image navigates to Mercado Libre */}
                    {hasLink ? (
                      <a
                        href={wish.mlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gift-image-link"
                        title={`Abrir ${wish.title}`}
                        aria-label={`Abrir publicación de ${wish.title}`}
                      >
                        {imageContent}
                      </a>
                    ) : (
                      <div className="gift-image-link" style={{ cursor: 'default' }}>
                        {imageContent}
                      </div>
                    )}

                    <div
                      style={{
                        padding: '12px 13px 13px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                        flex: 1,
                        borderTop: '1px solid rgba(196, 144, 45, 0.25)',
                      }}
                    >
                      <div
                        className="font-formal"
                        style={{
                          fontWeight: 700,
                          fontSize: '1.08rem',
                          lineHeight: 1.24,
                          color: '#3f1912',
                        }}
                      >
                        {wish.title}
                      </div>

                      {wish.note && (
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: '#6e492e',
                            lineHeight: 1.38,
                            fontStyle: 'italic',
                          }}
                        >
                          “{wish.note}”
                        </div>
                      )}

                      {wish.priceHint && (
                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: 4,
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#0e6143',
                          }}
                        >
                          {wish.priceHint}
                        </div>
                      )}

                      {onEditWish && (
                        <button
                          type="button"
                          onClick={() => onEditWish(wish)}
                          style={{
                            marginTop: 6,
                            alignSelf: 'flex-start',
                            background: 'rgba(155, 22, 44, 0.08)',
                            border: '1px solid rgba(155, 22, 44, 0.26)',
                            borderRadius: 8,
                            padding: '4px 9px',
                            fontSize: '0.73rem',
                            fontWeight: 700,
                            color: '#8e1328',
                            cursor: 'pointer',
                          }}
                        >
                          Editar regalo
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Formal Closing */}
        {letter.closing && (
          <p
            className="font-formal"
            style={{
              position: 'relative',
              zIndex: 1,
              margin: '0 0 26px',
              fontSize: 'clamp(1.15rem, 2vw, 1.28rem)',
              lineHeight: 1.66,
              color: '#382016',
              textIndent: '1.4em',
              whiteSpace: 'pre-wrap',
            }}
          >
            {letter.closing}
          </p>
        )}

        {/* Signature & Embossed Wax Seal */}
        <footer
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 20,
            flexWrap: 'wrap',
            paddingTop: 14,
            borderTop: '1px solid rgba(182, 131, 40, 0.3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <WaxSeal style={letter.seal_style} size={82} />
            <div>
              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#8f1227',
                }}
              >
                Sellado con magia navideña
              </div>
              <div className="font-formal" style={{ fontSize: '0.95rem', color: '#6b472b' }}>
                Remitente: <strong>{letter.sender_name || 'Anónimo'}</strong>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginLeft: 'auto' }}>
            <div
              className="font-script"
              style={{
                fontSize: 'clamp(1.85rem, 3.6vw, 2.55rem)',
                color: '#7c1023',
                lineHeight: 1.15,
              }}
            >
              {letter.signature || letter.sender_name || 'Con cariño'}
            </div>
            <div
              style={{
                width: 190,
                height: 1.5,
                marginLeft: 'auto',
                marginTop: 4,
                background:
                  'linear-gradient(90deg, transparent, rgba(164, 114, 30, 0.7), rgba(145, 22, 42, 0.55))',
              }}
            />
          </div>
        </footer>
      </div>
    </article>
  );
}
