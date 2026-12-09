import QRCode from 'qrcode';

export async function GET(request: Request) {
  const reqUrl = new URL(request.url);
  const slug = (reqUrl.searchParams.get('slug') || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');

  const origin = reqUrl.origin;
  const targetUrl = slug
    ? `${origin}/c/${encodeURIComponent(slug)}`
    : `${origin}/`;

  const pngBuffer = await QRCode.toBuffer(targetUrl, {
    type: 'png',
    width: 600,
    margin: 4,
    errorCorrectionLevel: 'H',
    color: {
      dark: '#7A1814',
      light: '#FFF9EC',
    },
  });

  return new Response(new Uint8Array(pngBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  });
}
