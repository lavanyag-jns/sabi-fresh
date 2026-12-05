// PRD F-02
import { z } from "zod";

export const MAX_CHAT_TURNS = 30;
export const MAX_MESSAGE_CHARS = 4_000;

export const chatTurnSchema = z.object({
  role: z.enum(["user", "model"]),
  text: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
});

export const chatRequestSchema = z
  .object({
    messages: z.array(chatTurnSchema).min(1).max(MAX_CHAT_TURNS),
  })
  .refine((data) => data.messages[data.messages.length - 1]?.role === "user", {
    message: "Last message must come from the user.",
  });

export type ChatRequestBody = z.infer<typeof chatRequestSchema>;
