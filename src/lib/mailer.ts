import "server-only";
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
<html lang="fr">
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
          ${escapeHtml(SITE.name)} · ${escapeHtml(SITE.address)}<br/>
          ${escapeHtml(SITE.email)} · ${escapeHtml(SITE.phone)}<br/>
          <span style="color:#b9541a">${escapeHtml(SITE.domain)}</span>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Enregistre chaque e-mail dans le journal `email_outbox`, puis tente un envoi
 * réel si un fournisseur est configuré (Resend). Sans clé, le message reste
 * consultable par l'administration : rien n'est perdu.
 */
export async function sendEmail(input: EmailInput): Promise<{ id: number; delivered: boolean }> {
  const html = input.html || emailLayout(input.subject, textToHtml(input.text));
  const result = await dbQuery<ResultSetHeader>(
    `INSERT INTO email_outbox (recipient, subject, body, template, status)
     VALUES (?, ?, ?, ?, 'queued')`,
    [input.to.trim(), input.subject.slice(0, 255), html, input.template?.slice(0, 80) || null],
  );
  const id = result.insertId;
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.info(`[mailer] e-mail simulé #${id} → ${input.to} · ${input.subject}`);
    return { id, delivered: false };
  }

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
    if (!response.ok) {
      await dbQuery(
        "UPDATE email_outbox SET status = 'failed', error = ? WHERE id = ?",
        [String(payload.message || response.status).slice(0, 500), id],
      );
      console.error(`[mailer] échec Resend #${id}`, payload);
      return { id, delivered: false };
    }

    await dbQuery(
      "UPDATE email_outbox SET status = 'sent', provider_id = ?, sent_at = NOW() WHERE id = ?",
      [payload.id || null, id],
    );
    return { id, delivered: true };
  } catch (error) {
    await dbQuery(
      "UPDATE email_outbox SET status = 'failed', error = ? WHERE id = ?",
      [String(error instanceof Error ? error.message : error).slice(0, 500), id],
    );
    console.error(`[mailer] erreur d'envoi #${id}`, error);
    return { id, delivered: false };
  }
}
