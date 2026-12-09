const GENERIC_IMAGE_RE =
  /logo_homecom|logo__small|logo__large|ui-navigation|homes-palpatine|digicert\.com|account-verification|favicon|mercadolibre-logo/i;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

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

function normalizeWords(str: string): string[] {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(
      (w) =>
        w.length >= 2 &&
        !['de', 'la', 'el', 'en', 'con', 'para', 'por', 'los', 'las', 'del', 'un', 'una'].includes(w)
    );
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
        /^(ps5|ps4|xbox|usb|led|rgb|hd|uhd|4k|5g|wifi|tv|pc|ssd|ram|gb|tb|nvme|m2|ml|cm|mm|kg|lego|nerf)$/i.test(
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

function detectCountry(url: string): { name: string; mkt: string; domain: string } {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith('.com.mx')) return { name: 'mexico', mkt: 'es-MX', domain: 'mercadolibre.com.mx' };
    if (host.endsWith('.cl')) return { name: 'chile', mkt: 'es-CL', domain: 'mercadolibre.cl' };
    if (host.endsWith('.com.uy')) return { name: 'uruguay', mkt: 'es-UY', domain: 'mercadolibre.com.uy' };
    if (host.endsWith('.com.co')) return { name: 'colombia', mkt: 'es-CO', domain: 'mercadolibre.com.co' };
    if (host.endsWith('.com.pe')) return { name: 'peru', mkt: 'es-PE', domain: 'mercadolibre.com.pe' };
    if (host.endsWith('.com.br')) return { name: 'brasil', mkt: 'pt-BR', domain: 'mercadolivre.com.br' };
  } catch {
    // ignore
  }
  return { name: 'argentina', mkt: 'es-AR', domain: 'mercadolibre.com.ar' };
}

/**
 * Cleans long Mercado Libre desktop URLs (removing #polycard_client=... and tracking query params)
 * and extracts both catalog ID (/p/MLA...) and seller item ID (wid=MLA... / pdp_filters=item_id:MLA...).
 */
function parseMercadoLibreDetails(urlStr: string): {
  cleanUrl: string;
  articuloUrl: string;
  titleGuess: string;
  itemId: string;
} {
  let cleanUrl = urlStr;
  let articuloUrl = '';
  let titleGuess = '';
  let itemId = '';

  try {
    const u = new URL(urlStr);
    const go = u.searchParams.get('go');
    const eff = go && isValidHttpUrl(go) ? new URL(go) : u;
    const isML = /(^|\.)(mercadolibre|mercadolivre)\./i.test(eff.hostname);

    // Extract seller item_id from pdp_filters or wid in query/hash (e.g. wid=MLA4265884074)
    const fullQueryAndHash = decodeURIComponent(`${eff.search} ${eff.hash}`);
    const sellerIdMatch = fullQueryAndHash.match(/(?:item_id[:=]|wid=)(ML[A-Z]-?\d{6,14})/i);
    if (sellerIdMatch?.[1]) {
      const rawSellerId = sellerIdMatch[1].replace('-', '').toUpperCase();
      const formatted = rawSellerId.replace(/^(ML[A-Z])(\d+)$/, '$1-$2');
      const { domain } = detectCountry(eff.href);
      articuloUrl = `https://articulo.${domain}/${formatted}`;
      itemId = rawSellerId;
    }

    // Strip noisy hash/query for clean canonical ML URL
    if (isML) {
      cleanUrl = `${eff.origin}${eff.pathname}`;
    } else {
      cleanUrl = eff.href.split('#')[0];
    }

    const p = decodeURIComponent(eff.pathname);
    if (!itemId) {
      const idMatch = p.match(/\b(ML[A-Z]-?\d{6,14})\b/i);
      if (idMatch) itemId = idMatch[1].replace('-', '').toUpperCase();
    }

    const pMatch = p.match(/^\/([^/]+)\/p\/ML[A-Z]\d+/i);
    if (pMatch?.[1]) titleGuess = pMatch[1].replace(/-/g, ' ').trim();

    if (!titleGuess) {
      const jmMatch = p.match(/\/ML[A-Z]-?\d+-(.+?)(?:-(?:_JM|JM))?$/i);
      if (jmMatch?.[1]) titleGuess = jmMatch[1].replace(/-/g, ' ').trim();
    }
  } catch {
    // ignore
  }

  return {
    cleanUrl,
    articuloUrl,
    titleGuess: titleGuess ? titleCaseSpanish(titleGuess) : '',
    itemId,
  };
}

