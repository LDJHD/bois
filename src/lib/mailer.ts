import "server-only";
import fs from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import type { ResultSetHeader } from "mysql2";
import { dbQuery } from "./db";
import { SITE } from "./constants";

export type EmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  template?: string;
  replyTo?: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function textToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => `<p style="margin:0 0 14px;line-height:1.65">${escapeHtml(paragraph).replaceAll("\n", "<br/>")}</p>`)
    .join("");
}

export function emailLayout(title: string, body: string): string {
  return `<!doctype html>
<html lang="it">
  <body style="margin:0;background:#fbf8f2;padding:28px 12px;font-family:Arial,Helvetica,sans-serif;color:#16130f">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e6d8c5;border-radius:18px;overflow:hidden">
      <tr>
        <td style="background:#16130f;padding:22px 28px">
          <p style="margin:0;color:#f5b273;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase">${escapeHtml(SITE.name)}</p>
          <h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;line-height:1.25">${escapeHtml(title)}</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:26px 28px 10px;font-size:14px">${body}</td>
      </tr>
      <tr>
        <td style="padding:16px 28px 26px;font-size:12px;color:#8b8075;line-height:1.6">
          ${escapeHtml(SITE.name)} - ${escapeHtml(SITE.address)}<br/>
          ${escapeHtml(SITE.email)} - ${escapeHtml(SITE.phone)}<br/>
          <span style="color:#b9541a">${escapeHtml(SITE.domain)}</span>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function dispatchLocalEmail(id: number, input: EmailInput, html: string): Promise<boolean> {
  // Dispatch automatico locale (nessun servizio esterno): salva .eml e marca come inviato.
  try {
    const dir = path.join(process.cwd(), ".data", "mail-outbox");
    fs.mkdirSync(dir, { recursive: true });
    const safeTo = input.to.replace(/[^a-zA-Z0-9@._-]+/g, "_").slice(0, 80);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const file = path.join(dir, `${stamp}-${id}-${safeTo}.eml`);
    const eml = [
      `From: ${SITE.name} <${process.env.MAIL_FROM || SITE.email}>`,
      `To: ${input.to}`,
      `Reply-To: ${input.replyTo || process.env.ADMIN_EMAIL || SITE.email}`,
      `Subject: ${input.subject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/html; charset=UTF-8",
      "",
      html,
      "",
      "---TEXT---",
      input.text,
      "",
    ].join("\r\n");
    fs.writeFileSync(file, eml, "utf8");
    await dbQuery(
      "UPDATE email_outbox SET status = 'sent', provider_id = ?, sent_at = NOW(), error = NULL WHERE id = ?",
      ["local-auto", id],
    );
    console.info(`[mailer] e-mail auto-dispatch #${id} -> ${input.to} (${file})`);
    return true;
  } catch (error) {
    await dbQuery(
      "UPDATE email_outbox SET status = 'failed', error = ? WHERE id = ?",
      [String(error instanceof Error ? error.message : error).slice(0, 500), id],
    );
    console.error("[mailer] local dispatch failed", error);
    return false;
  }
}

function hasSmtpConfig() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

async function sendViaSmtp(input: EmailInput, html: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  const host = process.env.SMTP_HOST as string;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || "").toLowerCase() === "true" || port === 465;
  const user = process.env.SMTP_USER as string;
  const pass = process.env.SMTP_PASS as string;
  const from = process.env.MAIL_FROM || user || SITE.email;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  try {
    const info = await transporter.sendMail({
      from: `${SITE.name} <${from}>`,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html,
      replyTo: input.replyTo || process.env.ADMIN_EMAIL || SITE.email,
    });
    return { ok: true, id: info.messageId };
  } catch (error) {
    return { ok: false, error: String(error instanceof Error ? error.message : error).slice(0, 500) };
  }
}

async function sendViaResend(input: EmailInput, html: string): Promise<{ ok: boolean; id?: string; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY as string;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${SITE.name} <${process.env.MAIL_FROM || SITE.email}>`,
        to: [input.to],
        subject: input.subject,
        html,
        text: input.text,
        reply_to: input.replyTo || SITE.email,
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!response.ok) return { ok: false, error: String(payload.message || response.status).slice(0, 500) };
    return { ok: true, id: payload.id || undefined };
  } catch (error) {
    return { ok: false, error: String(error instanceof Error ? error.message : error).slice(0, 500) };
  }
}

/**
 * Registra ogni e-mail in email_outbox e la invia automaticamente.
 * Priorità: SMTP (es. Gmail) -> Resend -> fallback locale (.eml in .data/mail-outbox).
 */
export async function sendEmail(input: EmailInput): Promise<{ id: number; delivered: boolean }> {
  const html = input.html || emailLayout(input.subject, textToHtml(input.text));
  const result = await dbQuery<ResultSetHeader>(
    `INSERT INTO email_outbox (recipient, subject, body, template, status)
     VALUES (?, ?, ?, ?, 'queued')`,
    [input.to.trim(), input.subject.slice(0, 255), html, input.template?.slice(0, 80) || null],
  );
  const id = result.insertId;

  // 1) SMTP (Gmail / qualsiasi SMTP)
  if (hasSmtpConfig()) {
    const sent = await sendViaSmtp(input, html);
    if (sent.ok) {
      await dbQuery("UPDATE email_outbox SET status = 'sent', provider_id = ?, sent_at = NOW(), error = NULL WHERE id = ?", [sent.id || "smtp", id]);
      console.info(`[mailer] email SMTP inviata #${id} -> ${input.to}`);
      return { id, delivered: true };
    }
    await dbQuery("UPDATE email_outbox SET status = 'failed', error = ? WHERE id = ?", [sent.error || "SMTP error", id]);
    console.error(`[mailer] errore SMTP #${id}`, sent.error);
    return { id, delivered: false };
  }

  // 2) Resend
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    const sent = await sendViaResend(input, html);
    if (sent.ok) {
      await dbQuery("UPDATE email_outbox SET status = 'sent', provider_id = ?, sent_at = NOW() WHERE id = ?", [sent.id || null, id]);
      return { id, delivered: true };
    }
    await dbQuery("UPDATE email_outbox SET status = 'failed', error = ? WHERE id = ?", [sent.error || "Resend error", id]);
    console.error(`[mailer] echec Resend #${id}`, sent.error);
    return { id, delivered: false };
  }

  // 3) Fallback locale
  const delivered = await dispatchLocalEmail(id, input, html);
  return { id, delivered };
}
