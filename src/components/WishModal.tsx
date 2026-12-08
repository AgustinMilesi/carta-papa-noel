import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  ExternalLink,
  ImagePlus,
  Link2,
  Loader2,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  compressImageToDataUrl,
  extractUrlFromSharedText,
  isUsableProductImage,
  isValidHttpUrl,
  parseMercadoLibreUrl,
  resolveProductFromUrl,
} from '../lib/mercadolibre';
import type { WishItem, WishPriority } from '../types';

interface WishModalProps {
  initialWish?: WishItem | null;
  onClose: () => void;
  onSave: (wish: WishItem) => void;
}

export function WishModal({ initialWish, onClose, onSave }: WishModalProps) {
  const [mlUrl, setMlUrl] = useState(initialWish?.mlUrl || '');
  const [title, setTitle] = useState(initialWish?.title || '');
  const [imageUrl, setImageUrl] = useState(initialWish?.imageUrl || '');
  const [note, setNote] = useState(initialWish?.note || '');
  const [priority, setPriority] = useState<WishPriority>(initialWish?.priority || 'sueno');
  const [priceHint, setPriceHint] = useState(initialWish?.priceHint || '');

  const [fetching, setFetching] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'ok' | 'info' | 'error'>('info');
  const [imgBroken, setImgBroken] = useState(false);
  const [isDraggingImg, setIsDraggingImg] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Support Ctrl+V image pasting directly anywhere inside the modal!
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const blob = item.getAsFile();
          if (blob) {
            try {
              const dataUrl = await compressImageToDataUrl(blob);
              setImageUrl(dataUrl);
              setImgBroken(false);
              setStatusKind('ok');
              setStatusMsg('¡Foto pegada desde el portapapeles! Quedó lista para tu carta.');
            } catch (err) {
              setStatusKind('error');
              setStatusMsg(err instanceof Error ? err.message : 'No pudimos procesar la imagen pegada.');
            }
          }
          return;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleFetchFromUrl = async (targetUrl?: string) => {
    const extracted = extractUrlFromSharedText(targetUrl ?? mlUrl);
    const urlToUse = extracted.url;
    if (!isValidHttpUrl(urlToUse)) {
      setStatusKind('error');
      setStatusMsg('Pegá un link válido que empiece con https:// (por ejemplo de Mercado Libre).');
      return;
    }

    if (urlToUse !== mlUrl) {
      setMlUrl(urlToUse);
    }

    setFetching(true);
    setStatusMsg(null);
    setImgBroken(false);

    // Quick immediate title guess from ML share text or URL slug while fetching OG metadata
    const quick = parseMercadoLibreUrl(urlToUse);
    if (!title.trim()) {
      if (extracted.sharedTitle) {
        setTitle(extracted.sharedTitle);
      } else if (quick.titleGuess) {
        setTitle(quick.titleGuess);
      }
    }

    try {
      const result = await resolveProductFromUrl(urlToUse);
      if (result.title && (!title.trim() || result.autoImageFound)) {
        setTitle(result.title);
      }
      if (result.imageUrl) {
        setImageUrl(result.imageUrl);
        setImgBroken(false);
      }
      if (result.priceHint && !priceHint.trim()) {
        setPriceHint(result.priceHint);
      }
      setStatusKind(result.autoImageFound ? 'ok' : 'info');
      setStatusMsg(result.statusMessage);
    } catch {
      setStatusKind('info');
      setStatusMsg(
        'No se pudo obtener la foto automáticamente. Podés arrastrar la foto desde Mercado Libre acá, copiarla y pegarla con Ctrl+V, o pegar su dirección de imagen.'
      );
    } finally {
      setFetching(false);
    }
  };

  const handleUrlChange = (val: string) => {
    const extracted = extractUrlFromSharedText(val);
    setMlUrl(extracted.url || val);
    if (!title.trim()) {
      if (extracted.sharedTitle) {
        setTitle(extracted.sharedTitle);
      } else if (isValidHttpUrl(extracted.url)) {
        const quick = parseMercadoLibreUrl(extracted.url);
        if (quick.titleGuess) {
          setTitle(quick.titleGuess);
        }
      }
    }
  };

  const handleDropImage = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingImg(false);

    // Case 1: Local image file dropped
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await compressImageToDataUrl(file);
        setImageUrl(dataUrl);
        setImgBroken(false);
        setStatusKind('ok');
        setStatusMsg('¡Foto del producto cargada al soltarla!');
      } catch (err) {
        setStatusKind('error');
        setStatusMsg(err instanceof Error ? err.message : 'No pudimos procesar esa foto.');
      }
      return;
    }

    // Case 2: Image dragged directly from a Mercado Libre browser tab!
    const html = e.dataTransfer.getData('text/html');
    const srcMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    const uriList = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    const candidate = (srcMatch?.[1] || uriList || '').trim();
    if (candidate && isUsableProductImage(candidate)) {
      setImageUrl(candidate);
      setImgBroken(false);
      setStatusKind('ok');
      setStatusMsg('¡Foto tomada directamente desde Mercado Libre!');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
      setImgBroken(false);
      setStatusKind('ok');
      setStatusMsg('¡Foto cargada con éxito!');
    } catch (err) {
      setStatusKind('error');
      setStatusMsg(err instanceof Error ? err.message : 'No pudimos cargar esa foto.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = extractUrlFromSharedText(mlUrl).url;
    if (!isValidHttpUrl(cleanUrl)) {
      setStatusKind('error');
      setStatusMsg('Ingresá el link de Mercado Libre (debe comenzar con https://).');
      return;
    }

    const finalTitle = title.trim() || parseMercadoLibreUrl(cleanUrl).titleGuess || 'Regalo de Mercado Libre';
    const wish: WishItem = {
      id: initialWish?.id || `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: finalTitle,
      mlUrl: cleanUrl,
      imageUrl: imgBroken ? '' : imageUrl.trim(),
      note: note.trim(),
      priority,
      priceHint: priceHint.trim(),
    };
    onSave(wish);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Agregar regalo de Mercado Libre">
      <div className="paper-stack" style={{ width: '100%', maxWidth: 660 }}>
        <span
          className="washi-tape washi-gold"
          style={{ top: -9, right: 32, transform: 'rotate(5deg)' }}
          aria-hidden="true"
        />
        <div className="festive-panel modal-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sparkles size={20} style={{ color: '#ffe082' }} />
            <h3 className="font-display" style={{ margin: 0, fontSize: '1.2rem', color: '#ffeaa7' }}>
              {initialWish ? 'Editar Regalo Navideño' : 'Agregar Regalo de Mercado Libre'}
            </h3>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClose}
            style={{ padding: '7px 9px' }}
            aria-label="Cerrar ventana"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 15 }}>
          {/* Step 1: Mercado Libre Link */}
          <div>
            <label className="festive-label" htmlFor="wish-ml-url">
              1. Link de la publicación de Mercado Libre (oculto en la carta)
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: '1 1 260px' }}>
                <Link2
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#9B231E',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="wish-ml-url"
                  type="text"
                  className="festive-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Pegá el link de Mercado Libre (https://www.mercadolibre.com.ar/...)"
                  value={mlUrl}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    if (isValidHttpUrl(pasted)) {
                      setTimeout(() => handleFetchFromUrl(pasted), 60);
                    }
                  }}
                  required
                />
              </div>
              <button
                type="button"
                className="btn-gold"
                onClick={() => handleFetchFromUrl()}
                disabled={fetching || !mlUrl.trim()}
                style={{ padding: '10px 16px', whiteSpace: 'nowrap' }}
              >
                {fetching ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
                <span>{fetching ? 'Buscando foto...' : 'Obtener foto'}</span>
              </button>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#dfc9a2', marginTop: 6 }}>
              En tu carta <strong>el link nunca se va a ver</strong>: solo aparece la foto del
              producto y al hacer clic te manda a esta publicación.
            </div>
          </div>

          {statusMsg && (
            <div
              style={{
                padding: '10px 13px',
                borderRadius: 12,
                fontSize: '0.82rem',
                lineHeight: 1.45,
                background:
                  statusKind === 'ok'
                    ? 'rgba(18, 112, 74, 0.34)'
                    : statusKind === 'error'
                      ? 'rgba(185, 22, 48, 0.32)'
                      : 'rgba(243, 191, 73, 0.14)',
                border:
                  statusKind === 'ok'
                    ? '1px solid rgba(110, 240, 180, 0.45)'
                    : statusKind === 'error'
                      ? '1px solid rgba(255, 130, 150, 0.5)'
                      : '1px solid rgba(255, 224, 138, 0.38)',
                color: '#fff6e0',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
              }}
            >
              {statusKind === 'ok' && <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2, color: '#7ff5c2' }} />}
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Step 2: Live Photo Preview + Easy Photo Controls */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '150px minmax(0, 1fr)',
              gap: 14,
              alignItems: 'center',
              padding: 14,
              borderRadius: 16,
              background: 'rgba(0, 44, 35, 0.58)',
              border: '1px solid rgba(245, 225, 164, 0.34)',
            }}
          >
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingImg(true);
              }}
              onDragLeave={() => setIsDraggingImg(false)}
              onDrop={handleDropImage}
              style={{
                width: 150,
                height: 150,
                borderRadius: 14,
                overflow: 'hidden',
                background: 'radial-gradient(circle, #fffdf7, #f3e4c3)',
                border: isDraggingImg
                  ? '2.5px dashed #ffd966'
                  : '2px solid rgba(245, 191, 73, 0.55)',
                boxShadow: isDraggingImg ? '0 0 22px rgba(255, 217, 102, 0.6)' : 'none',
                display: 'grid',
                placeItems: 'center',
                position: 'relative',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              {imageUrl && !imgBroken ? (
                <img
                  src={imageUrl}
                  alt={title || 'Vista previa del regalo'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgBroken(true)}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 8 }}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: 12, color: '#824f24' }}>
                  <ImagePlus size={28} style={{ opacity: 0.7 }} />
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 6 }}>
                    Soltá o pegá la foto acá
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gap: 9 }}>
              <label className="festive-label" htmlFor="wish-img-url" style={{ marginBottom: 0 }}>
                2. Foto del producto (automática, Ctrl+V o link de imagen)
              </label>
              <input
                id="wish-img-url"
                type="text"
                className="festive-input"
                style={{ padding: '9px 12px', fontSize: '0.84rem' }}
                placeholder="Pegá el link de la foto (clic derecho → Copiar dirección de imagen)"
                value={imageUrl.startsWith('data:image/') ? '[Imagen pegada/subida lista ✓]' : imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setImgBroken(false);
                }}
              />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ padding: '7px 12px', fontSize: '0.8rem' }}
                >
                  <Upload size={14} />
                  <span>Subir foto</span>
                </button>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.76rem',
                    color: '#f5d896',
                    padding: '6px 10px',
                    borderRadius: 10,
                    background: 'rgba(255, 224, 138, 0.1)',
                  }}
                >
                  <ClipboardPaste size={13} />
                  <span>Tip: Ctrl+V pega cualquier imagen copiada</span>
                </span>
                {imageUrl && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setImageUrl('');
                      setImgBroken(false);
                    }}
                    style={{ padding: '7px 10px', fontSize: '0.78rem' }}
                  >
                    Quitar foto
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Step 3: Name, Priority, Note */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: 12 }}>
            <div>
              <label className="festive-label" htmlFor="wish-title">
                Nombre del regalo
              </label>
              <input
                id="wish-title"
                type="text"
                className="festive-input"
                placeholder="Ej: Auriculares Sony WH-CH520"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                required
              />
            </div>

            <div>
              <label className="festive-label" htmlFor="wish-priority">
                Nivel de ilusión
              </label>
              <select
                id="wish-priority"
                className="festive-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as WishPriority)}
              >
                <option value="sueno">★ Mi Mayor Sueño</option>
                <option value="deseado">✦ Muy Deseado</option>
                <option value="sorpresa">❄ Sorpresa Especial</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 12 }}>
            <div>
              <label className="festive-label" htmlFor="wish-note">
                Detalle para Papá Noel (opcional)
              </label>
              <input
                id="wish-note"
                type="text"
                className="festive-input"
                placeholder="Ej: En color negro o azul, talle M"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={280}
              />
            </div>

            <div>
              <label className="festive-label" htmlFor="wish-price">
                Precio aprox. (opc.)
              </label>
              <input
                id="wish-price"
                type="text"
                className="festive-input"
                placeholder="Ej: $ 89.999"
                value={priceHint}
                onChange={(e) => setPriceHint(e.target.value)}
                maxLength={50}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              paddingTop: 8,
              borderTop: '1px solid rgba(255, 224, 138, 0.18)',
            }}
          >
            {isValidHttpUrl(mlUrl) ? (
              <a
                href={mlUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.8rem',
                  color: '#ffe08a',
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={14} />
                <span>Probar link de Mercado Libre</span>
              </a>
            ) : (
              <span />
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn-gold">
                <Sparkles size={16} />
                <span>{initialWish ? 'Guardar Cambios' : 'Agregar a Mi Carta'}</span>
              </button>
            </div>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