function extractMeta(html: string) {
  let imageUrl = '';
  let title = '';
  let priceHint = '';

  const ldMatches = html.matchAll(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  );
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const typeField = item['@type'];
        if (typeField === 'Product' || (Array.isArray(typeField) && typeField.includes('Product'))) {
          if (!title && typeof item.name === 'string') title = item.name.trim();
          const img = Array.isArray(item.image) ? item.image[0] : item.image;
          if (!imageUrl && typeof img === 'string' && !GENERIC_IMAGE_RE.test(img)) {
            imageUrl = img;
          }
          const offers = Array.isArray(item.offers) ? item.offers[0] : item.offers;
          if (!priceHint && offers?.price) {
            const n = Number(offers.price);
            if (!Number.isNaN(n) && n > 0) {
              priceHint = `$ ${Math.round(n).toLocaleString('es-AR')}`;
            }
          }
        }
      }
    } catch {
      // ignore
    }
  }

  if (!imageUrl) {
    const ogImg =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      html.match(/<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i);
    if (ogImg?.[1] && !GENERIC_IMAGE_RE.test(ogImg[1])) {
      imageUrl = decodeHtml(ogImg[1]);
    }
  }

  if (!imageUrl) {
    const mlPhoto = html.match(
      /https:\/\/http2\.mlstatic\.com\/D_[A-Za-z0-9_-]+\.(?:webp|jpg|jpeg|png)/i
    );
    if (mlPhoto?.[0] && !GENERIC_IMAGE_RE.test(mlPhoto[0])) {
      imageUrl = mlPhoto[0];
    }
  }

  if (!title) {
    const ogTitle =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i) ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (ogTitle?.[1]) {
      const cleaned = decodeHtml(ogTitle[1])
        .replace(/\s*[\|-]\s*Mercado\s*Libre.*$/i, '')
        .trim();
      if (cleaned && !/^mercado\s*libre$/i.test(cleaned)) {
        title = cleaned;
      }
    }
  }

  if (!priceHint) {
    const metaPrice =
      html.match(/<meta[^>]+property=["']product:price:amount["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/"price"\s*:\s*([0-9]+(?:\.[0-9]+)?)/i);
    if (metaPrice?.[1]) {
      const n = Number(metaPrice[1]);
      if (!Number.isNaN(n) && n >= 100) {
        priceHint = `$ ${Math.round(n).toLocaleString('es-AR')}`;
      }
    }
  }

  return { title, imageUrl, priceHint };
}

async function fetchWithTimeout(url: string, init: RequestInit, ms = 8000): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

async function lookupProductImages(
  productTitle: string,
  itemId: string,
  mkt: string
): Promise<{ bestImage: string; candidates: string[]; betterTitle: string }> {
  const queryWords = normalizeWords(productTitle);
  const query = `${productTitle} mercadolibre`;
  const url = `https://www.bing.com/images/async?q=${encodeURIComponent(query)}&first=0&count=15&mkt=${mkt}&setlang=${mkt}`;

  try {
    const res = await fetchWithTimeout(
      url,
      {
        headers: {
          'User-Agent': CHROME_UA,
          'Accept-Language': `${mkt},es;q=0.9`,
        },
      },
      7500
    );
    if (!res.ok) return { bestImage: '', candidates: [], betterTitle: '' };
    const html = await res.text();

    const scored: { url: string; title: string; score: number }[] = [];
    const mMatches = html.matchAll(/m="(\{[^"]+\})"/g);
    for (const m of mMatches) {
      try {
        const obj = JSON.parse(decodeHtml(m[1])) as {
          murl?: string;
          purl?: string;
          t?: string;
        };
        const murl = (obj.murl || '').trim();
        if (!murl || !isValidHttpUrl(murl) || GENERIC_IMAGE_RE.test(murl)) continue;
        if (/\.svg(\?|$)/i.test(murl)) continue;

        const itemTitle = (obj.t || '').replace(/\s*[\|-]\s*Mercado\s*Libre.*$/i, '').trim();
        const itemWords = new Set(normalizeWords(`${itemTitle} ${obj.purl || ''}`));
        let score = 0;

        if (itemId && ((obj.purl || '').toUpperCase().includes(itemId) || murl.toUpperCase().includes(itemId))) {
          score += 50;
        }
        if (/mlstatic\.com/i.test(murl)) score += 12;
        if (/mercadolibre|mercadolivre/i.test(obj.purl || '')) score += 6;

        queryWords.forEach((w, idx) => {
          if (itemWords.has(w)) {
            score += idx < 3 ? 6 : 3;
          }
        });

        scored.push({ url: murl, title: itemTitle, score });
      } catch {
        // ignore bad JSON
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const unique: string[] = [];
    for (const s of scored) {
      if (!unique.includes(s.url)) unique.push(s.url);
      if (unique.length >= 6) break;
    }

    // Only accept a Bing title if it's NOT truncated with "..."
    const candidateTitle = scored[0]?.score >= 15 && scored[0].title ? scored[0].title : '';
    const betterTitle =
      candidateTitle && !candidateTitle.endsWith('...') && !candidateTitle.endsWith('…')
        ? candidateTitle
        : '';

    return {
      bestImage: unique[0] || '',
      candidates: unique,
      betterTitle,
    };
  } catch {
    return { bestImage: '', candidates: [], betterTitle: '' };
  }
}

