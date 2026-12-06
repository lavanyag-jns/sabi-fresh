import { dashboardContent } from "@/content/dashboard";

export type ChatMode = "auto" | "gemini" | "deepseek";
export type AnsweredProvider = "gemini" | "deepseek";
export type RouteTier = "easy" | "complex";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  sourceChecked?: boolean;
  provider?: AnsweredProvider;
  tier?: RouteTier;
}

export interface StreamMeta {
  provider?: AnsweredProvider;
  tier?: RouteTier;
}

export const MODE_ENDPOINTS: Record<ChatMode, string> = {
  auto: "/api/chat/auto",
  gemini: "/api/chat",
  deepseek: "/api/chat/deepseek",
};

function parseStreamMeta(res: Response, mode: ChatMode): StreamMeta {
  const hdrProvider = res.headers.get("X-Sabi-Provider");
  const hdrTier = res.headers.get("X-Sabi-Route-Tier");
  const provider: AnsweredProvider | undefined =
    hdrProvider === "gemini" || hdrProvider === "deepseek"
      ? hdrProvider
      : mode === "auto"
        ? undefined
        : mode;
  const tier: RouteTier | undefined =
    hdrTier === "easy" || hdrTier === "complex" ? hdrTier : undefined;
  return { provider, tier };
}

export async function readStreamedChat(
  mode: ChatMode,
  messages: ChatMessage[],
  onChunk: (accumulated: string, meta: StreamMeta) => void
): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  try {
    const res = await fetch(MODE_ENDPOINTS[mode], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: messages.map(({ role, text }) => ({ role, text })),
      }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: data.error ?? dashboardContent.providerError };
    }
    const meta = parseStreamMeta(res, mode);
    if (!res.body) {
      const text = await res.text();
      onChunk(text, meta);
      return { ok: true, text };
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let acc = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      acc += decoder.decode(value, { stream: true });
      onChunk(acc, meta);
    }
    acc += decoder.decode();
    onChunk(acc, meta);
    return { ok: true, text: acc };
  } catch {
    return { ok: false, error: dashboardContent.providerError };
  }
}
