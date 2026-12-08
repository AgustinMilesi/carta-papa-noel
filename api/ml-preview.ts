import type { IncomingMessage, ServerResponse } from 'node:http';

const GENERIC_IMAGE_RE =
  /logo_homecom|logo__small|logo__large|ui-navigation|homes-palpatine|digicert\.com|account-verification|favicon/i;

function isValidHttpUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function extractMeta(html: string) {
  let imageUrl = '';
  let title = '';
  let priceHint = '';

  // 1. JSON-LD Product schema (title, image, price)
  const ldMatches = html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        if (item['@type'] === 'Product' || (Array.isArray(item['@type']) && item['@type'].includes('Product'))) {
          if (!title && typeof item.name === 'string') title = item.name.trim();
          const img = Array.isArray(item.image) ? item.image[0] : item.image;
          if (!imageUrl && typeof img === 'string' && !GENERIC_IMAGE_RE.test(img)) {
            imageUrl = img;
          }
          const offers = Array.isArray(item.offers) ? item.offers[0] : item.offers;
          if (!priceHint && offers && offers.price) {
            const n = Number(offers.price);
            if (!Number.isNaN(n) && n > 0) {
              priceHint = `$ ${Math.round(n).toLocaleString('es-AR')}`;
            }
          }
        }
      }
    } catch {
      // ignore malformed JSON-LD
    }
  }

  // 2. OpenGraph & Twitter Card tags (exactly what WhatsApp reads!)
  if (!imageUrl) {
    const ogImg =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    if (ogImg && ogImg[1] && !GENERIC_IMAGE_RE.test(ogImg[1])) {
      imageUrl = decodeHtml(ogImg[1]);
    }
  }

  if (!imageUrl) {
    const mlPhoto = html.match(/https:\/\/http2\.mlstatic\.com\/D_[A-Za-z0-9_-]+\.(?:webp|jpg|jpeg|png)/i);
    if (mlPhoto && !GENERIC_IMAGE_RE.test(mlPhoto[0])) {
      imageUrl = mlPhoto[0];
    }
  }

  if (!title) {
    const ogTitle =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i) ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (ogTitle && ogTitle[1]) {
      const cleaned = decodeHtml(ogTitle[1]).replace(/\s*[\|-]\s*Mercado\s*Libre.*$/i, '').trim();
      if (cleaned && !/^mercado\s*libre$/i.test(cleaned)) {
        title = cleaned;
      }
    }
  }

  if (!priceHint) {
    const metaPrice =
      html.match(/<meta[^>]+property=["']product:price:amount["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/"price"\s*:\s*([0-9]+(?:\.[0-9]+)?)/i);
    if (metaPrice && metaPrice[1]) {
      const n = Number(metaPrice[1]);
      if (!Number.isNaN(n) && n >= 100) {
        priceHint = `$ ${Math.round(n).toLocaleString('es-AR')}`;
      }
    }
  }

  return { title, imageUrl, priceHint };
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const reqUrl = new URL(req.url || '/', 'https://localhost');
  const target = (reqUrl.searchParams.get('url') || '').trim();

  if (!target || !isValidHttpUrl(target)) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: 'URL inválida' }));
    return;
  }

  // Try WhatsApp & Meta OpenGraph preview User-Agents directly (just like WhatsApp does!)
  const userAgents = [
    'WhatsApp/2.24.6.77 A',
    'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  ];

  let best = { title: '', imageUrl: '', priceHint: '', finalUrl: target };

  for (const ua of userAgents) {
    try {
      const upstream = await fetch(target, {
        redirect: 'follow',
        headers: {
          'User-Agent': ua,
          Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
          'Accept-Language': 'es-AR,es;q=0.9',
        },
      });
      const html = await upstream.text();
      const meta = extractMeta(html);
      best.finalUrl = upstream.url || target;
      if (meta.title && !best.title) best.title = meta.title;
      if (meta.imageUrl && !best.imageUrl) best.imageUrl = meta.imageUrl;
      if (meta.priceHint && !best.priceHint) best.priceHint = meta.priceHint;
      if (best.imageUrl && best.title) break;
    } catch {
      // try next UA
    }
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=600');
  res.end(JSON.stringify({ ok: true, ...best }));
}
