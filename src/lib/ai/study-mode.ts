// PRD F-12
import { z } from "zod";
import { generateChatReply } from "./gemini";
import type { ModelRunner } from "./composing";
import type { StudySetResult } from "./types";

const studyQuestionSchema = z.object({
  question: z.string().trim().min(1),
  answerKey: z.string().trim().min(1),
  explanation: z.string().trim().min(1),
});

const studySetSchema = z.array(studyQuestionSchema).min(1);

export async function generateStudySet(
  topic: string,
  count: number,
  runModel: ModelRunner = generateChatReply
): Promise<StudySetResult> {
  const safeCount = Math.min(Math.max(1, Math.floor(count)), 20);
  const systemInstruction = [
    "You create exam practice questions for Nigerian university students in standard English.",
    'Return ONLY a JSON array of objects with non-empty "question", "answerKey", and "explanation" fields.',
  ].join("\n");

  const res = await runModel({
    systemInstruction,
    messages: [
      {
        role: "user",
        text: `Generate ${safeCount} practice questions about: ${topic.trim()}`,
      },
    ],
  });
  if (!res.ok) return res;

  try {
    const cleaned = res.text.replace(/^```json\s*|\s*```$/g, "").trim();
    const parsed = studySetSchema.safeParse(JSON.parse(cleaned));
    if (!parsed.success) return { ok: false, reason: "invalid_format" };
    return { ok: true, questions: parsed.data, model: res.model };
  } catch {
    return { ok: false, reason: "invalid_format" };
  }
}
