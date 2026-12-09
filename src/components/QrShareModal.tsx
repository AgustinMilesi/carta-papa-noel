import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Printer,
  QrCode,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { generateEnvelopeQrCardDataUrl, generatePlainQrDataUrl } from '../lib/qrCard';

interface QrShareModalProps {
  shareUrl: string;
  senderName: string;
  onClose: () => void;
  onToast: (message: string, kind?: 'success' | 'error') => void;
  onOpenPublic: () => void;
}

export function QrShareModal({
  shareUrl,
  senderName,
  onClose,
  onToast,
  onOpenPublic,
}: QrShareModalProps) {
  const [viewMode, setViewMode] = useState<'envelope-card' | 'plain-qr'>('envelope-card');
  const [cardDataUrl, setCardDataUrl] = useState<string>('');
  const [plainQrUrl, setPlainQrUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      generateEnvelopeQrCardDataUrl(shareUrl, senderName),
      generatePlainQrDataUrl(shareUrl),
    ])
      .then(([card, plain]) => {
        if (!active) return;
        setCardDataUrl(card);
        setPlainQrUrl(plain);
      })
      .catch(() => {
        if (active) onToast('No se pudo generar el código QR.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shareUrl, senderName, onToast]);

  const activeImage = viewMode === 'envelope-card' ? cardDataUrl : plainQrUrl;

  const handleDownload = (dataUrl: string, filename: string) => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onToast('¡Imagen QR descargada! Lista para tu sobre de Navidad 🎄');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onToast('¡Enlace público copiado al portapapeles!');
      setTimeout(() => setCopied(false), 2400);
    } catch {
      onToast('No se pudo copiar automáticamente. Copialo desde el campo.', 'error');
    }
  };

  const handleWhatsAppShare = async () => {
    const cleanSender = senderName?.trim();
    const text = [
      '★ ¡Llegó una Carta a Papá Noel! ★',
      '',
      cleanSender
        ? `Te comparto la carta de Navidad de ${cleanSender} con todos sus deseos.`
        : 'Te comparto mi carta de Navidad con todos mis deseos.',
      'Escaneá el QR de la foto o abrí el sobre mágico acá:',
      shareUrl,
    ].join('\n');

    // On mobile (Android / iOS), share the actual decorated QR Card PNG photo + caption!
    if (activeImage && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const res = await fetch(activeImage);
        const blob = await res.blob();
        const file = new File(
          [blob],
          viewMode === 'envelope-card' ? 'tarjeta-carta-papa-noel-qr.png' : 'carta-papa-noel-qr.png',
          { type: 'image/png' }
        );

        if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: cleanSender ? `Carta a Papá Noel de ${cleanSender}` : 'Carta a Papá Noel',
            text,
          });
          return;
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        // fallback to WhatsApp web/app link below
      }
    }

    // Desktop / fallback: WhatsApp shows our dynamic OpenGraph card with the QR image + clean UTF-8 text!
    window.open(
      `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Compartir QR para el sobre de Navidad">
      <div className="paper-stack" style={{ width: '100%', maxWidth: 720 }}>
        <span
          className="washi-tape washi-crimson"
          style={{ top: -9, left: 32, transform: 'rotate(-5deg)' }}
          aria-hidden="true"
        />
        <div className="festive-panel modal-card" style={{ maxWidth: 720 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <QrCode size={22} style={{ color: '#ffe082' }} />
            <div>
              <h3 className="font-display" style={{ margin: 0, fontSize: '1.22rem', color: '#ffeaa7' }}>
                QR para tu Sobre de Navidad
              </h3>
              <div style={{ fontSize: '0.8rem', color: '#dfc9a2' }}>
                Imprimilo, recortalo o compartilo: cada cambio que guardes se actualiza solo.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClose}
            style={{ padding: '7px 9px' }}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="auth-tabs" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`auth-tab ${viewMode === 'envelope-card' ? 'active' : ''}`}
            onClick={() => setViewMode('envelope-card')}
          >
            ✦ Tarjeta Decorada para Sobre
          </button>
          <button
            type="button"
            className={`auth-tab ${viewMode === 'plain-qr' ? 'active' : ''}`}
            onClick={() => setViewMode('plain-qr')}
          >
            Solo Código QR Limpio
          </button>
        </div>

        {/* Printable Preview Area */}
        <div
          className="print-qr-zone"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 18,
            borderRadius: 18,
            background: 'rgba(0, 44, 35, 0.58)',
            border: '1px solid rgba(245, 225, 164, 0.34)',
            minHeight: 320,
          }}
        >
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, color: '#ffe082' }}>
              <Loader2 size={28} />
              <span style={{ fontSize: '0.88rem' }}>Dibujando tu tarjeta navideña con brillitos...</span>
            </div>
          ) : (
            <img
              src={activeImage}
              alt="Código QR para el sobre de Navidad"
              style={{
                maxWidth: '100%',
                maxHeight: 410,
                borderRadius: 14,
                boxShadow: '0 18px 46px rgba(0, 0, 0, 0.55), 0 0 28px rgba(255, 218, 114, 0.25)',
              }}
            />
          )}
        </div>

        {/* Action Buttons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 10,
            marginTop: 16,
          }}
        >
          <button
            type="button"
            className="btn-gold"
            disabled={!activeImage}
            onClick={() =>
              handleDownload(
                activeImage,
                viewMode === 'envelope-card'
                  ? 'tarjeta-sobre-navidad-qr.png'
                  : 'carta-papa-noel-qr.png'
              )
            }
          >
            <Download size={16} />
            <span>{viewMode === 'envelope-card' ? 'Descargar Tarjeta PNG' : 'Descargar QR PNG'}</span>
          </button>

          <button
            type="button"
            className="btn-ruby"
            disabled={!activeImage}
            onClick={() => window.print()}
          >
            <Printer size={16} />
            <span>Imprimir para Sobre</span>
          </button>

          <button type="button" className="btn-emerald" onClick={handleWhatsAppShare}>
            <Share2 size={16} />
            <span>Enviar por WhatsApp</span>
          </button>
        </div>

        {/* Shareable Link Box */}
        <div
          style={{
            marginTop: 16,
            padding: 13,
            borderRadius: 14,
            background: 'rgba(0, 44, 35, 0.62)',
            border: '1px solid rgba(245, 225, 164, 0.3)',
          }}
        >
          <div className="festive-label" style={{ marginBottom: 6 }}>
            Enlace mágico de tu carta (el mismo al que dirige el QR)
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="festive-input"
              style={{ flex: '1 1 240px', fontSize: '0.82rem', padding: '9px 12px' }}
              onFocus={(e) => e.currentTarget.select()}
            />
            <button type="button" className="btn-ghost" onClick={handleCopy}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Copiado' : 'Copiar link'}</span>
            </button>
            <button type="button" className="btn-ghost" onClick={onOpenPublic}>
              <ExternalLink size={15} />
              <span>Abrir Sobre</span>
            </button>
          </div>
        </div>

        <div
          style={{
            marginTop: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: '0.78rem',
            color: '#e3cc9f',
          }}
        >
          <Sparkles size={14} style={{ color: '#ffe082', flexShrink: 0 }} />
          <span>
            Al escanear este QR con la cámara del celular, se abrirá un sobre navideño sellado con tu
            carta y los regalos listos para tocar la foto.
          </span>
        </div>
        </div>
      </div>
    </div>
  );
}
