import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const AUTHORIZED_ADMIN_EMAILS = new Set([
  'elizabethrozet392@gmail.com',
  'rozetexecutivesearch@gmail.com',
]);

let firebaseWebApiKey = '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8')) as { apiKey?: string };
    firebaseWebApiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
  }
} catch {
  firebaseWebApiKey = '';
}

const ALLOWED_CATEGORIES = new Set([
  'Executive Search Enquiry',
  'Leadership Recruitment',
  'Candidate Enquiry',
  'Board Opportunity',
  'Professional Collaboration',
  'General Enquiry',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function verifyAdminIdToken(
  authHeader: string | undefined
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Authentication required.' };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || !firebaseWebApiKey) {
    return { ok: false, status: 401, error: 'Unable to verify administrator session.' };
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!verifyRes.ok) {
      return { ok: false, status: 401, error: 'Invalid or expired administrator session.' };
    }

    const data = (await verifyRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    const email = typeof user?.email === 'string' ? user.email.trim().toLowerCase() : '';

    if (!user?.emailVerified || !AUTHORIZED_ADMIN_EMAILS.has(email)) {
      return { ok: false, status: 403, error: 'Administrator access required.' };
    }

    return { ok: true, email };
  } catch {
    return { ok: false, status: 500, error: 'Failed to verify administrator credentials.' };
  }
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = rateLimitStore.get(ip);
  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX) {
    return false;
  }
  existing.count += 1;
  return true;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Health check endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
    const hasFormspree = Boolean(process.env.FORMSPREE_ENDPOINT?.trim());
    res.json({
      status: 'ok',
      emailConfigured: hasResend || hasFormspree,
    });
  });

  // Contact enquiry anti-spam verification & email notification relay
  app.post('/api/enquiries/notify', async (req: Request, res: Response) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkRateLimit(clientIp)) {
        return res.status(429).json({
          ok: false,
          error: 'Too many enquiries submitted recently. Please try again in a few minutes.',
        });
      }

      const body = req.body as Record<string, unknown>;

      // Honeypot & timing spam protection
      if (typeof body.website === 'string' && body.website.trim().length > 0) {
        return res.status(400).json({
          ok: false,
          error: 'Unable to process this submission.',
        });
      }

      if (typeof body.elapsedMs === 'number' && body.elapsedMs < 400) {
        return res.status(400).json({
          ok: false,
          error: 'Please take a moment to review your enquiry before submitting.',
        });
      }

      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim() : '';
      const organization = typeof body.organization === 'string' ? body.organization.trim() : '';
      const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
      const category = typeof body.category === 'string' ? body.category.trim() : '';
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const privacyConsent = body.privacyConsent === true;

      if (fullName.length < 2 || fullName.length > 120) {
        return res.status(400).json({ ok: false, error: 'Please provide your full name (2–120 characters).' });
      }
      if (!EMAIL_REGEX.test(email) || email.length > 160) {
        return res.status(400).json({ ok: false, error: 'Please provide a valid email address.' });
      }
      if (organization.length > 160) {
        return res.status(400).json({ ok: false, error: 'Organization name must be 160 characters or fewer.' });
      }
      if (subject.length < 3 || subject.length > 180) {
        return res.status(400).json({ ok: false, error: 'Please enter a subject (3–180 characters).' });
      }
      if (!ALLOWED_CATEGORIES.has(category)) {
        return res.status(400).json({ ok: false, error: 'Please select a valid enquiry category.' });
      }
      if (message.length < 10 || message.length > 5000) {
        return res.status(400).json({ ok: false, error: 'Please enter a message (10–5000 characters).' });
      }
      if (!privacyConsent) {
        return res.status(400).json({ ok: false, error: 'Please confirm your consent to the privacy policy.' });
      }

      const envRecipient = process.env.NOTIFY_RECIPIENT_EMAIL?.trim();
      const recipientEmail =
        envRecipient && EMAIL_REGEX.test(envRecipient)
          ? envRecipient
          : 'elizabethrozet392@gmail.com';
      const resendApiKey = process.env.RESEND_API_KEY?.trim();
      const resendFrom =
        process.env.RESEND_FROM_EMAIL?.trim() ||
        'ERozet Executive Search <onboarding@resend.dev>';
      const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT?.trim();

      if (resendApiKey) {
        const htmlBody = `
          <div style="font-family: Georgia, serif; color: #14243A; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #E7E4DE;">
            <p style="font-size: 12px; letter-spacing: 0.15em; text-transform: uppercase; color: #C3A477; margin: 0 0 8px;">ERozet Executive Search</p>
            <h2 style="font-size: 22px; margin: 0 0 20px; color: #14243A;">New ${escapeHtml(category)}</h2>
            <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; color: #20242B;">
              <tr><td style="padding: 8px 0; color: #737B86; width: 140px;">Full Name</td><td style="padding: 8px 0;"><strong>${escapeHtml(fullName)}</strong></td></tr>
              <tr><td style="padding: 8px 0; color: #737B86;">Email</td><td style="padding: 8px 0;">${escapeHtml(email)}</td></tr>
              ${organization ? `<tr><td style="padding: 8px 0; color: #737B86;">Organization</td><td style="padding: 8px 0;">${escapeHtml(organization)}</td></tr>` : ''}
              <tr><td style="padding: 8px 0; color: #737B86;">Subject</td><td style="padding: 8px 0;">${escapeHtml(subject)}</td></tr>
            </table>
            <div style="margin-top: 20px; padding: 16px; background: #F7F5F0; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #20242B; white-space: pre-wrap;">${escapeHtml(message)}</div>
          </div>
        `;

        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [recipientEmail],
            reply_to: email,
            subject: `[ERozet Enquiry · ${category}] ${subject}`,
            html: htmlBody,
          }),
        });

        if (resendRes.ok) {
          return res.json({
            ok: true,
            emailNotificationStatus: 'sent',
          });
        }
        console.error('Resend API returned status:', resendRes.status);
        return res.json({
          ok: true,
          emailNotificationStatus: 'queued',
        });
      }

      if (formspreeEndpoint && formspreeEndpoint.startsWith('https://formspree.io/')) {
        const formspreeRes = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: fullName,
            email,
            organization,
            subject,
            category,
            message,
          }),
        });

        if (formspreeRes.ok) {
          return res.json({
            ok: true,
            emailNotificationStatus: 'sent',
          });
        }
        return res.json({
          ok: true,
          emailNotificationStatus: 'queued',
        });
      }

      return res.json({
        ok: true,
        emailNotificationStatus: 'not_configured',
      });
    } catch (error) {
      console.error('Enquiry notification error:', error);
      return res.status(500).json({
        ok: false,
        error: 'An unexpected error occurred while processing your enquiry.',
      });
    }
  });

  // Admin-authenticated direct email reply via Resend (when configured with a verified sender domain)
  app.post('/api/enquiries/reply', async (req: Request, res: Response) => {
    try {
      const authCheck = await verifyAdminIdToken(req.headers.authorization);
      if (!authCheck.ok) {
        return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
      }

      const body = req.body as Record<string, unknown>;
      const to = typeof body.to === 'string' ? body.to.trim() : '';
      const recipientName = typeof body.recipientName === 'string' ? body.recipientName.trim() : '';
      const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
      const replyBody = typeof body.replyBody === 'string' ? body.replyBody.trim() : '';

      if (!EMAIL_REGEX.test(to) || to.length > 160) {
        return res.status(400).json({ ok: false, error: 'Invalid recipient email address.' });
      }
      if (recipientName.length > 120) {
        return res.status(400).json({ ok: false, error: 'Recipient name is too long.' });
      }
      if (subject.length < 1 || subject.length > 200) {
        return res.status(400).json({ ok: false, error: 'Please enter an email subject.' });
      }
      if (replyBody.length < 2 || replyBody.length > 5000) {
        return res.status(400).json({ ok: false, error: 'Reply message must be 2–5000 characters.' });
      }

      const resendApiKey = process.env.RESEND_API_KEY?.trim();
      const resendFrom = process.env.RESEND_FROM_EMAIL?.trim();

      if (!resendApiKey || !resendFrom) {
        return res.status(400).json({
          ok: false,
          code: 'RESEND_NOT_CONFIGURED',
          error:
            'Direct sending requires RESEND_API_KEY and a verified RESEND_FROM_EMAIL domain. Use "Reply in Gmail" to reply directly from your Gmail account right now.',
        });
      }

      const htmlBody = `
        <div style="font-family: Georgia, serif; color: #14243A; max-width: 640px; margin: 0 auto; padding: 24px; border: 1px solid #E7E4DE;">
          <p style="font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #C3A477; margin: 0 0 14px;">ERozet Executive Search</p>
          <div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.7; color: #20242B; white-space: pre-wrap;">${escapeHtml(replyBody)}</div>
          <hr style="border: none; border-top: 1px solid #E7E4DE; margin: 24px 0 16px;" />
          <p style="font-family: Georgia, serif; font-size: 13px; color: #14243A; margin: 0;">Elizabeth Rozet</p>
          <p style="font-family: Arial, sans-serif; font-size: 12px; color: #737B86; margin: 4px 0 0;">Founder &amp; Independent Executive Search Consultant · ERozet Executive Search</p>
        </div>
      `;

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [to],
          reply_to: authCheck.email,
          subject: subject.startsWith('Re:') ? subject : `Re: ${subject}`,
          html: htmlBody,
        }),
      });

      if (!resendRes.ok) {
        const errPayload = (await resendRes.json().catch(() => ({}))) as { message?: string };
        return res.status(502).json({
          ok: false,
          error:
            errPayload.message ||
            'Unable to dispatch via Resend. Use "Reply in Gmail" to reply directly from your Gmail.',
        });
      }

      return res.json({ ok: true });
    } catch (error) {
      console.error('Enquiry reply error:', error);
      return res.status(500).json({
        ok: false,
        error: 'An unexpected error occurred while sending your reply.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ERozet Executive Search server running on http://localhost:${PORT}`);
  });
}

startServer();
