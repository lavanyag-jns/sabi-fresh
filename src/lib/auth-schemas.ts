import { z } from "zod";
import { authContent } from "@/content/auth";

const EMAIL_INTENT_RE = /[a-zA-Z@]/;
const PHONE_RE = /^\+?[0-9]{7,15}$/;
const CODE_RE = /^[0-9]{6}$/;

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const phoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ""))
  .pipe(z.string().regex(PHONE_RE));

export const contactSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, authContent.invalidContactError)
  .transform((val, ctx) => {
    if (val.includes("@")) {
      const parsed = emailSchema.safeParse(val);
      if (parsed.success) {
        return { contact: parsed.data, contactType: "email" as const };
      }
    } else {
      const parsed = phoneSchema.safeParse(val);
      if (parsed.success) {
        return { contact: parsed.data, contactType: "phone" as const };
      }
    }
    ctx.addIssue({ code: "custom", message: authContent.invalidContactError });
    return z.NEVER;
  });

export const otpCodeSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(CODE_RE, authContent.invalidCodeError);

export const sendCodeSchema = z.object({
  contact: contactSchema,
});

export const loginSchema = z.object({
  contact: contactSchema,
  code: otpCodeSchema,
});

export const signupSchema = z.object({
  isAdult: z.literal(true, { error: authContent.consentRequiredError }),
  acceptedTerms: z.literal(true, { error: authContent.consentRequiredError }),
  contact: contactSchema,
  code: otpCodeSchema,
});

export function isValidContact(raw: string): boolean {
  return contactSchema.safeParse(raw).success;
}

export function isValidCode(raw: string): boolean {
  return otpCodeSchema.safeParse(raw).success;
}

export function shouldShowEmailError(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || !EMAIL_INTENT_RE.test(trimmed)) return false;
  return !emailSchema.safeParse(trimmed).success;
}
