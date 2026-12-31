const encoder = new TextEncoder();
const decoder = new TextDecoder();

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function normalizeUnsubscribeEmail(email: string): string {
  return String(email || '').trim().toLowerCase();
}

/** A stateless, signed link: the email is readable, but cannot be changed. */
export async function createUnsubscribeToken(email: string, secret: string): Promise<string> {
  const normalized = normalizeUnsubscribeEmail(email);
  if (!normalized || !secret) throw new Error('An email and signing secret are required.');
  const payload = base64UrlEncode(encoder.encode(normalized));
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return `${payload}.${base64UrlEncode(new Uint8Array(signature))}`;
}

export async function emailFromUnsubscribeToken(token: string, secret: string): Promise<string | null> {
  try {
    const [payload, signature, extra] = String(token || '').split('.');
    if (!payload || !signature || extra !== undefined || !secret) return null;
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('HMAC', key, base64UrlDecode(signature), encoder.encode(payload));
    if (!valid) return null;
    const email = normalizeUnsubscribeEmail(decoder.decode(base64UrlDecode(payload)));
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
  } catch {
    return null;
  }
}

export function unsubscribeHeaders(url: string): Record<string, string> {
  return {
    'List-Unsubscribe': `<${url}>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  };
}

export async function unsubscribeUrls(email: string, secret: string, supabaseUrl: string, siteUrl = 'https://clubchoir.ca'): Promise<{ link: string; header: string }> {
  const token = await createUnsubscribeToken(email, secret);
  const headerUrl = new URL('/functions/v1/unsubscribe', supabaseUrl);
  headerUrl.searchParams.set('token', token);
  const linkUrl = new URL('/unsubscribe', siteUrl);
  linkUrl.searchParams.set('token', token);
  return { link: linkUrl.toString(), header: headerUrl.toString() };
}
