export interface ExtractedProduct {
  title: string;
  imageUrl: string;
  candidateImages: string[];
  priceHint: string;
  isMercadoLibre: boolean;
  itemId: string | null;
  autoImageFound: boolean;
  statusMessage: string;
}

const ML_HOST_REGEX = /(^|\.)(mercadolibre|mercadolivre|meli)\./i;

const GENERIC_ML_IMAGE_PATTERNS = [
  /logo_homecom/i,
  /logo__small/i,
  /logo__large/i,
  /ui-navigation/i,
  /homes-palpatine/i,
  /digicert\.com/i,
  /account-verification/i,
  /favicon/i,
  /mercadolibre-logo/i,
];

export function extractUrlFromSharedText(raw: string): { url: string; sharedTitle: string } {
  const trimmed = raw.trim();
  const match = trimmed.match(/https?:\/\/[^\s]+/i);
  if (!match) {
    return { url: trimmed, sharedTitle: '' };
  }
  const url = match[0].replace(/[.,;!?)]+$/, '');
  const before = trimmed
    .slice(0, match.index || 0)
    .replace(/^(mir[aá]\s+lo\s+que\s+encontr[eé][!¡:\s-]*)/i, '')
    .replace(/[-–—:\s]+$/, '')
    .trim();
  return { url, sharedTitle: before };
}

export function isValidHttpUrl(raw: string): boolean {
  try {
    const { url } = extractUrlFromSharedText(raw);
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isMercadoLibreUrl(raw: string): boolean {
  try {
    const { url } = extractUrlFromSharedText(raw);
    const u = new URL(url);
    return ML_HOST_REGEX.test(u.hostname);
  } catch {
    return false;
  }
}

export function isUsableProductImage(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  if (!/^https?:\/\//i.test(trimmed)) return false;
  if (/\.svg(\?|$)/i.test(trimmed)) return false;
  return !GENERIC_ML_IMAGE_PATTERNS.some((re) => re.test(trimmed));
}

function detectCountryKeyword(url: string): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith('.com.ar')) return 'argentina';
    if (host.endsWith('.com.mx')) return 'mexico';
    if (host.endsWith('.cl')) return 'chile';
    if (host.endsWith('.com.uy')) return 'uruguay';
    if (host.endsWith('.com.co')) return 'colombia';
    if (host.endsWith('.com.pe')) return 'peru';
    if (host.endsWith('.com.br')) return 'brasil';
  } catch {
    // ignore
  }
  return 'argentina';
}

