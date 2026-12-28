/**
 * Cloudflare Pages Function — POST /api/requests
 *
 * Gerekli ortam değişkenleri (değerleri Cloudflare Pages panelinde tanımlayın):
 * - RESEND_API_KEY: Resend API anahtarı (sunucu tarafı gizli anahtar)
 * - MAIL_FROM: Doğrulanmış gönderici adresi (örn: "Huzur Bakım <bildirim@alanadiniz.com>")
 * - MAIL_TO: Operasyon ekibi alıcı e-posta adresi
 * - TURNSTILE_SECRET_KEY: Cloudflare Turnstile gizli doğrulama anahtarı
 * - ALLOWED_ORIGIN: İzin verilen istemci kaynak adresi (örn: "https://alanadiniz.com")
 */

export interface Env {
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  MAIL_TO?: string;
  TURNSTILE_SECRET_KEY?: string;
  ALLOWED_ORIGIN?: string;
}

export interface PagesContext<E = Env> {
  request: Request;
  env: E;
}

export interface RequestPayload {
  fullName?: unknown;
  phone?: unknown;
  email?: unknown;
  reportChannel?: unknown;
  city?: unknown;
  cemeteryName?: unknown;
  adaParsel?: unknown;
  serviceId?: unknown;
  serviceTitle?: unknown;
  packageId?: unknown;
  packageName?: unknown;
  notes?: unknown;
  kvkkAccepted?: unknown;
  website?: unknown; // Honeypot alanı
  turnstileToken?: unknown;
}

interface ValidatedPayload {
  fullName: string;
  phone: string;
  email: string;
  reportChannel: 'whatsapp' | 'email';
  city: string;
  cemeteryName: string;
  adaParsel: string;
  serviceTitle: string;
  packageName: string;
  notes: string;
}

const MAX_BODY_BYTES = 16_384;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_MIN = 10;
const PHONE_DIGITS_MAX = 15;

export function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function stripHeaderControlChars(input: string): string {
  return input.replace(/[\r\n\t]+/g, ' ').trim();
}

export function generateReferenceCode(now: Date = new Date()): string {
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }

  return `MB-${year}${month}${day}-${suffix}`;
}

function normalizeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsOrigin?: string
): Response {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
  if (corsOrigin) {
    headers['Access-Control-Allow-Origin'] = corsOrigin;
    headers['Vary'] = 'Origin';
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function resolveAllowedOrigin(request: Request, env: Env): {
  allowed: boolean;
  headerOrigin?: string;
} {
  const requestOrigin = request.headers.get('Origin');
  const configuredRaw = (env.ALLOWED_ORIGIN || '').trim();

  if (!configuredRaw) {
    // ALLOWED_ORIGIN tanımlı değilse aynı origin isteklerine izin verilir.
    if (!requestOrigin) return { allowed: true };
    try {
      const reqUrl = new URL(request.url);
      if (requestOrigin === reqUrl.origin) {
        return { allowed: true, headerOrigin: requestOrigin };
      }
    } catch {
      return { allowed: false };
    }
    return { allowed: false };
  }

  const allowedList = configuredRaw
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (!requestOrigin) {
    return { allowed: false };
  }

  const normalizedReqOrigin = requestOrigin.replace(/\/+$/, '');
  const matched = allowedList.includes(normalizedReqOrigin);
  return {
    allowed: matched,
    headerOrigin: matched ? normalizedReqOrigin : undefined,
  };
}

export function validateRequestPayload(raw: RequestPayload): {
  ok: true;
  data: ValidatedPayload;
} | {
  ok: false;
  error: string;
} {
  const fullName = normalizeString(raw.fullName, 120);
  const phone = normalizeString(raw.phone, 40);
  const email = normalizeString(raw.email, 160);
  const reportChannel = raw.reportChannel === 'email' ? 'email' : raw.reportChannel === 'whatsapp' ? 'whatsapp' : null;
  const city = normalizeString(raw.city, 80);
  const cemeteryName = normalizeString(raw.cemeteryName, 160);
  const adaParsel = normalizeString(raw.adaParsel, 80);
  const serviceTitle = normalizeString(raw.serviceTitle || raw.serviceId, 120) || 'Genel Değerlendirme';
  const packageName = normalizeString(raw.packageName || raw.packageId, 80) || 'Belirtilmedi';
  const notes = normalizeString(raw.notes, 1500);
  const kvkkAccepted = raw.kvkkAccepted === true;

  if (fullName.length < 2) {
    return { ok: false, error: 'Lütfen ad ve soyad bilginizi eksiksiz girin.' };
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < PHONE_DIGITS_MIN || phoneDigits.length > PHONE_DIGITS_MAX) {
    return { ok: false, error: 'Lütfen geçerli bir telefon veya WhatsApp numarası girin.' };
  }

  if (!reportChannel) {
    return { ok: false, error: 'Lütfen rapor iletişim kanalını (WhatsApp veya E-posta) seçin.' };
  }

  if (reportChannel === 'email' && !email) {
    return { ok: false, error: 'E-posta raporu seçildiğinde e-posta adresi zorunludur.' };
  }

  if (email && !EMAIL_REGEX.test(email)) {
    return { ok: false, error: 'Lütfen geçerli bir e-posta adresi girin.' };
  }

  if (city.length < 2) {
    return { ok: false, error: 'Lütfen şehir bilgisini belirtin.' };
  }

  if (cemeteryName.length < 2) {
    return { ok: false, error: 'Lütfen mezarlık adını girin.' };
  }

  if (!kvkkAccepted) {
    return { ok: false, error: 'Devam etmek için KVKK bilgilendirme onayını işaretlemeniz gerekir.' };
  }

  return {
    ok: true,
    data: {
      fullName,
      phone,
      email,
      reportChannel,
      city,
      cemeteryName,
      adaParsel,
      serviceTitle,
      packageName,
      notes,
    },
  };
}

async function verifyTurnstileToken(
  token: string,
  secretKey: string,
  remoteIp: string | null
): Promise<boolean> {
  if (!token) return false;
  const formData = new FormData();
  formData.append('secret', secretKey);
  formData.append('response', token);
  if (remoteIp) {
    formData.append('remoteip', remoteIp);
  }

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) return false;
    const outcome = (await res.json()) as { success?: boolean };
    return outcome.success === true;
  } catch {
    return false;
  }
}

