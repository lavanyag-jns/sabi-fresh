import { emailContent } from "@/content/email";

export interface OtpEmailMessage {
  subject: string;
  text: string;
  html: string;
}

const FONT_STACK =
  "'Google Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

function buildOtpText(code: string): string {
  return [
    emailContent.brand,
    "",
    emailContent.otpHeading,
    emailContent.otpIntro,
    "",
    code,
    "",
    emailContent.otpExpiry,
    emailContent.otpIgnore,
    "",
    emailContent.footerTagline,
  ].join("\n");
}

function buildOtpHtml(code: string): string {
  return [
    `<!DOCTYPE html><html lang="en"><body style="margin:0;padding:24px;background:#ffffff;color:#000000;font-family:${FONT_STACK};">`,
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;margin:0 auto;border:1px solid #000000;background:#ffffff;">`,
    `<tr><td style="padding:24px 28px 16px;border-bottom:1px solid #000000;font-size:22px;font-weight:700;letter-spacing:-0.5px;">${emailContent.brand}</td></tr>`,
    `<tr><td style="padding:28px;">`,
    `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.2;font-weight:700;letter-spacing:-0.5px;">${emailContent.otpHeading}</h1>`,
    `<p style="margin:0 0 20px;font-size:16px;line-height:1.5;">${emailContent.otpIntro}</p>`,
    `<div style="margin:0 0 20px;padding:16px 20px;border:1px solid #000000;text-align:center;font-size:32px;font-weight:700;letter-spacing:6px;">${code}</div>`,
    `<p style="margin:0 0 12px;font-size:14px;line-height:1.5;">${emailContent.otpExpiry}</p>`,
    `<p style="margin:0;font-size:14px;line-height:1.5;">${emailContent.otpIgnore}</p>`,
    `</td></tr>`,
    `<tr><td style="padding:16px 28px;border-top:1px solid #000000;font-size:13px;line-height:1.5;">${emailContent.footerTagline}</td></tr>`,
    `</table></body></html>`,
  ].join("");
}

export function buildOtpEmail(code: string): OtpEmailMessage {
  return {
    subject: emailContent.otpSubject,
    text: buildOtpText(code),
    html: buildOtpHtml(code),
  };
}
