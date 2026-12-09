const NEON_DATA_API_URL =
  'https://ep-falling-night-b67vy9lb.apirest.c-2.sa-east-1.aws.neon.tech/neondb/rest/v1';
const NEON_AUTH_ANON_URL =
  'https://ep-falling-night-b67vy9lb.neonauth.c-2.sa-east-1.aws.neon.tech/neondb/auth/token/anonymous';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function fetchSenderInfo(slug: string): Promise<{ senderName: string; wishCount: number }> {
  try {
    const authRes = await fetch(NEON_AUTH_ANON_URL, { headers: { Accept: 'application/json' } });
    if (!authRes.ok) return { senderName: '', wishCount: 0 };
    const { token } = (await authRes.json()) as { token?: string };
    if (!token) return { senderName: '', wishCount: 0 };

    const res = await fetch(`${NEON_DATA_API_URL}/rpc/get_public_letter`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ p_slug: slug }),
    });
    if (!res.ok) return { senderName: '', wishCount: 0 };
    const data = (await res.json()) as {
      ok?: boolean;
      letter?: { sender_name?: string; wishes?: unknown[] };
    };
    if (!data.ok || !data.letter) return { senderName: '', wishCount: 0 };
    return {
      senderName: (data.letter.sender_name || '').trim(),
      wishCount: Array.isArray(data.letter.wishes) ? data.letter.wishes.length : 0,
    };
  } catch {
    return { senderName: '', wishCount: 0 };
  }
}

export async function GET(request: Request) {
  const reqUrl = new URL(request.url);
  const slug = (reqUrl.searchParams.get('slug') || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  const origin = reqUrl.origin;

  if (!slug) {
    return Response.redirect(`${origin}/`, 302);
  }

  const { senderName, wishCount } = await fetchSenderInfo(slug);
  const title = senderName
    ? `Carta a Papá Noel de ${senderName}`
    : 'Carta a Papá Noel · Correo del Polo Norte';

  const wishNote =
    wishCount > 0
      ? ` Incluye ${wishCount} ${wishCount === 1 ? 'deseo especial' : 'deseos especiales'} de Navidad.`
      : '';
  const description = `¡Llegó una carta mágica de Navidad! Abrí el sobre o escaneá el QR para leerla.${wishNote}`;

  const shareUrl = `${origin}/c/${encodeURIComponent(slug)}`;
  const appUrl = `${origin}/#/carta/${encodeURIComponent(slug)}`;
  const ogImageUrl = `${origin}/api/qr-og?slug=${encodeURIComponent(slug)}`;

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Correo Mágico del Polo Norte" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(shareUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
  <meta property="og:image:secure_url" content="${escapeHtml(ogImageUrl)}" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="600" />
  <meta property="og:image:height" content="600" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
  <meta http-equiv="refresh" content="0;url=${escapeHtml(appUrl)}" />
  <script>window.location.replace(${JSON.stringify(appUrl)});</script>
</head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#9B231E;color:#FFF9EC;font-family:Georgia,serif;text-align:center;padding:24px;">
  <div>
    <h1 style="margin:0 0 10px;">${escapeHtml(title)}</h1>
    <p style="margin:0 0 18px;">Abriendo tu sobre mágico de Navidad...</p>
    <a href="${escapeHtml(appUrl)}" style="color:#F5E1A4;font-weight:bold;">Tocar acá si no abre automáticamente</a>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
    },
  });
}
