// PRD F-08
import { sanitizeChatText } from "@/lib/ai/format";
import { MAX_TITLE_CHARS } from "@/lib/chat-schemas";
import { getDb } from "@/lib/db";

export interface ConversationSummary {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
}

export interface PersistedMessage {
  id: string;
  role: "user" | "model";
  text: string;
  provider: "gemini" | "deepseek" | null;
  tier: "easy" | "complex" | null;
  sourceChecked: boolean;
  createdAt: string;
}

export interface ConversationDetail extends ConversationSummary {
  messages: PersistedMessage[];
}

export interface AssistantTurnMeta {
  conversationId: string;
  provider: "gemini" | "deepseek";
  tier?: "easy" | "complex";
  sourceChecked?: boolean;
}

export function deriveConversationTitle(firstPrompt: string): string {
  const collapsed = firstPrompt.replace(/\s+/g, " ").trim();
  if (!collapsed) return "New chat";
  return collapsed.length <= MAX_TITLE_CHARS
    ? collapsed
    : `${collapsed.slice(0, MAX_TITLE_CHARS - 3).trimEnd()}...`;
}

export async function createOrAppendUserTurn(params: {
  userId: string;
  conversationId?: string;
  userText: string;
}): Promise<string | null> {
  const db = getDb();
  const { userId, conversationId, userText } = params;
  if (conversationId) {
    const existing = await db.conversation.findFirst({
      where: { id: conversationId, userId },
      select: { id: true },
    });
    if (!existing) return null;
    await db.$transaction([
      db.chatMessage.create({
        data: { conversationId, role: "user", text: userText },
      }),
      db.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      }),
    ]);
    return conversationId;
  }

  const created = await db.conversation.create({
    data: {
      userId,
      title: deriveConversationTitle(userText),
      messages: { create: { role: "user", text: userText } },
    },
    select: { id: true },
  });
  return created.id;
}

export async function saveAssistantTurn(
  meta: AssistantTurnMeta,
  text: string
): Promise<void> {
  const clean = text.trim();
  if (!clean) return;
  const db = getDb();
  await db.$transaction([
    db.chatMessage.create({
      data: {
        conversationId: meta.conversationId,
        role: "model",
        text: clean,
        provider: meta.provider,
        tier: meta.tier ?? null,
        sourceChecked: meta.sourceChecked ?? false,
      },
    }),
    db.conversation.update({
      where: { id: meta.conversationId },
      data: { updatedAt: new Date() },
    }),
  ]);
}

export function createPersistedSanitizedStream(
  firstValue: string,
  gen: AsyncGenerator<string>,
  meta: AssistantTurnMeta
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = firstValue;
      let fullSanitized = "";
      const emit = (raw: string) => {
        const sanitized = sanitizeChatText(raw);
        fullSanitized += sanitized;
        controller.enqueue(encoder.encode(sanitized));
      };
      const flushLines = () => {
        const idx = buffer.lastIndexOf("\n");
        if (idx === -1) return;
        emit(buffer.slice(0, idx + 1));
        buffer = buffer.slice(idx + 1);
      };
      try {
        flushLines();
        for await (const chunk of gen) {
          buffer += chunk;
          flushLines();
        }
        if (buffer) emit(buffer);
        await saveAssistantTurn(meta, fullSanitized).catch(() => undefined);
        controller.close();
      } catch {
        controller.close();
      }
    },
  });
}

export async function listConversations(
  userId: string,
  query?: string
): Promise<ConversationSummary[]> {
  const q = query?.trim();
  const rows = await getDb().conversation.findMany({
    where: {
      userId,
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
    select: { id: true, title: true, createdAt: true, updatedAt: true },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function getConversationWithMessages(
  userId: string,
  conversationId: string
): Promise<ConversationDetail | null> {
  const conv = await getDb().conversation.findFirst({
    where: { id: conversationId, userId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!conv) return null;
  return {
    id: conv.id,
    title: conv.title,
    createdAt: conv.createdAt.toISOString(),
    updatedAt: conv.updatedAt.toISOString(),
    messages: conv.messages.map((m) => ({
      id: m.id,
      role: m.role === "model" ? "model" : "user",
      text: m.text,
      provider:
        m.provider === "gemini" || m.provider === "deepseek"
          ? m.provider
          : null,
      tier: m.tier === "easy" || m.tier === "complex" ? m.tier : null,
      sourceChecked: m.sourceChecked,
      createdAt: m.createdAt.toISOString(),
    })),
  };
}

export async function renameConversation(
  userId: string,
  conversationId: string,
  title: string
): Promise<ConversationSummary | null> {
  const db = getDb();
  const updated = await db.conversation.updateMany({
    where: { id: conversationId, userId },
    data: { title: title.trim() },
  });
  if (updated.count === 0) return null;
  const row = await db.conversation.findUnique({
    where: { id: conversationId },
    select: { id: true, title: true, createdAt: true, updatedAt: true },
  });
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function deleteConversation(
  userId: string,
  conversationId: string
): Promise<boolean> {
  const res = await getDb().conversation.deleteMany({
    where: { id: conversationId, userId },
  });
  return res.count > 0;
}