function buildOperationsHtml(data: ValidatedPayload, referenceCode: string): string {
  const channelLabel = data.reportChannel === 'whatsapp' ? 'WhatsApp' : 'E-posta';
  const rows: Array<[string, string]> = [
    ['Referans Kodu', referenceCode],
    ['Ad Soyad', data.fullName],
    ['Telefon / WhatsApp', data.phone],
    ['E-posta', data.email || 'Belirtilmedi'],
    ['Rapor Kanalı', channelLabel],
    ['Şehir', data.city],
    ['Mezarlık Adı', data.cemeteryName],
    ['Ada / Parsel', data.adaParsel || 'Belirtilmedi (opsiyonel)'],
    ['Hizmet', data.serviceTitle],
    ['Paket', data.packageName],
    ['Notlar', data.notes || 'Not eklenmedi'],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #d8d3c9;font-weight:600;color:#4d524e;width:190px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #d8d3c9;color:#1f2220;white-space:pre-wrap;vertical-align:top;">${escapeHtml(value)}</td>
      </tr>`
    )
    .join('');

  return `
    <div style="font-family:system-ui,-apple-system,sans-serif;background:#f5f3ee;padding:24px;color:#1f2220;">
      <div style="max-width:640px;margin:0 auto;background:#fcfbf8;border:1px solid #d8d3c9;border-radius:8px;overflow:hidden;">
        <div style="background:#3b4a38;color:#fcfbf8;padding:18px 24px;">
          <h1 style="margin:0;font-size:18px;font-weight:600;">Yeni Mezar Bakım Talebi</h1>
          <p style="margin:4px 0 0;font-size:13px;opacity:0.9;">Referans: ${escapeHtml(referenceCode)}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          ${rowsHtml}
        </table>
        <div style="padding:14px 24px;font-size:12px;color:#656a66;background:#ece8e0;">
          Dosya eki alınmamıştır. Bakım sonrası fotoğraf raporu seçilen kanal (${escapeHtml(channelLabel)}) üzerinden paylaşılacaktır.
        </div>
      </div>
    </div>
  `;
}

function buildCustomerReceiptHtml(data: ValidatedPayload, referenceCode: string): string {
  const channelLabel = data.reportChannel === 'whatsapp' ? 'WhatsApp' : 'E-posta';
  return `
    <div style="font-family:system-ui,-apple-system,sans-serif;background:#f5f3ee;padding:24px;color:#1f2220;">
      <div style="max-width:600px;margin:0 auto;background:#fcfbf8;border:1px solid #d8d3c9;border-radius:8px;overflow:hidden;">
        <div style="padding:24px;border-bottom:1px solid #d8d3c9;">
          <p style="margin:0 0 8px;font-size:13px;color:#656a66;">Huzur Bakım</p>
          <h1 style="margin:0;font-size:22px;font-weight:600;color:#1f2220;">Talebiniz alındı</h1>
          <p style="margin:12px 0 0;font-size:14px;line-height:1.6;color:#4d524e;">
            Sayın ${escapeHtml(data.fullName)}, <strong>${escapeHtml(data.cemeteryName)}</strong> (${escapeHtml(data.city)}) için oluşturduğunuz bakım talebiniz tarafımıza ulaştı. Ön inceleme sonrası seçtiğiniz kanal (${escapeHtml(channelLabel)}) üzerinden dönüş yapılacaktır.
          </p>
        </div>
        <div style="padding:18px 24px;background:#ece8e0;font-size:14px;">
          <div style="color:#4d524e;font-size:12px;margin-bottom:4px;">Referans Kodunuz</div>
          <div style="font-family:ui-monospace,SFMono-Regular,monospace;font-size:17px;font-weight:600;color:#3b4a38;">${escapeHtml(referenceCode)}</div>
        </div>
        <div style="padding:18px 24px;font-size:13px;line-height:1.6;color:#4d524e;">
          <div><strong>Seçilen Hizmet:</strong> ${escapeHtml(data.serviceTitle)}</div>
          <div><strong>Paket Tercihi:</strong> ${escapeHtml(data.packageName)}</div>
          <p style="margin:12px 0 0;color:#656a66;font-size:12px;">
            Fotoğraflı bakım raporu, uygulama tamamlandığında seçtiğiniz kanaldan paylaşılır. Bu e-posta bilgilendirme amaçlıdır.
          </p>
        </div>
      </div>
    </div>
  `;
}

async function sendResendEmail(
  apiKey: string,
  payload: {
    from: string;
    to: string[];
    subject: string;
    html: string;
    reply_to?: string;
  }
): Promise<boolean> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return res.ok;
}

export async function onRequestOptions(context: PagesContext): Promise<Response> {
  const originCheck = resolveAllowedOrigin(context.request, context.env);
  if (!originCheck.allowed || !originCheck.headerOrigin) {
    return new Response(null, { status: 403 });
  }
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': originCheck.headerOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  // 1. Origin kontrolü
  const originCheck = resolveAllowedOrigin(request, env);
  if (!originCheck.allowed) {
    return jsonResponse({ ok: false, error: 'İstek kaynağına izin verilmiyor.' }, 403);
  }

  // 2. İçerik tipi ve boyut kontrolü
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(
      { ok: false, error: 'İstek JSON formatında gönderilmelidir.' },
      415,
      originCheck.headerOrigin
    );
  }

  let rawBodyText = '';
  try {
    rawBodyText = await request.text();
  } catch {
    return jsonResponse(
      { ok: false, error: 'İstek gövdesi okunamadı.' },
      400,
      originCheck.headerOrigin
    );
  }

  if (rawBodyText.length > MAX_BODY_BYTES) {
    return jsonResponse(
      { ok: false, error: 'İstek boyutu izin verilen sınırı aşıyor.' },
      413,
      originCheck.headerOrigin
    );
  }

  let rawPayload: RequestPayload;
  try {
    rawPayload = JSON.parse(rawBodyText) as RequestPayload;
  } catch {
    return jsonResponse(
      { ok: false, error: 'Geçersiz JSON verisi.' },
      400,
      originCheck.headerOrigin
    );
  }

  // 3. Honeypot kontrolü (bot doldurduysa e-posta göndermeden sessiz yanıt ver)
  const honeypot = typeof rawPayload.website === 'string' ? rawPayload.website.trim() : '';
  if (honeypot.length > 0) {
    return jsonResponse(
      {
        ok: true,
        referenceCode: generateReferenceCode(new Date()),
        message: 'Ön inceleme sonrası seçtiğiniz kanaldan dönüş yapılacaktır.',
      },
      200,
      originCheck.headerOrigin
    );
  }

  // 4. Alan doğrulaması
  const validation = validateRequestPayload(rawPayload);
  if (!validation.ok) {
    return jsonResponse(
      { ok: false, error: validation.error },
      400,
      originCheck.headerOrigin
    );
  }

  // 5. Ortam değişkenleri kontrolü (eksikse güvenli şekilde reddet)
  const resendApiKey = env.RESEND_API_KEY?.trim() || '';
  const mailFrom = env.MAIL_FROM?.trim() || '';
  const mailTo = env.MAIL_TO?.trim() || '';
  const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim() || '';

  if (!resendApiKey || !mailFrom || !mailTo || !turnstileSecret) {
    return jsonResponse(
      {
        ok: false,
        error: 'E-posta veya güvenlik doğrulama yapılandırması tamamlanmamış.',
      },
      503,
      originCheck.headerOrigin
    );
  }

  // 6. Cloudflare Turnstile doğrulaması
  const turnstileToken = normalizeString(rawPayload.turnstileToken, 4096);
  const clientIp = request.headers.get('CF-Connecting-IP');
  const turnstileOk = await verifyTurnstileToken(turnstileToken, turnstileSecret, clientIp);
  if (!turnstileOk) {
    return jsonResponse(
      { ok: false, error: 'Güvenlik doğrulaması başarısız oldu. Lütfen tekrar deneyin.' },
      400,
      originCheck.headerOrigin
    );
  }

  // 7. UTC tarih tabanlı referans kodu (now.getUTCDate() ile)
  const now = new Date();
  const referenceCode = generateReferenceCode(now);
  const data = validation.data;

  // 8. Resend API ile operasyon e-postası (Reply-To müşteri e-postası)
  const opsSubject = stripHeaderControlChars(
    `Yeni Bakım Talebi [${referenceCode}] - ${data.city} / ${data.cemeteryName}`
  );
  const opsSent = await sendResendEmail(resendApiKey, {
    from: mailFrom,
    to: [mailTo],
    subject: opsSubject,
    html: buildOperationsHtml(data, referenceCode),
    reply_to: data.email ? stripHeaderControlChars(data.email) : undefined,
  });

  if (!opsSent) {
    return jsonResponse(
      { ok: false, error: 'Talebiniz şu anda iletilemedi. Lütfen daha sonra tekrar deneyin.' },
      502,
      originCheck.headerOrigin
    );
  }

  // 9. Opsiyonel müşteri alındı e-postası (müşteri e-posta verdiyse gönderilir)
  let customerReceiptSent = false;
  if (data.email) {
    const receiptSubject = stripHeaderControlChars(
      `Talebiniz Alındı — ${referenceCode}`
    );
    customerReceiptSent = await sendResendEmail(resendApiKey, {
      from: mailFrom,
      to: [stripHeaderControlChars(data.email)],
      subject: receiptSubject,
      html: buildCustomerReceiptHtml(data, referenceCode),
    });
  }

  return jsonResponse(
    {
      ok: true,
      referenceCode,
      customerReceiptSent,
      message: 'Ön inceleme sonrası seçtiğiniz kanaldan dönüş yapılacaktır.',
    },
    200,
    originCheck.headerOrigin
  );
}
