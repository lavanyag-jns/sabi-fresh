import nodemailer, { type Transporter } from "nodemailer";
import { buildOtpEmail } from "./email-template";

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

interface EtherealSession {
  transporter: Transporter;
  from: string;
}

let etherealSessionPromise: Promise<EtherealSession> | null = null;

function readEnv(key: string): string {
  const val = process.env[key];
  return typeof val === "string" ? val.trim() : "";
}

function parsePort(raw: string): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 587;
}

export function getSmtpConfig(): SmtpConfig | null {
  const host = readEnv("SMTP_HOST");
  const user = readEnv("SMTP_USER");
  const pass = readEnv("SMTP_PASS");
  if (!host || !user || !pass) return null;

  const port = parsePort(readEnv("SMTP_PORT"));
  const secure =
    readEnv("SMTP_SECURE").toLowerCase() === "true" || port === 465;
  const from = readEnv("SMTP_FROM") || user;
  return { host, port, secure, user, pass, from };
}

function getEtherealSession(): Promise<EtherealSession> {
  if (!etherealSessionPromise) {
    etherealSessionPromise = nodemailer
      .createTestAccount()
      .then((account) => ({
        transporter: nodemailer.createTransport({
          host: account.smtp.host,
          port: account.smtp.port,
          secure: account.smtp.secure,
          auth: { user: account.user, pass: account.pass },
        }),
        from: `"Sabi" <${account.user}>`,
      }))
      .catch((err) => {
        etherealSessionPromise = null;
        throw err;
      });
  }
  return etherealSessionPromise;
}

async function sendWithEthereal(to: string, code: string): Promise<boolean> {
  const { transporter, from } = await getEtherealSession();
  const email = buildOtpEmail(code);
  const info = await transporter.sendMail({
    from,
    to,
    subject: email.subject,
    text: email.text,
    html: email.html,
  });
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    process.stdout.write(`[Sabi Dev Email Preview] ${previewUrl}\n`);
  }
  return true;
}

async function sendWithProductionSmtp(
  to: string,
  code: string
): Promise<boolean> {
  const cfg = getSmtpConfig();
  if (!cfg) return false;

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass },
  });

  const email = buildOtpEmail(code);
  await transporter.sendMail({
    from: cfg.from,
    to,
    subject: email.subject,
    text: email.text,
    html: email.html,
  });
  return true;
}

export async function sendOtpEmail(to: string, code: string): Promise<boolean> {
  if (process.env.NODE_ENV === "test") return false;
  if (process.env.NODE_ENV === "development") {
    return sendWithEthereal(to, code);
  }
  return sendWithProductionSmtp(to, code);
}

export function resetEtherealSessionForTest(): void {
  etherealSessionPromise = null;
}
