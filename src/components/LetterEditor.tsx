import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Gift,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  Save,
  ScrollText,
  Trash2,
} from 'lucide-react';
import { buildPublicShareUrl, saveMyLetter } from '../lib/api';
import {
  getUnifiedLetterText,
  LETTER_PLACEHOLDER_EXAMPLE,
  PAPER_OPTIONS,
  SEAL_OPTIONS,
} from '../lib/templates';
import type { LetterData, UserAccount, WishItem } from '../types';
import { LetterPreview } from './LetterPreview';
import { EsperanzaMosaicRibbon, StarburstEight } from './NavidadMotifs';
import { QrShareModal } from './QrShareModal';
import { WaxSeal } from './WaxSeal';
import { WishModal } from './WishModal';

interface LetterEditorProps {
  user: UserAccount;
  initialLetter: LetterData;
  onLogout: () => void;
  onToast: (message: string, kind?: 'success' | 'error') => void;
  onOpenPublicPreview: (slug: string) => void;
}

export function LetterEditor({
  user,
  initialLetter,
  onLogout,
  onToast,
  onOpenPublicPreview,
}: LetterEditorProps) {
  const [letter, setLetter] = useState<LetterData>(() => ({
    ...initialLetter,
    salutation: '',
    intro: '',
    closing: '',
    body: getUnifiedLetterText(initialLetter),
    sender_name: initialLetter.sender_name || user.username,
    signature: initialLetter.signature || user.username,
  }));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');

  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [editingWish, setEditingWish] = useState<WishItem | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const updateField = <K extends keyof LetterData>(key: K, value: LetterData[K]) => {
    setLetter((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const handleSaveLetter = async (overrideLetter?: LetterData): Promise<boolean> => {
    const source = overrideLetter || letter;
    const payload: LetterData = {
      ...source,
      salutation: '',
      intro: '',
      closing: '',
      sender_name: source.sender_name || user.username,
      signature: source.signature || user.username,
    };

    setSaving(true);
    try {
      const res = await saveMyLetter(payload);
      if (!res.ok || !res.letter) {
        onToast(res.error || 'No se pudo guardar la carta.', 'error');
        return false;
      }
      setLetter({
        ...res.letter,
        salutation: '',
        intro: '',
        closing: '',
        body: getUnifiedLetterText(res.letter),
      });
      setDirty(false);
      onToast('¡Tu carta navideña se guardó en la base de datos! ✨');
      return true;
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Error de red al guardar.', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveWish = async (wish: WishItem) => {
    const exists = letter.wishes.some((w) => w.id === wish.id);
    const nextWishes = exists
      ? letter.wishes.map((w) => (w.id === wish.id ? wish : w))
      : [...letter.wishes, wish];

    const updated: LetterData = { ...letter, wishes: nextWishes };
    setLetter(updated);
    setWishModalOpen(false);
    setEditingWish(null);
    await handleSaveLetter(updated);
  };

  const handleDeleteWish = async (wishId: string) => {
    const updated: LetterData = {
      ...letter,
      wishes: letter.wishes.filter((w) => w.id !== wishId),
    };
    setLetter(updated);
    await handleSaveLetter(updated);
  };

  const handleMoveWish = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= letter.wishes.length) return;
    const copy = [...letter.wishes];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateField('wishes', copy);
  };

  const handleOpenQr = async () => {
    if (dirty) {
      const ok = await handleSaveLetter();
      if (!ok) return;
    }
    setQrModalOpen(true);
  };

  const shareUrl = buildPublicShareUrl(letter.share_slug);

  return (
    <div>
      {/* Compact Hand-Cut Cardstock Top Bar */}
      <header className="top-nav">
        <div className="top-nav-wrap">
          <div className="top-nav-inner">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flex: '1 1 210px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'linear-gradient(135deg, #9B231E, #E1251B)',
                    clipPath: 'polygon(10% 0%, 92% 4%, 100% 88%, 88% 100%, 4% 94%, 0% 12%)',
                  }}
                >
                  <StarburstEight size={24} color="#FFFFFF" accent="#F5E1A4" />
                </div>
                <div>
                  <div
                    className="font-display gold-shimmer-text"
                    style={{ fontSize: '1.02rem', fontWeight: 700, lineHeight: 1.12 }}
                  >
                    Carta a Papá Noel
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#F5E1A4' }}>
                    <strong style={{ color: '#FFFFFF' }}>{user.username}</strong>
                    {dirty ? (
                      <span style={{ color: '#FFE58F', marginLeft: 6, fontWeight: 700 }}>
                        • Sin guardar
                      </span>
                    ) : (
                      <span style={{ color: '#9EF5CE', marginLeft: 6, fontWeight: 700 }}>
                        • Guardada ✓
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={onLogout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                style={{ padding: '7px 10px' }}
              >
                <LogOut size={15} />
              </button>
            </div>

            <div className="nav-actions-row">
              <button
                type="button"
                className="btn-gold"
                onClick={() => handleSaveLetter()}
                disabled={saving}
              >
                <Save size={15} />
                <span>{saving ? 'Guardando...' : 'Guardar'}</span>
              </button>

              <button type="button" className="btn-ruby" onClick={handleOpenQr}>
                <QrCode size={15} />
                <span>QR Sobre</span>
              </button>

              <button
                type="button"
                className="btn-ghost"
                onClick={async () => {
                  if (dirty) await handleSaveLetter();
                  onOpenPublicPreview(letter.share_slug);
                }}
                title="Ver cómo se abre tu sobre al escanear el QR"
              >
                <Eye size={15} />
                <span>Sobre</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hand-Cut Folder Tabs for Mobile */}
      <div className="mobile-view-tabs">
        <button
          type="button"
          className={`auth-tab ${mobileTab === 'edit' ? 'active' : ''}`}
          onClick={() => setMobileTab('edit')}
        >
          ✎ Escribir Carta
        </button>
        <button
          type="button"
          className={`auth-tab ${mobileTab === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          ✦ Ver Carta
        </button>
      </div>

      {/* Main Split Workspace */}
      <main className="editor-workspace">
        {/* Left Column: Layered Hand-Cut Emerald Paper Editor */}
        <div className={`paper-stack ${mobileTab === 'preview' ? 'hide-on-mobile-tab' : ''}`}>
          <span
            className="washi-tape washi-mint"
            style={{ top: -9, right: 24, transform: 'rotate(5deg)' }}
            aria-hidden="true"
          />

          <section
            className="festive-panel"
            style={{ padding: '18px 15px 22px', display: 'grid', gap: 18, gridTemplateColumns: 'minmax(0, 1fr)' }}
          >
            <EsperanzaMosaicRibbon height={24} />

            {/* 1. SINGLE LETTER TEXTAREA WITH DISAPPEARING GREY EXAMPLE */}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ScrollText size={18} style={{ color: '#F5E1A4', flexShrink: 0 }} />
                  <h3
                    className="font-display"
                    style={{ margin: 0, fontSize: '0.98rem', color: '#FFFFFF' }}
                  >
                    Tu Carta a Papá Noel
                  </h3>
                </div>
                <span style={{ fontSize: '0.7rem', color: '#F5E1A4', fontWeight: 600 }}>
                  Empezá a escribir directo
                </span>
              </div>

              <div className="letter-sheet-wrapper">
                <span
                  className="washi-tape washi-crimson"
                  style={{ top: -10, left: 16, width: 62, height: 17, transform: 'rotate(-4deg)' }}
                  aria-hidden="true"
                />
                <textarea
                  id="ed-letter-unified"
                  aria-label="Escribí tu carta formal a Papá Noel"
                  className="letter-sheet-textarea"
                  placeholder={LETTER_PLACEHOLDER_EXAMPLE}
                  value={letter.body}
                  onChange={(e) => updateField('body', e.target.value)}
                  maxLength={6000}
                />
              </div>
            </div>

            {/* 2. MERCADO LIBRE WISHES */}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Gift size={18} style={{ color: '#F5E1A4', flexShrink: 0 }} />
                  <h3
                    className="font-display"
                    style={{ margin: 0, fontSize: '0.96rem', color: '#FFFFFF' }}
                  >
                    Regalos de Mercado Libre
                  </h3>
                </div>
                <button
                  type="button"
                  className="btn-gold"
                  onClick={() => {
                    setEditingWish(null);
                    setWishModalOpen(true);
                  }}
                  style={{ padding: '8px 13px 8px 19px', fontSize: '0.78rem' }}
                >
                  <Plus size={15} />
                  <span>Agregar Regalo</span>
                </button>
              </div>

              {letter.wishes.length === 0 ? (
                <div
                  style={{
                    padding: '13px 14px',
                    background: 'rgba(0, 44, 35, 0.62)',
                    border: '1.5px dashed rgba(245, 225, 164, 0.45)',
                    fontSize: '0.8rem',
                    color: '#FFF6DE',
                    lineHeight: 1.48,
                  }}
                >
                  Pegá links de <strong style={{ color: '#F5E1A4' }}>Mercado Libre</strong>: se
                  muestra solo la foto del producto como recorte navideño y el link se abre al
                  tocar la imagen.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0, 1fr)' }}>
                  {letter.wishes.map((w, idx) => (
                    <div
                      key={w.id}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: 10,
                        padding: '9px 10px',
                        width: '100%',
                        minWidth: 0,
                        backgroundColor: '#FFF9EC',
                        color: '#361712',
                        clipPath:
                          'polygon(1% 2%, 52% 0%, 99% 2%, 100% 54%, 99% 98%, 48% 100%, 0.8% 98%, 0% 46%)',
                        filter: 'drop-shadow(0 4px 8px rgba(0, 38, 30, 0.3))',
                      }}
                    >
                      <div
                        style={{
                          width: 46,
                          height: 46,
                          overflow: 'hidden',
                          flexShrink: 0,
                          background: '#ffffff',
                          border: '1.5px solid #C9A452',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {w.imageUrl ? (
                          <img
                            src={w.imageUrl}
                            alt={w.title}
                            referrerPolicy="no-referrer"
                            style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 2 }}
                          />
                        ) : (
                          <Gift size={18} style={{ color: '#9B231E' }} />
                        )}
                      </div>

                      <div style={{ minWidth: 0, flex: '1 1 140px' }}>
                        <div
                          style={{
                            fontWeight: 800,
                            fontSize: '0.82rem',
                            color: '#16100E',
                            lineHeight: 1.25,
                            overflowWrap: 'anywhere',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {w.title}
                        </div>
                        <div
                          style={{
                            fontSize: '0.72rem',
                            color: '#006853',
                            fontWeight: 700,
                            marginTop: 2,
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {[w.priceHint, w.note || 'Link oculto en la foto ✓'].filter(Boolean).join(' · ')}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginLeft: 'auto' }}>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => handleMoveWish(idx, -1)}
                          disabled={idx === 0}
                          style={{ padding: '6px 7px' }}
                          title="Subir"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => handleMoveWish(idx, 1)}
                          disabled={idx === letter.wishes.length - 1}
                          style={{ padding: '6px 7px' }}
                          title="Bajar"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => {
                            setEditingWish(w);
                            setWishModalOpen(true);
                          }}
                          style={{ padding: '6px 8px' }}
                          title="Editar regalo"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          onClick={() => handleDeleteWish(w.id)}
                          style={{ padding: '6px 8px', color: '#9B231E' }}
                          title="Quitar regalo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. COMPACT PAPER & WAX SEAL SWATCHES */}
            <div
              style={{
                display: 'grid',
                gap: 12,
                minWidth: 0,
                paddingTop: 12,
                borderTop: '1px dashed rgba(245, 225, 164, 0.34)',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div className="festive-label">Papel de la Carta</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 7 }}>
                  {PAPER_OPTIONS.map((opt) => {
                    const active = letter.paper_style === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateField('paper_style', opt.id)}
                        style={{
                          padding: '8px 4px',
                          border: 'none',
                          minWidth: 0,
                          background: active ? '#E1251B' : '#FFF9EC',
                          color: active ? '#FFFFFF' : '#361712',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          clipPath:
                            'polygon(3% 4%, 97% 0%, 100% 94%, 95% 100%, 2% 96%, 0% 8%)',
                          filter: 'drop-shadow(0 3px 6px rgba(0, 38, 30, 0.28))',
                        }}
                      >
                        <span
                          style={{
                            width: 28,
                            height: 15,
                            background: opt.swatch,
                            border: '1px solid #C9A452',
                          }}
                        />
                        <span style={{ textAlign: 'center', lineHeight: 1.15 }}>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div className="festive-label">Sello de Lacre</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
                  {SEAL_OPTIONS.map((seal) => {
                    const active = letter.seal_style === seal.id;
                    return (
                      <button
                        key={seal.id}
                        type="button"
                        onClick={() => updateField('seal_style', seal.id)}
                        style={{
                          padding: '7px 3px',
                          border: 'none',
                          minWidth: 0,
                          background: active ? '#E1251B' : '#FFF9EC',
                          color: active ? '#FFFFFF' : '#361712',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 3,
                          fontSize: '0.66rem',
                          fontWeight: 800,
                          clipPath:
                            'polygon(4% 2%, 96% 4%, 100% 96%, 94% 100%, 3% 97%, 0% 6%)',
                          filter: 'drop-shadow(0 3px 6px rgba(0, 38, 30, 0.28))',
                        }}
                      >
                        <WaxSeal style={seal.id} size={34} />
                        <span>{seal.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Live Hand-Cut Parchment Letter Preview */}
        <section className={mobileTab === 'edit' ? 'hide-on-mobile-tab' : ''}>
          <LetterPreview
            letter={letter}
            interactiveEditHints
            onEditWish={(w) => {
              setEditingWish(w);
              setWishModalOpen(true);
            }}
          />
        </section>
      </main>

      {wishModalOpen && (
        <WishModal
          initialWish={editingWish}
          onClose={() => {
            setWishModalOpen(false);
            setEditingWish(null);
          }}
          onSave={handleSaveWish}
        />
      )}

      {qrModalOpen && (
        <QrShareModal
          shareUrl={shareUrl}
          senderName={letter.sender_name || user.username}
          onClose={() => setQrModalOpen(false)}
          onToast={onToast}
          onOpenPublic={() => {
            setQrModalOpen(false);
            onOpenPublicPreview(letter.share_slug);
          }}
        />
      )}
    </div>
  );
}
