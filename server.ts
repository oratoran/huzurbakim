import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  generateReferenceCode,
  onRequestPost,
  validateRequestPayload,
  type Env,
  type RequestPayload,
} from './functions/api/requests.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  app.post('/api/requests', async (req, res) => {
    const env: Env = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      MAIL_FROM: process.env.MAIL_FROM,
      MAIL_TO: process.env.MAIL_TO,
      TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
      ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN,
    };

    const hasFullConfig = Boolean(
      env.RESEND_API_KEY?.trim() &&
        env.MAIL_FROM?.trim() &&
        env.MAIL_TO?.trim() &&
        env.TURNSTILE_SECRET_KEY?.trim()
    );

    if (hasFullConfig) {
      const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
      const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
      const url = `${String(protocol)}://${String(host)}/api/requests`;

      const headers = new Headers();
      headers.set('Content-Type', 'application/json');
      if (req.headers.origin) {
        headers.set('Origin', String(req.headers.origin));
      }
      if (req.headers['cf-connecting-ip']) {
        headers.set('CF-Connecting-IP', String(req.headers['cf-connecting-ip']));
      }

      const webRequest = new Request(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(req.body ?? {}),
      });

      const webResponse = await onRequestPost({ request: webRequest, env });
      const text = await webResponse.text();
      res.status(webResponse.status);
      const contentType = webResponse.headers.get('Content-Type');
      if (contentType) res.setHeader('Content-Type', contentType);
      res.send(text);
      return;
    }

    // Önizleme ortamı: Resend ve Turnstile anahtarları henüz girilmemişken
    // doğrulama akışını ve UTC referans kodunu test edilebilir kılar.
    const raw = (req.body ?? {}) as RequestPayload;
    const honeypot = typeof raw.website === 'string' ? raw.website.trim() : '';
    if (honeypot.length > 0) {
      res.status(200).json({
        ok: true,
        referenceCode: generateReferenceCode(new Date()),
        message: 'Ön inceleme sonrası seçtiğiniz kanaldan dönüş yapılacaktır.',
      });
      return;
    }

    const validation = validateRequestPayload(raw);
    if (!validation.ok) {
      res.status(400).json({ ok: false, error: validation.error });
      return;
    }

    res.status(200).json({
      ok: true,
      referenceCode: generateReferenceCode(new Date()),
      deliveryMode: 'preview',
      message: 'Ön inceleme sonrası seçtiğiniz kanaldan dönüş yapılacaktır.',
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Huzur Bakım sunucusu http://0.0.0.0:${port} adresinde çalışıyor.`);
  });
}

startServer().catch((err) => {
  console.error('Sunucu başlatılamadı:', err);
  process.exit(1);
});
