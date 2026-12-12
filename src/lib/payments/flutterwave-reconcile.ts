// PRD F-11, EC-12, §4.1 Security
import crypto from "node:crypto";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { logInfo } from "@/lib/logger";

export const FLUTTERWAVE_API_BASE = "https://api.flutterwave.com/v3";
export const RECONCILE_WINDOW_HOURS = 48;
const MAX_PAGES = 20;

const flwTxSchema = z
  .object({
    id: z.union([z.number().int(), z.string().min(1)]),
    tx_ref: z.string().trim().min(1).max(128),
    amount: z.number().nonnegative(),
    currency: z.string().trim().min(3).max(8),
    status: z.string().trim().min(1).max(32),
  })
  .passthrough();

const flwPageSchema = z.object({
  status: z.string(),
  data: z.array(flwTxSchema).default([]),
  meta: z
    .object({
      page_info: z
        .object({
          current_page: z.number().int().optional(),
          total_pages: z.number().int().optional(),
        })
        .optional(),
    })
    .optional(),
});

export interface SafeFlwTransaction {
  paymentId: string;
  orderId: string;
  amountSubunits: number;
  currency: string;
  status: string;
}

export interface ReconciliationFix {
  action: "inserted_missing" | "updated_status";
  paymentId: string;
  orderId: string;
  previousStatus: string | null;
  newStatus: string;
}

export interface ReconciliationSummary {
  checked: number;
  inserted: number;
  updated: number;
  unchanged: number;
  fixes: ReconciliationFix[];
}

export function getFlutterwaveSecretKey(): string | null {
  const key = process.env.FLUTTERWAVE_SECRET_KEY?.trim() ?? "";
  return key ? key : null;
}

export function verifyCronAuthorization(
  authHeader: string | null,
  secret: string
): boolean {
  const provided = authHeader?.trim() ?? "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function formatDateYmd(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function fetchFlutterwavePage(
  secretKey: string,
  fromYmd: string,
  toYmd: string,
  page: number
) {
  const url = `${FLUTTERWAVE_API_BASE}/transactions?from=${fromYmd}&to=${toYmd}&page=${page}`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`flutterwave_http_${res.status}`);
  const parsed = flwPageSchema.safeParse(await res.json());
  if (!parsed.success) throw new Error("flutterwave_invalid_payload");
  return parsed.data;
}

export async function fetchRecentFlutterwaveTransactions(
  secretKey: string,
  windowHours = RECONCILE_WINDOW_HOURS,
  now = new Date()
): Promise<SafeFlwTransaction[]> {
  const from = new Date(now.getTime() - windowHours * 60 * 60 * 1000);
  const fromYmd = formatDateYmd(from);
  const toYmd = formatDateYmd(now);
  const results: SafeFlwTransaction[] = [];

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const body = await fetchFlutterwavePage(secretKey, fromYmd, toYmd, page);
    for (const tx of body.data) {
      results.push({
        paymentId: String(tx.id),
        orderId: tx.tx_ref,
        amountSubunits: Math.round(tx.amount * 100),
        currency: tx.currency.toUpperCase(),
        status: tx.status.toLowerCase(),
      });
    }
    const totalPages = body.meta?.page_info?.total_pages ?? 1;
    if (page >= totalPages) break;
  }
  return results;
}

async function insertMissingTransaction(
  tx: SafeFlwTransaction
): Promise<ReconciliationFix> {
  await getDb().paymentEvent.create({
    data: {
      provider: "flutterwave",
      eventId: `flw_reconcile_${tx.paymentId}`,
      eventType: "reconciliation.missing",
      orderId: tx.orderId,
      paymentId: tx.paymentId,
      amountSubunits: tx.amountSubunits,
      currency: tx.currency,
      status: tx.status,
    },
  });
  const fix: ReconciliationFix = {
    action: "inserted_missing",
    paymentId: tx.paymentId,
    orderId: tx.orderId,
    previousStatus: null,
    newStatus: tx.status,
  };
  logInfo("payment.reconcile.fix", { ...fix });
  return fix;
}

async function reconcileSingleTransaction(
  tx: SafeFlwTransaction
): Promise<ReconciliationFix | null> {
  const db = getDb();
  const existing = await db.paymentEvent.findFirst({
    where: {
      provider: "flutterwave",
      OR: [{ paymentId: tx.paymentId }, { orderId: tx.orderId }],
    },
    select: { id: true, status: true },
  });

  if (!existing) return insertMissingTransaction(tx);
  if (existing.status.toLowerCase() === tx.status) return null;

  await db.paymentEvent.update({
    where: { id: existing.id },
    data: { status: tx.status, paymentId: tx.paymentId },
  });
  const fix: ReconciliationFix = {
    action: "updated_status",
    paymentId: tx.paymentId,
    orderId: tx.orderId,
    previousStatus: existing.status,
    newStatus: tx.status,
  };
  logInfo("payment.reconcile.fix", { ...fix });
  return fix;
}

export async function reconcileFlutterwaveTransactions(
  secretKey: string,
  windowHours = RECONCILE_WINDOW_HOURS,
  now = new Date()
): Promise<ReconciliationSummary> {
  const txs = await fetchRecentFlutterwaveTransactions(
    secretKey,
    windowHours,
    now
  );
  const summary: ReconciliationSummary = {
    checked: txs.length,
    inserted: 0,
    updated: 0,
    unchanged: 0,
    fixes: [],
  };

  for (const tx of txs) {
    const fix = await reconcileSingleTransaction(tx);
    if (!fix) {
      summary.unchanged += 1;
    } else if (fix.action === "inserted_missing") {
      summary.inserted += 1;
      summary.fixes.push(fix);
    } else {
      summary.updated += 1;
      summary.fixes.push(fix);
    }
  }

  logInfo("payment.reconcile.complete", {
    provider: "flutterwave",
    checked: summary.checked,
    inserted: summary.inserted,
    updated: summary.updated,
    unchanged: summary.unchanged,
  });
  return summary;
}