function titleCaseSpanish(input: string): string {
  const minor = new Set([
    'de',
    'del',
    'la',
    'las',
    'el',
    'los',
    'en',
    'con',
    'para',
    'por',
    'y',
    'o',
    'a',
    'al',
  ]);
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((word, idx) => {
      const clean = word.trim();
      if (/^[A-Z0-9]{2,6}$/.test(clean)) return clean;
      if (
        /^(ps5|ps4|xbox|usb|led|rgb|hd|uhd|4k|5g|wifi|tv|pc|ssd|ram|gb|tb|ml|cm|mm|kg|lego|nerf)$/i.test(
          clean
        )
      ) {
        return clean.toUpperCase();
      }
      const lower = clean.toLowerCase();
      if (idx > 0 && minor.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

export function parseMercadoLibreUrl(rawUrl: string): {
  titleGuess: string;
  itemId: string | null;
  isMercadoLibre: boolean;
} {
  const { url: trimmed, sharedTitle } = extractUrlFromSharedText(rawUrl);
  const isML = isMercadoLibreUrl(trimmed);
  let itemId: string | null = null;
  let titleGuess = sharedTitle;

  try {
    const u = new URL(trimmed);
    const goParam = u.searchParams.get('go');
    const effectiveUrl = goParam && isValidHttpUrl(goParam) ? new URL(goParam) : u;
    const fullPath = decodeURIComponent(effectiveUrl.pathname);

    const idMatch = fullPath.match(/\b(ML[A-Z]-?\d{6,14})\b/i);
    if (idMatch) {
      itemId = idMatch[1].replace('-', '').toUpperCase();
    }

    if (!titleGuess) {
      const pMatch = fullPath.match(/^\/([^/]+)\/p\/ML[A-Z]\d+/i);
      if (pMatch && pMatch[1]) {
        titleGuess = pMatch[1].replace(/-/g, ' ');
      }
    }

    if (!titleGuess) {
      const jmMatch = fullPath.match(/\/ML[A-Z]-?\d+-(.+?)(?:-(?:_JM|JM))?$/i);
      if (jmMatch && jmMatch[1]) {
        titleGuess = jmMatch[1].replace(/-/g, ' ');
      }
    }

    if (!titleGuess) {
      const segments = fullPath
        .split('/')
        .filter((s) => s && !/^p$|^up$|^sec$|^ML[A-Z]-?\d+$/i.test(s) && s.length > 4);
      if (segments.length > 0) {
        const best = segments.sort((a, b) => b.length - a.length)[0];
        if (best.includes('-')) {
          titleGuess = best.replace(/_JM$/i, '').replace(/-/g, ' ');
        }
      }
    }
  } catch {
    // ignore malformed URL
  }

  return {
    titleGuess: titleGuess ? titleCaseSpanish(titleGuess.replace(/\s+/g, ' ').trim()) : '',
    itemId,
    isMercadoLibre: isML,
  };
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 11000): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

interface JinaResponse {
  data?: {
    title?: string;
    url?: string;
    finalUrl?: string;
    content?: string;
    images?: Record<string, string>;
  };
}

async function fetchJinaJson(targetUrl: string, withImages = false): Promise<JinaResponse | null> {
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (withImages) headers['X-With-Images-Summary'] = 'true';
    const res = await fetchWithTimeout(`https://r.jina.ai/${targetUrl}`, { headers }, 11000);
    if (!res.ok) return null;
    return (await res.json()) as JinaResponse;
  } catch {
    return null;
  }
}

function extractPricesFromText(text: string): string {
  const matches = text.match(/(?:ARS|AR\$|\$)\s?[0-9]{1,3}(?:\.[0-9]{3})+(?:,[0-9]{2})?/g);
  if (!matches || matches.length === 0) return '';
  const cleaned = matches
    .map((m) =>
      m
        .replace(/^(?:ARS|AR\$)/i, '$')
        .replace(/\$\s*/, '$ ')
        .replace(/,00$/, '')
        .trim()
    )
    .filter((p) => {
      const digits = Number(p.replace(/[^0-9]/g, ''));
      return digits >= 1000 && digits <= 50_000_000;
    });
  return cleaned[0] || '';
}

async function fetchPriceFromSearch(productQuery: string, country: string): Promise<string> {
  const shortQuery = productQuery.split(/\s+/).filter(Boolean).slice(0, 6).join(' ');
  if (!shortQuery) return '';
  const ddgUrl = `https://duckduckgo.com/?q=${encodeURIComponent(`${shortQuery} mercadolibre ${country}`)}`;
  const json = await fetchJinaJson(ddgUrl, false);
  return extractPricesFromText(json?.data?.content || '');
}

/**
 * Calls our WhatsApp-compatible /api/ml-preview serverless endpoint (when hosted on Vercel or configured via env).
 */
async function fetchFromServerlessPreview(targetUrl: string): Promise<{
  title: string;
  imageUrl: string;
  priceHint: string;
  finalUrl: string;
} | null> {
  const customBase = (import.meta.env.VITE_ML_PREVIEW_API as string | undefined)?.trim();
  const isGithubPages = window.location.hostname.endsWith('github.io');
  const endpoint = customBase
    ? `${customBase.replace(/\/$/, '')}?url=${encodeURIComponent(targetUrl)}`
    : !isGithubPages
      ? `/api/ml-preview?url=${encodeURIComponent(targetUrl)}`
      : null;

  if (!endpoint) return null;

  try {
    const res = await fetchWithTimeout(endpoint, { headers: { Accept: 'application/json' } }, 10000);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      title?: string;
      imageUrl?: string;
      priceHint?: string;
      finalUrl?: string;
    };
    if (!data.ok) return null;
    return {
      title: data.title || '',
      imageUrl: isUsableProductImage(data.imageUrl) ? data.imageUrl! : '',
      priceHint: data.priceHint || '',
      finalUrl: data.finalUrl || targetUrl,
    };
  } catch {
    return null;
  }
}

export async function resolveProductFromUrl(rawInput: string): Promise<ExtractedProduct> {
  const { url: cleanUrl, sharedTitle } = extractUrlFromSharedText(rawInput);
  let parsed = parseMercadoLibreUrl(rawInput);
  let title = sharedTitle || parsed.titleGuess;
  let imageUrl = '';
  let priceHint = '';

  // Strategy 1: Native WhatsApp-UA Serverless Endpoint (/api/ml-preview on Vercel / configured Worker)
  const serverMeta = await fetchFromServerlessPreview(cleanUrl);
  if (serverMeta) {
    if (serverMeta.finalUrl) {
      const reparsed = parseMercadoLibreUrl(serverMeta.finalUrl);
      if (!title && reparsed.titleGuess) title = reparsed.titleGuess;
      if (!parsed.itemId && reparsed.itemId) parsed = reparsed;
    }
    if (serverMeta.title) title = serverMeta.title;
    if (serverMeta.imageUrl) imageUrl = serverMeta.imageUrl;
    if (serverMeta.priceHint) priceHint = serverMeta.priceHint;
  }

  // Strategy 2: Expand short ML links (/sec/..., /up/...) or read non-ML pages directly via r.jina.ai
  const needsExpand =
    !title ||
    /\/(sec|up)\//i.test(cleanUrl) ||
    /meli\.la/i.test(cleanUrl) ||
    (!parsed.isMercadoLibre && !imageUrl);

  if (needsExpand) {
    const direct = await fetchJinaJson(cleanUrl, !parsed.isMercadoLibre);
    if (direct?.data) {
      const finalUrl = direct.data.finalUrl || direct.data.url || '';
      if (finalUrl) {
        const reparsed = parseMercadoLibreUrl(finalUrl);
        if (!title && reparsed.titleGuess) title = reparsed.titleGuess;
        if (!parsed.itemId && reparsed.itemId) parsed = reparsed;
      }
      const pageTitle = (direct.data.title || '')
        .replace(/\s*[\|-]\s*Mercado\s*Libre.*$/i, '')
        .trim();
      if (pageTitle && !/^mercado\s*libre$/i.test(pageTitle) && !title) {
        title = pageTitle;
      }
      if (!imageUrl && direct.data.images) {
        for (const img of Object.values(direct.data.images)) {
          if (isUsableProductImage(img)) {
            imageUrl = img;
            break;
          }
        }
      }
      if (!priceHint && direct.data.content) {
        priceHint = extractPricesFromText(direct.data.content);
      }
    }
  }

  // Strategy 3: Real Argentine price enrichment if not yet found
  if (!priceHint && title) {
    priceHint = await fetchPriceFromSearch(title, detectCountryKeyword(cleanUrl));
  }

  const finalTitle =
    title || (parsed.isMercadoLibre ? 'Regalo de Mercado Libre' : 'Mi Regalo Navideño');

  if (imageUrl) {
    return {
      title: finalTitle,
      imageUrl,
      candidateImages: [imageUrl],
      priceHint,
      isMercadoLibre: parsed.isMercadoLibre,
      itemId: parsed.itemId,
      autoImageFound: true,
      statusMessage: priceHint
        ? `¡Listo! Detectamos la foto, el nombre y el precio (${priceHint}) automáticamente.`
        : '¡Listo! Detectamos la foto y el nombre del producto automáticamente.',
    };
  }

  return {
    title: finalTitle,
    imageUrl: '',
    candidateImages: [],
    priceHint,
    isMercadoLibre: parsed.isMercadoLibre,
    itemId: parsed.itemId,
    autoImageFound: false,
    statusMessage: priceHint
      ? `Detectamos el nombre y el precio (${priceHint}). Para la foto exacta de Mercado Libre, subila o pegala con Ctrl+V (GitHub Pages es estático y no puede enviar el User-Agent de WhatsApp sin un servidor como Vercel/Cloudflare).`
      : 'Detectamos el nombre del producto. Para la foto exacta de Mercado Libre, subila o pegala con Ctrl+V (GitHub Pages es estático y Mercado Libre exige un servidor con User-Agent tipo WhatsApp).',
  };
}

export async function compressImageToDataUrl(
  file: Blob,
  maxDimension = 760,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let out = canvas.toDataURL('image/webp', quality);
        if (!out.startsWith('data:image/webp') || out.length > 520_000) {
          out = canvas.toDataURL('image/jpeg', 0.78);
        }
        resolve(out);
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No pudimos leer esa imagen. Probá con otro archivo.'));
    };

    img.src = objectUrl;
  });
}
