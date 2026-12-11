import fs from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import {
  createOrAppendUserTurn,
  deleteConversation,
  deriveConversationTitle,
  getConversationWithMessages,
  listConversations,
  renameConversation,
  saveAssistantTurn,
} from "@/lib/chat-history";
import { getDb } from "@/lib/db";

if (fs.existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

const createdUserIds: string[] = [];

async function makeTestUser(tag: string) {
  const user = await getDb().user.create({
    data: {
      contact: `f08-${tag}-${Date.now()}-${Math.random().toString(36).slice(2)}@uni.ng`,
      contactType: "email",
      isAdultConfirmed: true,
      termsAcceptedAt: new Date(),
    },
  });
  createdUserIds.push(user.id);
  return user;
}

describe("F-08 PostgreSQL chat persistence and history", () => {
  afterEach(async () => {
    if (createdUserIds.length > 0) {
      await getDb().user.deleteMany({
        where: { id: { in: createdUserIds.splice(0) } },
      });
    }
  });

  it("derives clean titles and persists multi-turn chats with provider metadata", async () => {
    expect(deriveConversationTitle("  What is   osmosis?\n")).toBe(
      "What is osmosis?"
    );
    expect(deriveConversationTitle("a".repeat(120)).length).toBe(80);

    const user = await makeTestUser("owner");
    const convId = await createOrAppendUserTurn({
      userId: user.id,
      userText: "Explain supply and demand.",
    });
    expect(convId).toBeTruthy();

    await saveAssistantTurn(
      { conversationId: convId!, provider: "gemini", tier: "easy" },
      "Supply and demand set market prices."
    );
    const sameId = await createOrAppendUserTurn({
      userId: user.id,
      conversationId: convId!,
      userText: "Now derive the equilibrium equation.",
    });
    expect(sameId).toBe(convId);

    await saveAssistantTurn(
      { conversationId: convId!, provider: "deepseek", tier: "complex" },
      "Set Qd equal to Qs and solve for P."
    );

    const started = Date.now();
    const detail = await getConversationWithMessages(user.id, convId!);
    const elapsedMs = Date.now() - started;

    expect(elapsedMs).toBeLessThan(2_000);
    expect(detail?.title).toBe("Explain supply and demand.");
    expect(detail?.messages).toHaveLength(4);
    expect(detail?.messages[0]).toMatchObject({
      role: "user",
      text: "Explain supply and demand.",
    });
    expect(detail?.messages[1]).toMatchObject({
      role: "model",
      provider: "gemini",
      tier: "easy",
    });
    expect(detail?.messages[3]).toMatchObject({
      role: "model",
      provider: "deepseek",
      tier: "complex",
    });
  });

  it("supports search, rename, delete cascade, and strict user ownership isolation", async () => {
    const alice = await makeTestUser("alice");
    const bob = await makeTestUser("bob");

    const convId = await createOrAppendUserTurn({
      userId: alice.id,
      userText: "Nigerian constitutional law overview",
    });
    await saveAssistantTurn(
      { conversationId: convId!, provider: "deepseek", tier: "complex" },
      "The 1999 Constitution is supreme."
    );

    expect(await getConversationWithMessages(bob.id, convId!)).toBeNull();
    expect(
      await createOrAppendUserTurn({
        userId: bob.id,
        conversationId: convId!,
        userText: "Hijack attempt",
      })
    ).toBeNull();
    expect(await renameConversation(bob.id, convId!, "Hacked")).toBeNull();
    expect(await deleteConversation(bob.id, convId!)).toBe(false);

    const renamed = await renameConversation(
      alice.id,
      convId!,
      "LAW 201 Notes"
    );
    expect(renamed?.title).toBe("LAW 201 Notes");

    const found = await listConversations(alice.id, "law 201");
    expect(found).toHaveLength(1);
    expect(found[0].id).toBe(convId);

    const deleted = await deleteConversation(alice.id, convId!);
    expect(deleted).toBe(true);
    expect(await listConversations(alice.id, "law 201")).toHaveLength(0);
    const remainingMsgs = await getDb().chatMessage.count({
      where: { conversationId: convId! },
    });
    expect(remainingMsgs).toBe(0);
  });
});
