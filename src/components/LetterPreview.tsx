import { ExternalLink, Gift, Sparkles, Star } from 'lucide-react';
import { isValidHttpUrl } from '../lib/mercadolibre';
import { PRIORITY_LABELS } from '../lib/templates';
import type { LetterData, WishItem } from '../types';
import {
  DiamondSparkle,
  EsperanzaMosaicRibbon,
  LayeredGoldStar,
  StarburstEight,
} from './NavidadMotifs';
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
        d="M6 56 V18 C6 11 11 6 18 6 H56"
        stroke="#C9A452"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M14 44 V22 C14 17 17 14 22 14 H44"
        stroke="#006853"
        strokeWidth="1.3"
        strokeOpacity="0.6"
      />
      <path
        d="M23 23 Q25 14 27 23 Q36 25 27 27 Q25 36 23 27 Q14 25 23 23 Z"
        fill="#E1251B"
      />
      <circle cx="13" cy="13" r="3" fill="#48A888" />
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
        background: 'linear-gradient(155deg, #006853 0%, #48A888 100%)',
        color: '#FFFFFF',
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
          background: 'linear-gradient(135deg, #9B231E, #E1251B)',
          color: '#F5E1A4',
          border: '2px solid #F5E1A4',
          boxShadow: '0 8px 18px rgba(0, 46, 36, 0.35)',
        }}
      >
        <Gift size={30} />
      </div>
      <span
        className="font-formal"
        style={{
          fontSize: '0.98rem',
          fontWeight: 700,
          color: '#FFF9EC',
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

        {/* Signature Navidad Esperanza Mosaic Top Banner */}
        <div style={{ position: 'relative', zIndex: 1, marginBottom: 22 }}>
          <EsperanzaMosaicRibbon height={30} />
        </div>

        {/* Decorative Top Header */}
        <header
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            borderBottom: '2px solid rgba(201, 164, 82, 0.45)',
            paddingBottom: 18,
            marginBottom: 22,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 220px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#006853',
                marginBottom: 5,
              }}
            >
              <StarburstEight size={16} color="#E1251B" accent="#C9A452" />
              <span>Correo Oficial del Polo Norte</span>
            </div>
            <h2
              className="font-display"
              style={{
                margin: 0,
                fontSize: 'clamp(1.42rem, 2.9vw, 2rem)',
                color: '#9B231E',
                lineHeight: 1.15,
              }}
            >
              Carta de Navidad
            </h2>
            <div
              className="font-formal"
              style={{
                marginTop: 4,
                fontSize: '1.06rem',
                fontStyle: 'italic',
                color: '#6D3A2C',
              }}
            >
              Para: Papá Noel · Taller de Navidad, Polo Norte
            </div>
          </div>

          <div className="postmark-stamp" aria-hidden="true">
            <DiamondSparkle size={14} color="#E1251B" />
            <span>POLO NORTE</span>
            <span style={{ fontSize: '0.54rem', color: '#006853' }}>ESPERANZA</span>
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
            fontSize: '1.14rem',
            fontStyle: 'italic',
            color: '#006853',
            fontWeight: 600,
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
            fontSize: 'clamp(1.9rem, 3.6vw, 2.5rem)',
            fontWeight: 400,
            color: '#9B231E',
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
            fontSize: 'clamp(1.16rem, 2vw, 1.3rem)',
            lineHeight: 1.66,
            color: '#3A1612',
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
              'linear-gradient(155deg, rgba(0, 104, 83, 0.08), rgba(201, 164, 82, 0.14))',
            border: '2px solid rgba(0, 104, 83, 0.34)',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'linear-gradient(135deg, #9B231E, #E1251B)',
                  border: '1.5px solid #F5E1A4',
                  boxShadow: '0 4px 12px rgba(155, 35, 30, 0.28)',
                }}
              >
                <LayeredGoldStar size={24} />
              </div>
              <div>
                <h4
                  className="font-display"
                  style={{ margin: 0, fontSize: '1.08rem', color: '#9B231E' }}
                >
                  Mis Deseos de Navidad
                </h4>
                <div style={{ fontSize: '0.78rem', color: '#006853', fontWeight: 600 }}>
                  Tocá la foto de cada regalo para abrirlo directamente
                </div>
              </div>
            </div>
            {letter.wishes.length > 0 && (
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  background: 'linear-gradient(135deg, #006853, #48A888)',
                  border: '1px solid #C9A452',
                  padding: '5px 12px',
                  borderRadius: 999,
                }}
              >
                ✦ {letter.wishes.length} {letter.wishes.length === 1 ? 'deseo' : 'deseos'}
              </span>
            )}
          </div>

          {letter.wishes.length === 0 ? (
            <div
              style={{
                marginTop: 16,
                padding: '24px 18px',
                borderRadius: 14,
                border: '1.5px dashed rgba(0, 104, 83, 0.4)',
                background: 'rgba(255, 253, 247, 0.72)',
                textAlign: 'center',
                color: '#6D3A2C',
              }}
            >
              <Sparkles size={22} style={{ color: '#C9A452', marginBottom: 6 }} />
              <div className="font-formal" style={{ fontSize: '1.14rem', fontWeight: 600 }}>
                Todavía no agregaste regalos a tu lista navideña.
              </div>
              {interactiveEditHints && (
                <div style={{ fontSize: '0.82rem', marginTop: 4 }}>
                  Usá el botón <strong>“Agregar Regalo”</strong> del panel izquierdo para sumar
                  publicaciones de Mercado Libre con foto clickeable.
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
                    {/* Hyperlink intentionally HIDDEN: clicking the product image navigates to Mercado Libre */}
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
                        borderTop: '1px solid rgba(201, 164, 82, 0.32)',
                      }}
                    >
                      <div
                        className="font-formal"
                        style={{
                          fontWeight: 700,
                          fontSize: '1.08rem',
                          lineHeight: 1.24,
                          color: '#3A1612',
                        }}
                      >
                        {wish.title}
                      </div>

                      {wish.note && (
                        <div
                          style={{
                            fontSize: '0.77rem',
                            color: '#6D3A2C',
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
                            fontWeight: 800,
                            color: '#006853',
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
                            background: 'rgba(155, 35, 30, 0.09)',
                            border: '1px solid rgba(155, 35, 30, 0.3)',
                            borderRadius: 8,
                            padding: '4px 9px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: '#9B231E',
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
              fontSize: 'clamp(1.16rem, 2vw, 1.3rem)',
              lineHeight: 1.66,
              color: '#3A1612',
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
            borderTop: '1.5px solid rgba(201, 164, 82, 0.42)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <WaxSeal style={letter.seal_style} size={82} />
            <div>
              <div
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#006853',
                }}
              >
                Sellado con magia y esperanza
              </div>
              <div className="font-formal" style={{ fontSize: '0.98rem', color: '#6D3A2C' }}>
                Remitente: <strong>{letter.sender_name || 'Anónimo'}</strong>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginLeft: 'auto' }}>
            <div
              className="font-script"
              style={{
                fontSize: 'clamp(1.88rem, 3.6vw, 2.55rem)',
                color: '#9B231E',
                lineHeight: 1.15,
              }}
            >
              {letter.signature || letter.sender_name || 'Con cariño'}
            </div>
            <div
              style={{
                width: 196,
                height: 2,
                marginLeft: 'auto',
                marginTop: 4,
                background: 'linear-gradient(90deg, transparent, #C9A452, #006853)',
              }}
            />
          </div>
        </footer>
      </div>
    </article>
  );
}
