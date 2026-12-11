// PRD F-11, §4.1 Security
import crypto from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/db";

export const HANDLED_RAZORPAY_EVENTS = new Set([
  "payment.captured",
  "payment.failed",
  "order.paid",
  "subscription.cancelled",
]);

const notesSchema = z
  .object({ userId: z.string().trim().min(1).max(64).optional() })
  .passthrough()
  .optional();

const paymentEntitySchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    order_id: z.string().trim().min(1).max(64).nullable().optional(),
    amount: z.number().int().nonnegative().optional(),
    currency: z.string().trim().min(3).max(8).optional(),
    status: z.string().trim().min(1).max(32).optional(),
    notes: notesSchema,
  })
  .passthrough();

const orderEntitySchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    amount: z.number().int().nonnegative().optional(),
    currency: z.string().trim().min(3).max(8).optional(),
    status: z.string().trim().min(1).max(32).optional(),
    notes: notesSchema,
  })
  .passthrough();

const subscriptionEntitySchema = z
  .object({
    id: z.string().trim().min(1).max(64).optional(),
    status: z.string().trim().min(1).max(32).optional(),
    notes: notesSchema,
  })
  .passthrough();

export const razorpayWebhookPayloadSchema = z.object({
  event: z.string().trim().min(1).max(64),
  created_at: z.number().int().optional(),
  payload: z
    .object({
      payment: z.object({ entity: paymentEntitySchema }).optional(),
      order: z.object({ entity: orderEntitySchema }).optional(),
      subscription: z.object({ entity: subscriptionEntitySchema }).optional(),
    })
    .optional(),
});

export type RazorpayWebhookPayload = z.infer<
  typeof razorpayWebhookPayloadSchema
>;

export interface SafePaymentEventData {
  eventId: string;
  eventType: string;
  orderId: string | null;
  paymentId: string | null;
  userId: string | null;
  amountSubunits: number | null;
  currency: string | null;
  status: string;
}

export function getRazorpayWebhookSecret(): string | null {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "";
  return secret ? secret : null;
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  const provided = signatureHeader?.trim() ?? "";
  if (!provided || !/^[a-f0-9]{64}$/i.test(provided)) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");
  const a = Buffer.from(provided.toLowerCase(), "utf8");
  const b = Buffer.from(expected.toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function firstDefined<T>(...values: Array<T | null | undefined>): T | null {
  for (const val of values) {
    if (val !== undefined && val !== null) return val;
  }
  return null;
}

function getEntities(parsed: RazorpayWebhookPayload) {
  const payload = parsed.payload ?? {};
  return {
    payment: payload.payment?.entity ?? {},
    order: payload.order?.entity ?? {},
    subscription: payload.subscription?.entity ?? {},
  };
}

function resolveStatus(parsed: RazorpayWebhookPayload): string {
  const { payment, order, subscription } = getEntities(parsed);
  const fallback = parsed.event === "payment.failed" ? "failed" : "received";
  return (
    firstDefined(payment.status, order.status, subscription.status) ?? fallback
  );
}

function resolveUserId(parsed: RazorpayWebhookPayload): string | null {
  const { payment, order, subscription } = getEntities(parsed);
  return firstDefined(
    payment.notes?.userId,
    order.notes?.userId,
    subscription.notes?.userId
  );
}

function resolveEventId(eventIdHeader: string | null, rawBody: string): string {
  const headerId = eventIdHeader?.trim();
  if (headerId) return headerId;
  const hash = crypto
    .createHash("sha256")
    .update(rawBody, "utf8")
    .digest("hex")
    .slice(0, 40);
  return `rzp_${hash}`;
}

export function extractSafePaymentEvent(
  parsed: RazorpayWebhookPayload,
  eventIdHeader: string | null,
  rawBody: string
): SafePaymentEventData {
  const { payment, order } = getEntities(parsed);
  return {
    eventId: resolveEventId(eventIdHeader, rawBody),
    eventType: parsed.event,
    orderId: firstDefined(payment.order_id, order.id),
    paymentId: payment.id ?? null,
    userId: resolveUserId(parsed),
    amountSubunits: firstDefined(payment.amount, order.amount),
    currency: firstDefined(payment.currency, order.currency),
    status: resolveStatus(parsed),
  };
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { code?: unknown }).code === "P2002"
  );
}

export async function recordRazorpayWebhookEvent(
  data: SafePaymentEventData
): Promise<{ duplicate: boolean; eventId: string; status: string }> {
  try {
    await getDb().paymentEvent.create({
      data: {
        provider: "razorpay",
        eventId: data.eventId,
        eventType: data.eventType,
        orderId: data.orderId,
        paymentId: data.paymentId,
        userId: data.userId,
        amountSubunits: data.amountSubunits,
        currency: data.currency,
        status: data.status,
      },
    });
    return { duplicate: false, eventId: data.eventId, status: data.status };
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return { duplicate: true, eventId: data.eventId, status: data.status };
    }
    throw err;
  }
}
