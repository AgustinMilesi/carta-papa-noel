import QRCode from 'qrcode';

export async function generatePlainQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 680,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#3c0b14',
      light: '#fffaf0',
    },
  });
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  color: string
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx + size * 0.14, cy - size * 0.14, cx + size, cy);
  ctx.quadraticCurveTo(cx + size * 0.14, cy + size * 0.14, cx, cy + size);
  ctx.quadraticCurveTo(cx - size * 0.14, cy + size * 0.14, cx - size, cy);
  ctx.quadraticCurveTo(cx - size * 0.14, cy - size * 0.14, cx, cy - size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export async function generateEnvelopeQrCardDataUrl(
  shareUrl: string,
  senderName: string
): Promise<string> {
  const width = 900;
  const height = 1180;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');

  // Outer cut-guide background
  ctx.fillStyle = '#fff9ee';
  ctx.fillRect(0, 0, width, height);

  // Subtle dashed cut line
  ctx.save();
  ctx.strokeStyle = 'rgba(130, 82, 40, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(18, 18, width - 36, height - 36);
  ctx.restore();

  // Rich crimson velvet inner card
  const pad = 42;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  const bgGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  bgGrad.addColorStop(0, '#4f0816');
  bgGrad.addColorStop(0.45, '#7e0f23');
  bgGrad.addColorStop(1, '#31050f');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(pad, pad, cardW, cardH);

  // Warm golden radial glow behind QR
  const glow = ctx.createRadialGradient(width / 2, height / 2 + 40, 60, width / 2, height / 2 + 40, 440);
  glow.addColorStop(0, 'rgba(255, 224, 130, 0.28)');
  glow.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(pad, pad, cardW, cardH);

  // Double gold filigree border
  const goldGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  goldGrad.addColorStop(0, '#f7d674');
  goldGrad.addColorStop(0.5, '#fff0b8');
  goldGrad.addColorStop(1, '#d39b2e');

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 6;
  ctx.strokeRect(pad + 18, pad + 18, cardW - 36, cardH - 36);

  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 232, 163, 0.72)';
  ctx.strokeRect(pad + 32, pad + 32, cardW - 64, cardH - 64);

  // Scattered sparkles & stars
  const sparkleCoords: [number, number, number][] = [
    [130, 140, 18],
    [770, 140, 18],
    [165, 250, 10],
    [735, 250, 10],
    [125, 620, 14],
    [775, 620, 14],
    [145, 960, 16],
    [755, 960, 16],
    [220, 1045, 9],
    [680, 1045, 9],
  ];
  for (const [sx, sy, sz] of sparkleCoords) {
    drawSparkle(ctx, sx, sy, sz, 'rgba(255, 235, 168, 0.85)');
  }

  // Top North Pole star crest
  drawStar(ctx, width / 2, 138, 8, 34, 14, '#ffe082');
  drawStar(ctx, width / 2, 138, 8, 16, 7, '#fff9e6');

  // Header typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe59c';
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('✦  CORREO MÁGICO DEL POLO NORTE  ✦', width / 2, 212);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Carta a Papá Noel', width / 2, 282);

  ctx.fillStyle = '#f8d98b';
  ctx.font = 'italic 30px Georgia, serif';
  const displaySender = (senderName || 'Con mucha ilusión').slice(0, 34);
  ctx.fillText(`De: ${displaySender}`, width / 2, 338);

  // Cream parchment frame for the QR code
  const qrBoxSize = 510;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = 385;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 28);
  ctx.stroke();

  // Render crisp QR code inside
  const qrDataUrl = await generatePlainQrDataUrl(shareUrl);
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = qrDataUrl;
  });

  const qrInset = 28;
  ctx.drawImage(
    qrImg,
    qrBoxX + qrInset,
    qrBoxY + qrInset,
    qrBoxSize - qrInset * 2,
    qrBoxSize - qrInset * 2
  );

  // Footer instructions for the Christmas envelope
  ctx.fillStyle = '#fff5d6';
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText('Escaneá este código con tu celular', width / 2, 962);

  ctx.fillStyle = '#f5d484';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('para abrir mi carta formal y ver mis deseos de Navidad', width / 2, 1005);

  // Small festive divider
  ctx.strokeStyle = 'rgba(255, 224, 130, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(260, 1044);
  ctx.lineTo(width - 260, 1044);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 232, 175, 0.85)';
  ctx.font = '600 19px Georgia, serif';
  ctx.fillText('★  PARA PEGAR EN EL SOBRE DE NAVIDAD  ★', width / 2, 1084);

  return canvas.toDataURL('image/png');
}