function extractFirstPrice(text: string): string {
  const matches = text.match(/(?:ARS|AR\$|\$)\s?[0-9]{1,3}(?:\.[0-9]{3})+(?:,[0-9]{2})?/g);
  if (!matches) return '';
  for (const m of matches) {
    const cleaned = m
      .replace(/^(?:ARS|AR\$)/i, '$')
      .replace(/\$\s*/, '$ ')
      .replace(/,00$/, '')
      .trim();
    const digits = Number(cleaned.replace(/[^0-9]/g, ''));
    if (digits >= 1000 && digits <= 50_000_000) return cleaned;
  }
  return '';
}

async function lookupPrice(productTitle: string, country: { name: string; mkt: string }): Promise<string> {
  const shortQ = productTitle.split(/\s+/).filter(Boolean).slice(0, 6).join(' ');
  if (!shortQ) return '';

  const q = `${shortQ} mercadolibre ${country.name}`;
  const urls = [
    `https://www.bing.com/search?q=${encodeURIComponent(q)}&mkt=${country.mkt}&setlang=${country.mkt}`,
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
  ];

  const results = await Promise.all(
    urls.map(async (u) => {
      try {
        const res = await fetchWithTimeout(
          u,
          { headers: { 'User-Agent': CHROME_UA, 'Accept-Language': `${country.mkt},es;q=0.9` } },
          5500
        );
        if (!res.ok) return '';
        const html = await res.text();
        return extractFirstPrice(html.replace(/<[^>]+>/g, ' '));
      } catch {
        return '';
      }
    })
  );

  return results.find(Boolean) || '';
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: Request) {
  const reqUrl = new URL(request.url);
  const target = (reqUrl.searchParams.get('url') || '').trim();
  const manualQuery = (reqUrl.searchParams.get('q') || '').trim();

  // Mode A: Manual product photo search by name (no Mercado Libre link required!)
  if (!target && manualQuery) {
    const imgRes = await lookupProductImages(manualQuery, '', 'es-AR');
    return new Response(
      JSON.stringify({
        ok: true,
        title: manualQuery,
        imageUrl: imgRes.bestImage,
        candidateImages: imgRes.candidates,
        priceHint: '',
        finalUrl: '',
      }),
      {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=300',
        },
      }
    );
  }

  if (!target || !isValidHttpUrl(target)) {
    return new Response(JSON.stringify({ ok: false, error: 'URL inválida' }), {
      status: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const parsedOrig = parseMercadoLibreDetails(target);
  let title = '';
  let imageUrl = '';
  let candidateImages: string[] = [];
  let priceHint = '';
  let finalUrl = parsedOrig.cleanUrl || target;

  // Step 1: Try WhatsApp UA on the clean canonical URL AND (if present) the articulo URL extracted from wid/item_id!
  const fetchCandidates = Array.from(
    new Set([parsedOrig.articuloUrl, parsedOrig.cleanUrl, target].filter(Boolean))
  );

  for (const candidateUrl of fetchCandidates) {
    try {
      const upstream = await fetchWithTimeout(
        candidateUrl,
        {
          redirect: 'follow',
          headers: {
            'User-Agent': 'WhatsApp/2.24.6.77 A',
            Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
            'Accept-Language': 'es-AR,es;q=0.9',
          },
        },
        6000
      );
      if (upstream.url) finalUrl = upstream.url;
      const html = await upstream.text();
      const meta = extractMeta(html);
      if (meta.title && !title) title = meta.title;
      if (meta.imageUrl && !imageUrl) {
        imageUrl = meta.imageUrl;
        candidateImages = [meta.imageUrl];
      }
      if (meta.priceHint && !priceHint) priceHint = meta.priceHint;
      if (imageUrl && title) break;
    } catch {
      // try next candidate URL
    }
  }

  // Step 2: Recover title & item ID from expanded URL slug (even if ML redirected to ?go=...)
  const fromFinal = parseMercadoLibreDetails(finalUrl);
  const itemId = fromFinal.itemId || parsedOrig.itemId;
  const slugTitle = fromFinal.titleGuess || parsedOrig.titleGuess;
  if (!title && slugTitle) title = slugTitle;

  // Step 3: Fetch real mlstatic images + price if direct OG was gated
  const country = detectCountry(finalUrl || target);
  if (title && (!imageUrl || !priceHint)) {
    const [imgRes, priceRes] = await Promise.all([
      !imageUrl
        ? lookupProductImages(title, itemId, country.mkt)
        : Promise.resolve({ bestImage: '', candidates: [] as string[], betterTitle: '' }),
      !priceHint ? lookupPrice(title, country) : Promise.resolve(''),
    ]);

    if (imgRes.bestImage) {
      imageUrl = imgRes.bestImage;
      candidateImages = imgRes.candidates;
    }
    if (!priceHint && priceRes) {
      priceHint = priceRes;
    }
    if (imgRes.betterTitle && (!title || title === slugTitle)) {
      if (normalizeWords(imgRes.betterTitle).length >= 2) {
        title = imgRes.betterTitle;
      }
    }
  }

  return new Response(
    JSON.stringify({
      ok: true,
      title: title || slugTitle || 'Regalo de Mercado Libre',
      imageUrl,
      candidateImages,
      priceHint,
      finalUrl,
    }),
    {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=300',
      },
    }
  );
}
