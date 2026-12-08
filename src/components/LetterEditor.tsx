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
  Wand2,
} from 'lucide-react';
import { buildPublicShareUrl, saveMyLetter } from '../lib/api';
import { FORMAL_TEMPLATES, PAPER_OPTIONS, SEAL_OPTIONS } from '../lib/templates';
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
  const [letter, setLetter] = useState<LetterData>(initialLetter);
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

  const applyTemplate = (templateId: string) => {
    const tpl = FORMAL_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setLetter((prev) => ({
      ...prev,
      salutation: tpl.salutation,
      intro: tpl.intro,
      body: tpl.body,
      closing: tpl.closing,
    }));
    setDirty(true);
    onToast(`Plantilla “${tpl.name}” aplicada. ¡No olvides guardar!`);
  };

  const handleSaveLetter = async (overrideLetter?: LetterData): Promise<boolean> => {
    const payload = overrideLetter || letter;
    setSaving(true);
    try {
      const res = await saveMyLetter(payload);
      if (!res.ok || !res.letter) {
        onToast(res.error || 'No se pudo guardar la carta.', 'error');
        return false;
      }
      setLetter(res.letter);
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
      {/* Sticky Emerald & Gold Navigation Bar */}
      <header className="top-nav">
        <div className="top-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              className="pulse-gold-glow"
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, #9B231E, #E1251B)',
                border: '1.5px solid #F5E1A4',
              }}
            >
              <StarburstEight size={28} color="#FFFFFF" accent="#F5E1A4" />
            </div>
            <div>
              <div
                className="font-display gold-shimmer-text"
                style={{ fontSize: '1.14rem', fontWeight: 700, lineHeight: 1.15 }}
              >
                Carta a Papá Noel
              </div>
              <div style={{ fontSize: '0.76rem', color: '#F5E1A4' }}>
                Cuenta de <strong style={{ color: '#FFFFFF' }}>{user.username}</strong>
                {dirty ? (
                  <span style={{ color: '#FFE58F', marginLeft: 8, fontWeight: 700 }}>
                    • Cambios sin guardar
                  </span>
                ) : (
                  <span style={{ color: '#9EF5CE', marginLeft: 8, fontWeight: 700 }}>
                    • Guardada en la nube ✓
                  </span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 9 }}>
            <button
              type="button"
              className="btn-gold"
              onClick={() => handleSaveLetter()}
              disabled={saving}
              style={{ padding: '10px 18px' }}
            >
              <Save size={16} />
              <span>{saving ? 'Guardando...' : 'Guardar Carta'}</span>
            </button>

            <button
              type="button"
              className="btn-ruby"
              onClick={handleOpenQr}
              style={{ padding: '10px 18px' }}
            >
              <QrCode size={16} />
              <span>QR para el Sobre</span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              onClick={async () => {
                if (dirty) await handleSaveLetter();
                onOpenPublicPreview(letter.share_slug);
              }}
              title="Ver cómo se abre tu carta al escanear el QR"
            >
              <Eye size={16} />
              <span>Ver Sobre</span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              onClick={onLogout}
              title="Cerrar sesión"
              style={{ padding: '10px 12px' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile View Switcher */}
      <div className="mobile-view-tabs" style={{ paddingLeft: 6, paddingRight: 6 }}>
        <button
          type="button"
          className={`auth-tab ${mobileTab === 'edit' ? 'active' : ''}`}
          onClick={() => setMobileTab('edit')}
        >
          Editar Carta y Regalos
        </button>
        <button
          type="button"
          className={`auth-tab ${mobileTab === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          Vista Previa Brillante
        </button>
      </div>

      {/* Main Split Workspace */}
      <main className="editor-workspace">
        {/* Left Column: Pine Emerald Editor Panel */}
        <section
          className={`festive-panel ${mobileTab === 'preview' ? 'hide-on-mobile-tab' : ''}`}
          style={{ padding: '22px 22px 24px', display: 'grid', gap: 20 }}
        >
          <EsperanzaMosaicRibbon height={28} />

          {/* Section A: Mercado Libre Gifts Manager */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Gift size={19} style={{ color: '#F5E1A4' }} />
                <h3 className="font-display" style={{ margin: 0, fontSize: '1.02rem', color: '#FFFFFF' }}>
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
                style={{ padding: '8px 14px', fontSize: '0.82rem' }}
              >
                <Plus size={16} />
                <span>Agregar Regalo</span>
              </button>
            </div>

            {letter.wishes.length === 0 ? (
              <div
                style={{
                  padding: '15px 14px',
                  borderRadius: 14,
                  background: 'rgba(0, 44, 35, 0.56)',
                  border: '1px dashed rgba(245, 225, 164, 0.45)',
                  fontSize: '0.82rem',
                  color: '#FFF6DE',
                  lineHeight: 1.48,
                }}
              >
                Pegá links de <strong style={{ color: '#F5E1A4' }}>Mercado Libre</strong> para que
                aparezca la foto del producto en tu carta. El link queda oculto y se abre al tocar
                la imagen.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {letter.wishes.map((w, idx) => (
                  <div
                    key={w.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 11,
                      padding: '9px 11px',
                      borderRadius: 14,
                      background: 'rgba(0, 44, 35, 0.65)',
                      border: '1px solid rgba(245, 225, 164, 0.34)',
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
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
                          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 3 }}
                        />
                      ) : (
                        <Gift size={20} style={{ color: '#9B231E' }} />
                      )}
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.84rem',
                          color: '#FFFFFF',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {w.title}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#F5E1A4' }}>
                        {w.note ? w.note : 'Link oculto en la imagen ✓'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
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
                        style={{ padding: '6px 8px', color: '#FFB4AC' }}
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

          <hr style={{ border: 'none', borderTop: '1px solid rgba(245, 225, 164, 0.25)', margin: 0 }} />

          {/* Section B: Formal Letter Editor */}
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ScrollText size={19} style={{ color: '#F5E1A4' }} />
              <h3 className="font-display" style={{ margin: 0, fontSize: '1.02rem', color: '#FFFFFF' }}>
                Redacción Formal de tu Carta
              </h3>
            </div>

            <div>
              <div className="festive-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wand2 size={13} />
                <span>Plantillas Formales (opcional)</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {FORMAL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className="btn-ghost"
                    onClick={() => applyTemplate(tpl.id)}
                    style={{ padding: '7px 11px', fontSize: '0.76rem' }}
                  >
                    ✦ {tpl.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="festive-label" htmlFor="ed-city">
                  Ciudad / Lugar
                </label>
                <input
                  id="ed-city"
                  type="text"
                  className="festive-input"
                  value={letter.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  maxLength={100}
                />
              </div>
              <div>
                <label className="festive-label" htmlFor="ed-date">
                  Fecha formal
                </label>
                <input
                  id="ed-date"
                  type="text"
                  className="festive-input"
                  value={letter.letter_date}
                  onChange={(e) => updateField('letter_date', e.target.value)}
                  maxLength={80}
                />
              </div>
            </div>

            <div>
              <label className="festive-label" htmlFor="ed-salutation">
                Encabezado / Saludo formal
              </label>
              <input
                id="ed-salutation"
                type="text"
                className="festive-input"
                value={letter.salutation}
                onChange={(e) => updateField('salutation', e.target.value)}
                maxLength={160}
              />
            </div>

            <div>
              <label className="festive-label" htmlFor="ed-intro">
                Párrafo de apertura
              </label>
              <textarea
                id="ed-intro"
                className="festive-textarea"
                rows={3}
                value={letter.intro}
                onChange={(e) => updateField('intro', e.target.value)}
                maxLength={3000}
              />
            </div>

            <div>
              <label className="festive-label" htmlFor="ed-body">
                Cuerpo de la carta y peticiones
              </label>
              <textarea
                id="ed-body"
                className="festive-textarea"
                rows={4}
                value={letter.body}
                onChange={(e) => updateField('body', e.target.value)}
                maxLength={6000}
              />
            </div>

            <div>
              <label className="festive-label" htmlFor="ed-closing">
                Despedida formal y agradecimiento
              </label>
              <textarea
                id="ed-closing"
                className="festive-textarea"
                rows={3}
                value={letter.closing}
                onChange={(e) => updateField('closing', e.target.value)}
                maxLength={3000}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="festive-label" htmlFor="ed-sender">
                  Tu nombre (Remitente)
                </label>
                <input
                  id="ed-sender"
                  type="text"
                  className="festive-input"
                  value={letter.sender_name}
                  onChange={(e) => updateField('sender_name', e.target.value)}
                  maxLength={100}
                />
              </div>
              <div>
                <label className="festive-label" htmlFor="ed-sign">
                  Firma manuscrita
                </label>
                <input
                  id="ed-sign"
                  type="text"
                  className="festive-input"
                  value={letter.signature}
                  onChange={(e) => updateField('signature', e.target.value)}
                  maxLength={160}
                />
              </div>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(245, 225, 164, 0.25)', margin: 0 }} />

          {/* Section C: Stationery Paper & Wax Seal Style */}
          <div style={{ display: 'grid', gap: 14 }}>
            <div>
              <div className="festive-label">Papel de la Carta</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {PAPER_OPTIONS.map((opt) => {
                  const active = letter.paper_style === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('paper_style', opt.id)}
                      style={{
                        padding: '9px 8px',
                        borderRadius: 12,
                        border: active
                          ? '2px solid #F5E1A4'
                          : '1px solid rgba(245, 225, 164, 0.3)',
                        background: active ? 'rgba(225, 37, 27, 0.35)' : 'rgba(0, 44, 35, 0.55)',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.73rem',
                        fontWeight: 600,
                      }}
                    >
                      <span
                        style={{
                          width: 34,
                          height: 20,
                          borderRadius: 6,
                          background: opt.swatch,
                          border: '1px solid rgba(201, 164, 82, 0.7)',
                        }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="festive-label">Sello de Lacre Navideño</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {SEAL_OPTIONS.map((seal) => {
                  const active = letter.seal_style === seal.id;
                  return (
                    <button
                      key={seal.id}
                      type="button"
                      onClick={() => updateField('seal_style', seal.id)}
                      style={{
                        padding: '8px 6px',
                        borderRadius: 12,
                        border: active
                          ? '2px solid #F5E1A4'
                          : '1px solid rgba(245, 225, 164, 0.3)',
                        background: active ? 'rgba(225, 37, 27, 0.35)' : 'rgba(0, 44, 35, 0.55)',
                        color: '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.68rem',
                        fontWeight: 600,
                      }}
                    >
                      <WaxSeal style={seal.id} size={42} />
                      <span style={{ textAlign: 'center', lineHeight: 1.15 }}>{seal.subtitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Live Sparkling Formal Parchment Preview */}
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
