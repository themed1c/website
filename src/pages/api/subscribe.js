import { env } from 'cloudflare:workers';

export const prerender = false;

const MAX_BODY_BYTES = 2048;

export async function POST({ request }) {
  // Reject cross-origin posts. Only our own pages should reach this.
  // Origin can be the literal string "null" (sandboxed iframes) or
  // garbage; anything unparsable counts as cross-origin, not a crash.
  const origin = request.headers.get('Origin');
  const host = request.headers.get('Host');
  if (origin) {
    let originHost = null;
    try {
      originHost = new URL(origin).host;
    } catch {}
    if (originHost !== host) return json({ ok: false }, 403);
  }

  // The real payload is one email address. Refuse a large declared length
  // up front, and re-check the actual size for bodies sent without one.
  const declared = Number(request.headers.get('Content-Length'));
  if (declared > MAX_BODY_BYTES) return json({ ok: false }, 413);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json({ ok: false }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false }, 400);
  }
  // JSON `null` parses without throwing but has no fields.
  if (typeof body !== 'object' || body === null) {
    return json({ ok: false }, 400);
  }

  // Honeypot first, before any validation, so bots get the same fake
  // success no matter what else is wrong with their payload.
  if (body.website) return json({ ok: true });

  const email = String(body.email || '').trim();
  if (!email || !email.includes('@') || email.length > 254) {
    return json({ ok: false }, 400);
  }

  if (!env.MELODY_SCRIPT_URL || !env.MELODY_SHARED_SECRET) {
    return json({ ok: false, error: 'not_configured' }, 503);
  }

  try {
    const upstream = await fetch(env.MELODY_SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify({
        email,
        source: 'store',
        secret: env.MELODY_SHARED_SECRET,
      }),
    });
    if (!upstream.ok) {
      console.log('melody upstream status', upstream.status);
      return json({ ok: false }, 502);
    }
    // Apps Script answers HTTP 200 even when it refuses; the real
    // verdict is in the JSON body.
    const verdict = await upstream.json().catch(() => null);
    if (!verdict || verdict.ok !== true) {
      console.log('melody upstream rejected', JSON.stringify(verdict));
      return json({ ok: false }, 502);
    }
  } catch (err) {
    console.log('melody upstream error', String(err));
    return json({ ok: false }, 502);
  }

  return json({ ok: true });
}

// Every method without its own handler (GET, PUT, DELETE, ...) gets the
// endpoint's JSON 405 instead of falling through to the HTML 404.
export function ALL() {
  return json({ ok: false }, 405);
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
