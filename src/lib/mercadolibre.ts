export interface ExtractedProduct {
  title: string;
  imageUrl: string;
  priceHint: string;
  isMercadoLibre: boolean;
  itemId: string | null;
  autoImageFound: boolean;
  source: 'og' | 'proxy' | 'slug-only';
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
    const u = new URL(raw.trim());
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
  return !GENERIC_ML_IMAGE_PATTERNS.some((re) => re.test(trimmed));
}

function titleCaseSpanish(input: string): string {
  const minor = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'en', 'con', 'para', 'por', 'y', 'o', 'a', 'al']);
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((word, idx) => {
      const clean = word.trim();
      if (/^[A-Z0-9]{2,6}$/.test(clean)) return clean;
      if (/^(ps5|ps4|xbox|usb|led|rgb|hd|uhd|4k|5g|wifi|tv|pc|ssd|ram|gb|tb|ml|cm|mm|kg)$/i.test(clean)) {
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
  const trimmed = rawUrl.trim();
  const isML = isMercadoLibreUrl(trimmed);
  let itemId: string | null = null;
  let titleGuess = '';

  try {
    const u = new URL(trimmed);
    const fullPath = decodeURIComponent(u.pathname);

    // Match MLA12345678 / MLA-12345678 / MLM... / MLB... / MLC... / MCO... / MLU...
    const idMatch = fullPath.match(/\b(ML[A-Z]-?\d{6,14})\b/i);
    if (idMatch) {
      itemId = idMatch[1].replace('-', '').toUpperCase();
    }

    // Format 1: /auriculares-inalambricos-sony-wh-ch520/p/MLA22592836
    const pMatch = fullPath.match(/^\/([^/]+)\/p\/ML[A-Z]\d+/i);
    if (pMatch && pMatch[1]) {
      titleGuess = pMatch[1].replace(/-/g, ' ');
    }

    // Format 2: /MLA-1402138818-auriculares-bluetooth-sony-_JM
    if (!titleGuess) {
      const jmMatch = fullPath.match(/\/ML[A-Z]-?\d+-(.+?)(?:-(?:_JM|JM))?$/i);
      if (jmMatch && jmMatch[1]) {
        titleGuess = jmMatch[1].replace(/-/g, ' ');
      }
    }

    // Format 3: /up/MLAU... or /sec/... or generic slug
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
    // invalid URL handled elsewhere
  }

  return {
    titleGuess: titleGuess ? titleCaseSpanish(titleGuess.replace(/\s+/g, ' ').trim()) : '',
    itemId,
    isMercadoLibre: isML,
  };
}

function extractImageFromHtml(html: string): { imageUrl: string; title: string; priceHint: string } {
  let imageUrl = '';
  let title = '';
  let priceHint = '';

  const ogImg =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
    html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
  if (ogImg && isUsableProductImage(ogImg[1])) {
    imageUrl = ogImg[1];
  }

  if (!imageUrl) {
    // High-res Mercado Libre CDN product photo pattern (D_NQ_NP_...)
    const mlPhoto = html.match(/https:\/\/http2\.mlstatic\.com\/D_NQ_NP_[A-Za-z0-9_-]+\.(?:webp|jpg|jpeg|png)/i);
    if (mlPhoto && isUsableProductImage(mlPhoto[0])) {
      imageUrl = mlPhoto[0];
    }
  }

  const ogTitle =
    html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (ogTitle && ogTitle[1]) {
    const cleaned = ogTitle[1]
      .replace(/\s*[\|-]\s*Mercado\s*Libre.*$/i, '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
    if (cleaned && !/^mercado\s*libre$/i.test(cleaned)) {
      title = cleaned;
    }
  }

  const priceMatch = html.match(/"price"\s*:\s*"?(\d+(?:\.\d+)?)"?/i);
  if (priceMatch && priceMatch[1]) {
    const num = Number(priceMatch[1]);
    if (!Number.isNaN(num) && num > 0) {
      priceHint = `$ ${Math.round(num).toLocaleString('es-AR')}`;
    }
  }

  return { imageUrl, title, priceHint };
}

async function fetchWithTimeout(url: string, ms = 8500): Promise<Response> {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(id);
  }
}

export async function resolveProductFromUrl(rawUrl: string): Promise<ExtractedProduct> {
  const url = rawUrl.trim();
  const parsed = parseMercadoLibreUrl(url);

  let title = parsed.titleGuess;
  let imageUrl = '';
  let priceHint = '';

  // Strategy 1: Microlink public OpenGraph extractor
  try {
    const mlRes = await fetchWithTimeout(
      `https://api.microlink.io/?url=${encodeURIComponent(url)}`,
      8500
    );
    if (mlRes.ok) {
      const json = (await mlRes.json()) as {
        status?: string;
        data?: {
          title?: string;
          url?: string;
          image?: { url?: string };
        };
      };
      const finalUrl = json.data?.url || '';
      const blockedByMlGate = /account-verification/i.test(finalUrl);
      if (!blockedByMlGate) {
        const candidateImg = json.data?.image?.url || '';
        if (isUsableProductImage(candidateImg)) {
          imageUrl = candidateImg;
        }
        const candidateTitle = (json.data?.title || '')
          .replace(/\s*[\|-]\s*Mercado\s*Libre.*$/i, '')
          .trim();
        if (candidateTitle && !/^mercado\s*libre$/i.test(candidateTitle)) {
          title = candidateTitle;
        }
      }
    }
  } catch {
    // continue to next strategy
  }

  // Strategy 2: AllOrigins JSON wrapper to parse og:image / D_NQ_NP_ photo
  if (!imageUrl) {
    try {
      const aoRes = await fetchWithTimeout(
        `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
        8500
      );
      if (aoRes.ok) {
        const payload = (await aoRes.json()) as { contents?: string };
        if (payload.contents && !/account-verification/i.test(payload.contents.slice(0, 2000))) {
          const parsedHtml = extractImageFromHtml(payload.contents);
          if (parsedHtml.imageUrl) imageUrl = parsedHtml.imageUrl;
          if (!title && parsedHtml.title) title = parsedHtml.title;
          if (!priceHint && parsedHtml.priceHint) priceHint = parsedHtml.priceHint;
        }
      }
    } catch {
      // continue to fallback
    }
  }

  // Strategy 3: Mercado Libre public API (in case accessible from client region/IP)
  if (!imageUrl && parsed.itemId) {
    try {
      const apiRes = await fetchWithTimeout(
        `https://api.mercadolibre.com/items/${encodeURIComponent(parsed.itemId)}`,
        6000
      );
      if (apiRes.ok) {
        const item = (await apiRes.json()) as {
          title?: string;
          price?: number;
          pictures?: { secure_url?: string; url?: string }[];
          thumbnail?: string;
        };
        const pic =
          item.pictures?.[0]?.secure_url ||
          item.pictures?.[0]?.url ||
          item.thumbnail?.replace('-I.', '-O.');
        if (isUsableProductImage(pic)) {
          imageUrl = pic!;
        }
        if (item.title) title = item.title;
        if (typeof item.price === 'number') {
          priceHint = `$ ${Math.round(item.price).toLocaleString('es-AR')}`;
        }
      }
    } catch {
      // ignore if ML requires auth
    }
  }

  if (imageUrl) {
    return {
      title: title || 'Regalo de Mercado Libre',
      imageUrl,
      priceHint,
      isMercadoLibre: parsed.isMercadoLibre,
      itemId: parsed.itemId,
      autoImageFound: true,
      source: 'og',
      statusMessage: '¡Foto y datos del producto detectados automáticamente!',
    };
  }

  return {
    title: title || (parsed.isMercadoLibre ? 'Regalo de Mercado Libre' : 'Mi Regalo Navideño'),
    imageUrl: '',
    priceHint,
    isMercadoLibre: parsed.isMercadoLibre,
    itemId: parsed.itemId,
    autoImageFound: false,
    source: 'slug-only',
    statusMessage: parsed.isMercadoLibre
      ? 'Detectamos el producto del link, pero Mercado Libre protegió la foto automática. Copiá la foto de la publicación (clic derecho → Copiar imagen) y pegala acá con Ctrl+V, o pegá su dirección de imagen.'
      : 'No pudimos obtener la foto automáticamente. Podés pegar la imagen con Ctrl+V, pegar el link de la foto o subirla desde tu dispositivo.',
  };
}

export async function compressImageToDataUrl(file: Blob, maxDimension = 760, quality = 0.82): Promise<string> {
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
