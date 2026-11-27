import nodemailer from 'nodemailer';
import { config } from './env';
import { getStoredEmailitApiKey, hasAnyStoredEmailitApiKey, hasStoredEmailitApiKey } from './email-settings';

function emailProvider(environment: NodeJS.ProcessEnv = process.env) {
  return environment.EMAIL_PROVIDER ?? (environment.EMAILIT_API_KEY ? 'emailit' : 'smtp');
}

async function resolvedEmailProvider(organisationId?: string) {
  if (process.env.EMAIL_PROVIDER) return process.env.EMAIL_PROVIDER;
  if (process.env.EMAILIT_API_KEY || (organisationId && await hasStoredEmailitApiKey(organisationId))) return 'emailit';
  return 'smtp';
}

export function mailAdapterStatus(environment: NodeJS.ProcessEnv = process.env) {
  const provider = emailProvider(environment);
  if (provider === 'emailit') return { provider, configured: !!environment.EMAILIT_API_KEY, authenticated: !!environment.EMAILIT_API_KEY };
  return { provider: 'smtp', configured: !!environment.SMTP_HOST && !!environment.SMTP_PORT, authenticated: !!environment.SMTP_USER };
}

export async function mailAdapterStatusWithStoredSecrets(organisationId?: string) {
  const storedEmailitKey = organisationId
    ? await hasStoredEmailitApiKey(organisationId).catch(() => false)
    : await hasAnyStoredEmailitApiKey().catch(() => false);
  const provider = process.env.EMAIL_PROVIDER ?? ((process.env.EMAILIT_API_KEY || storedEmailitKey) ? 'emailit' : 'smtp');
  if (provider === 'emailit') return { provider, configured: !!process.env.EMAILIT_API_KEY || storedEmailitKey, authenticated: !!process.env.EMAILIT_API_KEY || storedEmailitKey };
  return { provider: 'smtp', configured: !!process.env.SMTP_HOST && !!process.env.SMTP_PORT, authenticated: !!process.env.SMTP_USER };
}

/**
 * Sends a transactional email. Never throws: callers send email *after* saving a record (a referral,
 * a contact message, an invitation), so a provider outage, a suppressed recipient or a rejected
 * address must not turn an already-saved submission into an error response that invites a duplicate
 * resubmission. Failures are logged without the recipient address and reported as `sent: false`.
 */
export async function sendSafeEmail(input: { organisationId?: string; to: string; subject: string; text: string; html: string }): Promise<{ sent: boolean; messageId?: string }> {
  try {
    return await deliverEmail(input);
  } catch (error) {
    console.error(`[safe-email] delivery failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { sent: false };
  }
}

async function deliverEmail(input: { organisationId?: string; to: string; subject: string; text: string; html: string }): Promise<{ sent: boolean; messageId?: string }> {
  const provider = await resolvedEmailProvider(input.organisationId);
  if (provider === 'emailit') {
    const apiKey = (input.organisationId ? await getStoredEmailitApiKey(input.organisationId) : undefined) ?? process.env.EMAILIT_API_KEY;
    if (!apiKey) {
      console.info(`[safe-email] ${input.subject} -> ${input.to}`);
      return { sent: false };
    }
    const response = await fetch(process.env.EMAILIT_API_URL ?? 'https://api.emailit.com/v2/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: config.emailFrom, to: input.to, subject: input.subject, text: input.text, html: input.html })
    });
    if (!response.ok) throw new Error(`EMAILIT_SEND_FAILED (HTTP ${response.status})`);
    const result = await response.json() as { id?: string; message_id?: string };
    return { sent: true, messageId: result.message_id ?? result.id };
  }
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_PORT) {
    console.info(`[safe-email] ${input.subject} -> ${input.to}`);
    return { sent: false };
  }
  const transport = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT), secure: Number(SMTP_PORT) === 465, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined });
  const result = await transport.sendMail({ from: config.emailFrom, to: input.to, subject: input.subject, text: input.text, html: input.html });
  return { sent: true, messageId: result.messageId };
}
