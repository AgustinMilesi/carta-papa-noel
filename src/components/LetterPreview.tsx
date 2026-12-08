import { ExternalLink, Gift, Sparkles, Star } from 'lucide-react';
import { isValidHttpUrl } from '../lib/mercadolibre';
import {
  getUnifiedLetterText,
  LETTER_PLACEHOLDER_EXAMPLE,
  PRIORITY_LABELS,
} from '../lib/templates';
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
        padding: 16,
        background: 'linear-gradient(155deg, #006853 0%, #48A888 100%)',
        color: '#FFFFFF',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          background: 'linear-gradient(135deg, #9B231E, #E1251B)',
          color: '#F5E1A4',
          border: '2px solid #F5E1A4',
        }}
      >
        <Gift size={28} />
      </div>
      <span
        className="font-formal"
        style={{
          fontSize: '0.96rem',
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

const WASHI_STYLES = ['washi-mint', 'washi-crimson', 'washi-gold'];

export function LetterPreview({
  letter,
  onEditWish,
  interactiveEditHints = false,
}: LetterPreviewProps) {
  const paperClass = `paper-${letter.paper_style || 'parchment'}`;
  const unifiedText = getUnifiedLetterText(letter);
  const isShowingPlaceholder = !unifiedText.trim();

  return (
    <article className="parchment-outer" aria-label="Carta formal a Papá Noel">
      <div className={`parchment-sheet ${paperClass}`}>
        <CornerFlourish pos="tl" />
        <CornerFlourish pos="tr" />
        <CornerFlourish pos="bl" />
        <CornerFlourish pos="br" />

        {/* Signature Hand-Cut Navidad Esperanza Mosaic Strip */}
        <div style={{ position: 'relative', zIndex: 1, marginBottom: 20 }}>
          <EsperanzaMosaicRibbon height={28} />
        </div>

        {/* Decorative Top Header */}
        <header
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            borderBottom: '2px solid rgba(201, 164, 82, 0.45)',
            paddingBottom: 16,
            marginBottom: 22,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 210px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: '#006853',
                marginBottom: 5,
              }}
            >
              <StarburstEight size={15} color="#E1251B" accent="#C9A452" />
              <span>Correo Oficial del Polo Norte</span>
            </div>
            <h2
              className="font-display"
              style={{
                margin: 0,
                fontSize: 'clamp(1.38rem, 2.8vw, 1.95rem)',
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
                fontSize: '1.05rem',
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
            <span style={{ fontSize: '0.52rem', color: '#006853' }}>ESPERANZA</span>
            <span>NAVIDAD</span>
          </div>
        </header>

        {/* Unified Formal Letter Prose */}
        <div
          className="font-formal"
          style={{
            position: 'relative',
            zIndex: 1,
            fontSize: 'clamp(1.18rem, 2vw, 1.32rem)',
            lineHeight: 1.72,
            color: isShowingPlaceholder ? 'rgba(108, 71, 56, 0.46)' : '#361712',
            fontStyle: isShowingPlaceholder ? 'italic' : 'normal',
            whiteSpace: 'pre-wrap',
            minHeight: 140,
          }}
        >
          {isShowingPlaceholder ? LETTER_PLACEHOLDER_EXAMPLE : unifiedText}
        </div>

        {/* Sparkling Wishes Section (Hand-Cut Polaroid Cutouts with Hidden Hyperlink!) */}
        <section
          style={{
            position: 'relative',
            zIndex: 1,
            margin: '28px 0 26px',
            padding: '20px 18px',
            background:
              'linear-gradient(155deg, rgba(0, 104, 83, 0.08), rgba(201, 164, 82, 0.14))',
            border: '2px dashed rgba(0, 104, 83, 0.36)',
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
                  width: 36,
                  height: 36,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'linear-gradient(135deg, #9B231E, #E1251B)',
                  clipPath: 'polygon(8% 0%, 94% 4%, 100% 90%, 90% 100%, 4% 95%, 0% 10%)',
                }}
              >
                <LayeredGoldStar size={22} />
              </div>
              <div>
                <h4
                  className="font-display"
                  style={{ margin: 0, fontSize: '1.04rem', color: '#9B231E' }}
                >
                  Mis Deseos de Navidad
                </h4>
                <div style={{ fontSize: '0.76rem', color: '#006853', fontWeight: 700 }}>
                  Tocá la foto de cada regalo para verlo directamente
                </div>
              </div>
            </div>
            {letter.wishes.length > 0 && (
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  background: '#006853',
                  padding: '5px 12px',
                  clipPath:
                    'polygon(6px 0%, calc(100% - 6px) 0%, 100% 50%, calc(100% - 6px) 100%, 6px 100%, 0% 50%)',
                }}
              >
                ✦ {letter.wishes.length} {letter.wishes.length === 1 ? 'deseo' : 'deseos'}
              </span>
            )}
          </div>

          {letter.wishes.length === 0 ? (
            <div
              style={{
                marginTop: 14,
                padding: '22px 16px',
                border: '1.5px dashed rgba(0, 104, 83, 0.36)',
                background: 'rgba(255, 253, 247, 0.72)',
                textAlign: 'center',
                color: '#6D3A2C',
              }}
            >
              <Sparkles size={20} style={{ color: '#C9A452', marginBottom: 6 }} />
              <div className="font-formal" style={{ fontSize: '1.12rem', fontWeight: 600 }}>
                Todavía no agregaste regalos a tu lista navideña.
              </div>
              {interactiveEditHints && (
                <div style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  Usá el botón <strong>“Agregar Regalo”</strong> para pegar links de Mercado Libre y
                  mostrar la foto clickeable acá.
                </div>
              )}
            </div>
          ) : (
            <div className="wishes-grid">
              {letter.wishes.map((wish, idx) => {
                const prio = PRIORITY_LABELS[wish.priority] || PRIORITY_LABELS.deseado;
                const hasLink = isValidHttpUrl(wish.mlUrl);
                const tapeClass = WASHI_STYLES[idx % WASHI_STYLES.length];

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
                  <div key={wish.id} className="gift-ornament-wrap">
                    {/* Tiny hand-torn washi tape holding the Polaroid onto the parchment! */}
                    <span
                      className={`washi-tape ${tapeClass}`}
                      style={{
                        top: -9,
                        left: '50%',
                        width: 56,
                        height: 16,
                        transform: `translateX(-50%) rotate(${idx % 2 === 0 ? -4 : 4}deg)`,
                      }}
                      aria-hidden="true"
                    />

                    <div className="gift-ornament-card">
                      {/* Hyperlink intentionally HIDDEN: clicking the image navigates to Mercado Libre */}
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
                          padding: '10px 6px 2px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                          flex: 1,
                        }}
                      >
                        <div
                          className="font-formal"
                          style={{
                            fontWeight: 700,
                            fontSize: '1.08rem',
                            lineHeight: 1.22,
                            color: '#361712',
                          }}
                        >
                          {wish.title}
                        </div>

                        {wish.note && (
                          <div
                            style={{
                              fontSize: '0.76rem',
                              color: '#6D3A2C',
                              lineHeight: 1.35,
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
                              paddingTop: 3,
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
                              marginTop: 5,
                              alignSelf: 'flex-start',
                              background: '#F5E1A4',
                              border: 'none',
                              padding: '4px 10px',
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              color: '#7A1814',
                              cursor: 'pointer',
                              clipPath:
                                'polygon(4px 0%, calc(100% - 3px) 2%, 100% 94%, calc(100% - 5px) 100%, 2px 96%, 0% 8%)',
                            }}
                          >
                            Editar regalo
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Signature & Embossed Wax Seal */}
        <footer
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 18,
            flexWrap: 'wrap',
            paddingTop: 14,
            borderTop: '1.5px solid rgba(201, 164, 82, 0.42)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <WaxSeal style={letter.seal_style} size={78} />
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
                fontSize: 'clamp(1.85rem, 3.6vw, 2.45rem)',
                color: '#9B231E',
                lineHeight: 1.15,
              }}
            >
              {letter.sender_name || 'Con cariño'}
            </div>
            <div
              style={{
                width: 180,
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
