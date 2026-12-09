import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Link2,
  Loader2,
  Search,
  Sparkles,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  compressImageToDataUrl,
  extractUrlFromSharedText,
  isUsableProductImage,
  isValidHttpUrl,
  parseMercadoLibreUrl,
  resolveProductFromUrl,
  searchPhotosByTitle,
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
  const [candidateImages, setCandidateImages] = useState<string[]>([]);
  const [note, setNote] = useState(initialWish?.note || '');
  const [priority, setPriority] = useState<WishPriority>(initialWish?.priority || 'sueno');
  const [priceHint, setPriceHint] = useState(initialWish?.priceHint || '');

  const [fetching, setFetching] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusKind, setStatusKind] = useState<'ok' | 'info' | 'error'>('info');
  const [imgBroken, setImgBroken] = useState(false);
  const [isDraggingImg, setIsDraggingImg] = useState(false);
  const [showManualImgInput, setShowManualImgInput] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastAutoFetchedUrlRef = useRef<string>(initialWish?.mlUrl || '');

  // Support Ctrl+V image pasting directly anywhere inside the modal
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
              setStatusMsg('¡Foto pegada desde el portapapeles!');
            } catch (err) {
              setStatusKind('error');
              setStatusMsg(err instanceof Error ? err.message : 'No pudimos procesar la imagen.');
            }
          }
          return;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleFetchFromUrl = async (targetRaw?: string) => {
    const raw = targetRaw ?? mlUrl;
    const extracted = extractUrlFromSharedText(raw);
    const urlToUse = extracted.url;

    if (!isValidHttpUrl(urlToUse)) {
      setStatusKind('error');
      setStatusMsg('Pegá un link válido (que empiece con https://) o cargá el regalo a mano abajo.');
      return;
    }

    lastAutoFetchedUrlRef.current = urlToUse;
    if (urlToUse !== mlUrl) {
      setMlUrl(urlToUse);
    }

    setFetching(true);
    setStatusKind('info');
    setStatusMsg('Buscando foto, nombre y precio automáticamente...');
    setImgBroken(false);

    // Immediate instant title guess from URL while fetching photo & price
    const quick = parseMercadoLibreUrl(raw);
    if (extracted.sharedTitle) {
      setTitle(extracted.sharedTitle);
    } else if (quick.titleGuess) {
      setTitle(quick.titleGuess);
    }

    try {
      const result = await resolveProductFromUrl(raw);
      if (result.title) {
        setTitle(result.title);
      }
      if (result.imageUrl) {
        setImageUrl(result.imageUrl);
        setImgBroken(false);
      }
      setCandidateImages(result.candidateImages || []);
      if (result.priceHint) {
        setPriceHint(result.priceHint);
      }
      setStatusKind(result.autoImageFound ? 'ok' : 'info');
      setStatusMsg(result.statusMessage);
    } catch {
      setStatusKind('info');
      setStatusMsg('No pudimos traer la foto automáticamente. Podés subirla o buscarla por nombre.');
    } finally {
      setFetching(false);
    }
  };

  // Single clean auto-trigger when user pastes or types any valid URL (zero duplicate paste races!)
  useEffect(() => {
    const extracted = extractUrlFromSharedText(mlUrl);
    if (!extracted.url || !isValidHttpUrl(extracted.url)) return;
    if (extracted.url === lastAutoFetchedUrlRef.current) return;

    const timer = window.setTimeout(() => {
      handleFetchFromUrl(mlUrl);
    }, 280);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mlUrl]);

  const handleSearchPhotoByName = async () => {
    const q = title.trim();
    if (!q) {
      setStatusKind('error');
      setStatusMsg('Escribí primero el nombre del regalo para buscar una foto.');
      return;
    }
    setFetching(true);
    setStatusKind('info');
    setStatusMsg(`Buscando fotos de “${q}”...`);
    try {
      const photos = await searchPhotosByTitle(q);
      if (photos.length > 0) {
        setImageUrl(photos[0]);
        setCandidateImages(photos);
        setImgBroken(false);
        setStatusKind('ok');
        setStatusMsg('¡Listo! Elegí la foto que más te guste.');
      } else {
        setStatusKind('info');
        setStatusMsg('No encontramos fotos con ese nombre. Podés subir una desde tu celular o PC.');
      }
    } finally {
      setFetching(false);
    }
  };

  const handleDropImage = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingImg(false);

    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await compressImageToDataUrl(file);
        setImageUrl(dataUrl);
        setImgBroken(false);
        setStatusKind('ok');
        setStatusMsg('¡Foto cargada al soltarla!');
      } catch (err) {
        setStatusKind('error');
        setStatusMsg(err instanceof Error ? err.message : 'No pudimos procesar esa foto.');
      }
      return;
    }

    const html = e.dataTransfer.getData('text/html');
    const srcMatch = html.match(/<img[^>]+src=["']([^"']+)["']/i);
    const uriList = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    const candidate = (srcMatch?.[1] || uriList || '').trim();
    if (candidate && isUsableProductImage(candidate)) {
      setImageUrl(candidate);
      setImgBroken(false);
      setStatusKind('ok');
      setStatusMsg('¡Foto tomada directamente desde la publicación!');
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
    const rawLink = mlUrl.trim();
    const extractedLink = rawLink ? extractUrlFromSharedText(rawLink).url : '';

    if (rawLink && !isValidHttpUrl(extractedLink)) {
      setStatusKind('error');
      setStatusMsg('Si ponés un link, tiene que empezar con https:// (o dejalo vacío para cargar el regalo a mano).');
      return;
    }

    const finalTitle =
      title.trim() ||
      (extractedLink ? parseMercadoLibreUrl(extractedLink).titleGuess : '') ||
      '';

    if (!finalTitle) {
      setStatusKind('error');
      setStatusMsg('Escribí el nombre del regalo o pegá un link de Mercado Libre.');
      return;
    }

    const wish: WishItem = {
      id: initialWish?.id || `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: finalTitle,
      mlUrl: extractedLink,
      imageUrl: imgBroken ? '' : imageUrl.trim(),
      note: note.trim(),
      priority,
      priceHint: priceHint.trim(),
    };
    onSave(wish);
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Agregar regalo navideño"
    >
      <div className="paper-stack" style={{ width: '100%', maxWidth: 640 }}>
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
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Sparkles size={20} style={{ color: '#F5E1A4' }} />
              <h3 className="font-display" style={{ margin: 0, fontSize: '1.12rem', color: '#FFFFFF' }}>
                {initialWish ? 'Editar Regalo' : 'Agregar Regalo a tu Carta'}
              </h3>
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={onClose}
              style={{ padding: '6px 9px' }}
              aria-label="Cerrar ventana"
            >
              <X size={17} />
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
            {/* Step 1: Optional Mercado Libre Link */}
            <div>
              <label className="festive-label" htmlFor="wish-ml-url">
                Link de Mercado Libre (opcional — si lo pegás se completa solo ✨)
              </label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: '1 1 220px' }}>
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
                    placeholder="Pegá el link o dejalo vacío para cargar a mano..."
                    value={mlUrl}
                    onChange={(e) => setMlUrl(e.target.value)}
                  />
                </div>
                {mlUrl.trim() && (
                  <button
                    type="button"
                    className="btn-gold"
                    onClick={() => handleFetchFromUrl()}
                    disabled={fetching}
                    style={{ padding: '10px 15px 10px 21px', whiteSpace: 'nowrap' }}
                  >
                    {fetching ? <Loader2 size={15} className="spin" /> : <Wand2 size={15} />}
                    <span>{fetching ? 'Buscando...' : 'Autocompletar'}</span>
                  </button>
                )}
              </div>
              <div style={{ fontSize: '0.74rem', color: '#F5E1A4', marginTop: 6 }}>
                Podés pegar un link (corto o largo) o simplemente escribir el regalo a mano abajo.
              </div>
            </div>

            {statusMsg && (
              <div
                style={{
                  padding: '9px 12px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  lineHeight: 1.4,
                  background:
                    statusKind === 'ok'
                      ? '#FFF9EC'
                      : statusKind === 'error'
                        ? '#E1251B'
                        : 'rgba(0, 44, 35, 0.72)',
                  color: statusKind === 'ok' ? '#005846' : '#FFFFFF',
                  border: '1.5px solid #F5E1A4',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                {fetching ? (
                  <Loader2 size={15} className="spin" style={{ flexShrink: 0 }} />
                ) : statusKind === 'ok' ? (
                  <CheckCircle2 size={16} style={{ flexShrink: 0, color: '#006853' }} />
                ) : null}
                <span>{statusMsg}</span>
              </div>
            )}

            {/* Step 2: Product Preview + Manual or Auto-filled Name/Price/Priority */}
            <div className="wish-preview-grid">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingImg(true);
                }}
                onDragLeave={() => setIsDraggingImg(false)}
                onDrop={handleDropImage}
                style={{
                  width: 124,
                  height: 124,
                  overflow: 'hidden',
                  background: '#ffffff',
                  border: isDraggingImg ? '2.5px dashed #E1251B' : '2px solid #C9A452',
                  display: 'grid',
                  placeItems: 'center',
                  position: 'relative',
                }}
              >
                {fetching && !imageUrl ? (
                  <div style={{ textAlign: 'center', color: '#006853' }}>
                    <Loader2 size={26} className="spin" />
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, marginTop: 6 }}>
                      Trayendo foto...
                    </div>
                  </div>
                ) : imageUrl && !imgBroken ? (
                  <img
                    src={imageUrl}
                    alt={title || 'Vista previa del regalo'}
                    referrerPolicy="no-referrer"
                    onError={() => setImgBroken(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 6 }}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: 10, color: '#6D3A2C' }}>
                    <ImagePlus size={26} />
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, marginTop: 5 }}>
                      Foto (opcional)
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gap: 8 }}>
                <div>
                  <label className="festive-label" htmlFor="wish-title">
                    Nombre del regalo *
                  </label>
                  <input
                    id="wish-title"
                    type="text"
                    className="festive-input"
                    style={{ padding: '9px 11px', fontSize: '0.86rem' }}
                    placeholder="Ej: Pelota de fútbol, Muñeca, Auriculares..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={160}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                  <div>
                    <label className="festive-label" htmlFor="wish-price">
                      Precio (opcional)
                    </label>
                    <input
                      id="wish-price"
                      type="text"
                      className="festive-input"
                      style={{ padding: '9px 11px', fontSize: '0.84rem' }}
                      placeholder="$ ..."
                      value={priceHint}
                      onChange={(e) => setPriceHint(e.target.value)}
                      maxLength={50}
                    />
                  </div>
                  <div>
                    <label className="festive-label" htmlFor="wish-priority">
                      Ilusión
                    </label>
                    <select
                      id="wish-priority"
                      className="festive-select"
                      style={{ padding: '9px 10px', fontSize: '0.82rem' }}
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as WishPriority)}
                    >
                      <option value="sueno">★ Mi Mayor Sueño</option>
                      <option value="deseado">✦ Muy Deseado</option>
                      <option value="sorpresa">❄ Sorpresa</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Alternative auto-found product photos strip */}
            {candidateImages.length > 1 && (
              <div>
                <div className="festive-label" style={{ marginBottom: 6 }}>
                  Elegí la foto que más te guste:
                </div>
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                  {candidateImages.map((cand, i) => {
                    const selected = cand === imageUrl;
                    return (
                      <button
                        key={cand}
                        type="button"
                        onClick={() => {
                          setImageUrl(cand);
                          setImgBroken(false);
                        }}
                        style={{
                          width: 56,
                          height: 56,
                          flexShrink: 0,
                          padding: 3,
                          background: '#ffffff',
                          border: selected ? '3px solid #E1251B' : '2px solid #C9A452',
                          cursor: 'pointer',
                        }}
                        title={`Usar foto ${i + 1}`}
                      >
                        <img
                          src={cand}
                          alt={`Opción ${i + 1}`}
                          referrerPolicy="no-referrer"
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Note + Photo helper buttons */}
            <div>
              <label className="festive-label" htmlFor="wish-note">
                Detalle para Papá Noel (opcional: color, talle, modelo)
              </label>
              <input
                id="wish-note"
                type="text"
                className="festive-input"
                placeholder="Ej: Color azul o talle M"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={280}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              <button
                type="button"
                className="btn-ghost"
                onClick={handleSearchPhotoByName}
                disabled={fetching || !title.trim()}
                style={{ padding: '7px 11px', fontSize: '0.76rem' }}
              >
                <Search size={13} />
                <span>Buscar foto por nombre</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => fileInputRef.current?.click()}
                style={{ padding: '7px 11px', fontSize: '0.76rem' }}
              >
                <Upload size={13} />
                <span>Subir foto</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowManualImgInput((v) => !v)}
                style={{ padding: '7px 11px', fontSize: '0.76rem' }}
              >
                <span>{showManualImgInput ? 'Ocultar link de foto' : 'Link de foto'}</span>
              </button>
              {mlUrl.trim() && isValidHttpUrl(mlUrl) && (
                <a
                  href={extractUrlFromSharedText(mlUrl).url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    marginLeft: 'auto',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.76rem',
                    color: '#F5E1A4',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  <ExternalLink size={13} />
                  <span>Ver publicación</span>
                </a>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </div>

            {showManualImgInput && (
              <input
                id="wish-img-url"
                type="text"
                className="festive-input"
                style={{ padding: '9px 11px', fontSize: '0.82rem' }}
                placeholder="Pegá la URL de una imagen (https://...)"
                value={imageUrl.startsWith('data:image/') ? '[Imagen subida lista ✓]' : imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setImgBroken(false);
                }}
              />
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 10,
                paddingTop: 8,
                borderTop: '1px dashed rgba(245, 225, 164, 0.35)',
              }}
            >
              <button type="button" className="btn-ghost" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn-gold" disabled={fetching}>
                <Sparkles size={15} />
                <span>{initialWish ? 'Guardar Regalo' : 'Agregar a Mi Carta'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
