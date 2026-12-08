import QRCode from 'qrcode';

export async function generatePlainQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 680,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#6D1612',
      light: '#FFF9EC',
    },
  });
}

function drawEightRayStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  mainColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Diagonal cream/gold rays
  const d = r * 0.62;
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(-d, -d);
  ctx.lineTo(0, -r * 0.14);
  ctx.lineTo(d, -d);
  ctx.lineTo(r * 0.14, 0);
  ctx.lineTo(d, d);
  ctx.lineTo(0, r * 0.14);
  ctx.lineTo(-d, d);
  ctx.lineTo(-r * 0.14, 0);
  ctx.closePath();
  ctx.fill();

  // Cardinal white rays
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.11, -r * 0.11);
  ctx.lineTo(r, 0);
  ctx.lineTo(r * 0.11, r * 0.11);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.11, r * 0.11);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * 0.11, -r * 0.11);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDiamondSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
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

/** Draw a row of vibrant Navidad Esperanza geometric tiles on Canvas */
function drawMosaicRow(ctx: CanvasRenderingContext2D, x: number, y: number, totalW: number, tileH: number) {
  const count = 10;
  const tw = totalW / count;
  for (let i = 0; i < count; i++) {
    const tx = x + i * tw;
    ctx.save();
    ctx.beginPath();
    ctx.rect(tx, y, tw, tileH);
    ctx.clip();

    const kind = i % 5;
    if (kind === 0) {
      // Mint tile with emerald polka dots
      ctx.fillStyle = '#48A888';
      ctx.fillRect(tx, y, tw, tileH);
      ctx.fillStyle = '#006853';
      for (const ox of [0.28, 0.72]) {
        for (const oy of [0.3, 0.7]) {
          ctx.beginPath();
          ctx.arc(tx + tw * ox, y + tileH * oy, tw * 0.09, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (kind === 1) {
      // Gold & Scarlet triangles with white sparkle
      ctx.fillStyle = '#E1251B';
      ctx.fillRect(tx, y, tw, tileH);
      ctx.fillStyle = '#C9A452';
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx + tw, y);
      ctx.lineTo(tx + tw / 2, y + tileH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tx, y + tileH);
      ctx.lineTo(tx + tw, y + tileH);
      ctx.lineTo(tx + tw / 2, y + tileH / 2);
      ctx.closePath();
      ctx.fill();
      drawDiamondSparkle(ctx, tx + tw / 2, y + tileH / 2, tw * 0.18, '#FFFFFF');
    } else if (kind === 2) {
      // Emerald tile with cream & red zigzag
      ctx.fillStyle = '#006853';
      ctx.fillRect(tx, y, tw, tileH);
      const drawZig = (offsetY: number, color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx, y + offsetY);
        ctx.lineTo(tx + tw * 0.25, y + offsetY - 9);
        ctx.lineTo(tx + tw * 0.5, y + offsetY);
        ctx.lineTo(tx + tw * 0.75, y + offsetY - 9);
        ctx.lineTo(tx + tw, y + offsetY);
        ctx.stroke();
      };
      drawZig(tileH * 0.34, '#F5E1A4');
      drawZig(tileH * 0.62, '#E1251B');
      drawZig(tileH * 0.88, '#48A888');
    } else if (kind === 3) {
      // Cream harlequin gold diamonds
      ctx.fillStyle = '#FFF9EC';
      ctx.fillRect(tx, y, tw, tileH);
      ctx.fillStyle = '#C9A452';
      ctx.beginPath();
      ctx.moveTo(tx + tw * 0.5, y);
      ctx.lineTo(tx + tw * 0.86, y + tileH * 0.5);
      ctx.lineTo(tx + tw * 0.5, y + tileH);
      ctx.lineTo(tx + tw * 0.14, y + tileH * 0.5);
      ctx.closePath();
      ctx.fill();
    } else {
      // Scarlet starburst tile
      ctx.fillStyle = '#E1251B';
      ctx.fillRect(tx, y, tw, tileH);
      drawDiamondSparkle(ctx, tx + tw / 2, y + tileH / 2, tw * 0.42, '#FFFFFF');
      drawDiamondSparkle(ctx, tx + tw / 2, y + tileH / 2, tw * 0.18, '#F5E1A4');
    }
    ctx.restore();
  }
}

export async function generateEnvelopeQrCardDataUrl(
  shareUrl: string,
  senderName: string
): Promise<string> {
  const width = 900;
  const height = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');

  // Warm cream cut margin
  ctx.fillStyle = '#FFF9EC';
  ctx.fillRect(0, 0, width, height);

  // Subtle dashed cut line for the Christmas envelope
  ctx.save();
  ctx.strokeStyle = 'rgba(155, 35, 30, 0.36)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(18, 18, width - 36, height - 36);
  ctx.restore();

  // Pantone 7627 C Deep Holiday Red main card
  const pad = 40;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  const bgGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  bgGrad.addColorStop(0, '#A82620');
  bgGrad.addColorStop(0.5, '#9B231E');
  bgGrad.addColorStop(1, '#7D1915');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(pad, pad, cardW, cardH);

  // Vibrant top & bottom Navidad Esperanza geometric mosaic borders!
  const mosaicH = 68;
  drawMosaicRow(ctx, pad, pad, cardW, mosaicH);
  drawMosaicRow(ctx, pad, height - pad - mosaicH, cardW, mosaicH);

  // Metallic gold divider lines framing the mosaics
  ctx.fillStyle = '#F5E1A4';
  ctx.fillRect(pad, pad + mosaicH, cardW, 5);
  ctx.fillRect(pad, height - pad - mosaicH - 5, cardW, 5);

  // Soft warm spotlight behind QR
  const glow = ctx.createRadialGradient(width / 2, height / 2 + 30, 60, width / 2, height / 2 + 30, 400);
  glow.addColorStop(0, 'rgba(245, 225, 164, 0.3)');
  glow.addColorStop(1, 'rgba(245, 225, 164, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(pad, pad + mosaicH + 5, cardW, cardH - mosaicH * 2 - 10);

  // Scattered brilliant white & gold sparkles
  const sparkles: [number, number, number, string][] = [
    [120, 200, 18, '#FFFFFF'],
    [780, 200, 18, '#FFFFFF'],
    [168, 305, 11, '#F5E1A4'],
    [732, 305, 11, '#F5E1A4'],
    [116, 650, 16, '#F5E1A4'],
    [784, 650, 16, '#F5E1A4'],
    [140, 995, 18, '#FFFFFF'],
    [760, 995, 18, '#FFFFFF'],
  ];
  for (const [sx, sy, sz, col] of sparkles) {
    drawDiamondSparkle(ctx, sx, sy, sz, col);
  }

  // Iconic 8-ray sparkling star crest (Slide 1!)
  drawEightRayStar(ctx, width / 2, 182, 40, '#FFFFFF', '#F5E1A4');

  // Editorial Navidad Esperanza Typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5E1A4';
  ctx.font = '700 21px "Montserrat", Arial, sans-serif';
  ctx.fillText('C O R R E O   D E L   P O L O   N O R T E', width / 2, 256);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('Carta a Papá Noel', width / 2, 324);

  ctx.fillStyle = '#F5E1A4';
  ctx.font = 'italic 31px Georgia, serif';
  const displaySender = (senderName || 'Con mucha ilusión').slice(0, 34);
  ctx.fillText(`De: ${displaySender}`, width / 2, 376);

  // Pine Emerald + Gold outer badge around QR frame
  const qrBoxSize = 486;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = 416;

  ctx.save();
  ctx.shadowColor = 'rgba(64, 8, 6, 0.45)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#006853';
  ctx.beginPath();
  ctx.roundRect(qrBoxX - 16, qrBoxY - 16, qrBoxSize + 32, qrBoxSize + 32, 34);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#F5E1A4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(qrBoxX - 16, qrBoxY - 16, qrBoxSize + 32, qrBoxSize + 32, 34);
  ctx.stroke();

  // Warm cream inner QR box
  ctx.fillStyle = '#FFF9EC';
  ctx.beginPath();
  ctx.roundRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 24);
  ctx.fill();

  const qrDataUrl = await generatePlainQrDataUrl(shareUrl);
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = qrDataUrl;
  });

  const qrInset = 24;
  ctx.drawImage(
    qrImg,
    qrBoxX + qrInset,
    qrBoxY + qrInset,
    qrBoxSize - qrInset * 2,
    qrBoxSize - qrInset * 2
  );

  // Footer copy
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Escaneá este QR con tu celular', width / 2, 976);

  ctx.fillStyle = '#F5E1A4';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('para abrir mi carta formal y ver mis deseos de Navidad', width / 2, 1018);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "Montserrat", Arial, sans-serif';
  ctx.fillText('★   PARA PEGAR EN EL SOBRE DE NAVIDAD   ★', width / 2, 1066);

  return canvas.toDataURL('image/png');
}
