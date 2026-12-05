import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { contactSchema } from '../../lib/contactSchema';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json({ ok: false, errors: parsed.error.flatten() }, { status: 400 });
  }

  const secret = (env as { TURNSTILE_SECRET_KEY?: string }).TURNSTILE_SECRET_KEY;
  if (!secret) {
    return Response.json({ ok: false, error: 'Server misconfigured' }, { status: 500 });
  }

  const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      secret,
      response: parsed.data.turnstileToken,
    }),
  });

  const verifyJson = (await verifyRes.json()) as { success: boolean };
  if (!verifyJson.success) {
    return Response.json({ ok: false, error: 'Turnstile failed' }, { status: 403 });
  }

  return Response.json({ ok: true }, { status: 200 });
};