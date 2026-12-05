import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  composeChatAnswer,
  composeCitedAnswer,
  stripUnmappedCitations,
} from "@/lib/ai/composing";
import { generateStudySet } from "@/lib/ai/study-mode";
import type { LabelledSource } from "@/lib/ai/types";
import {
  checkSourceLink,
  coerceVerdict,
  verifyClaimSupport,
  verifySources,
} from "@/lib/ai/verification";

const SAMPLE_SOURCES: LabelledSource[] = [
  {
    title: "Cell Division Textbook",
    authorsOrPublisher: "Nigerian Biology Press",
    year: "2024",
    link: "https://example.edu.ng/mitosis",
    sourceText: "Mitosis divides one cell into two identical daughter cells.",
    label: "Scholarly or official",
  },
  {
    title: "University Lab Guide",
    authorsOrPublisher: "UNILAG Press",
    year: "2025",
    link: "https://example.edu.ng/lab",
    sourceText: "Phases include prophase, metaphase, anaphase, and telophase.",
    label: "News or organisation",
  },
];

describe("F-02 to F-12 server-only Gemini AI modules", () => {
  it("starts every module in src/lib/ai/ with a // PRD header", () => {
    const dir = path.join(process.cwd(), "src", "lib", "ai");
    for (const file of fs.readdirSync(dir)) {
      const firstLine = fs
        .readFileSync(path.join(dir, file), "utf8")
        .split("\n")[0];
      expect(firstLine, `${file} missing // PRD header`).toContain("// PRD");
    }
  });

  it("refuses loopback, private IP addresses, and non-http protocols in link checks", async () => {
    const fetchMock = vi.fn();
    expect(
      await checkSourceLink("http://127.0.0.1/secret", { fetchFn: fetchMock })
    ).toBe(false);
    expect(
      await checkSourceLink("http://192.168.1.5/admin", { fetchFn: fetchMock })
    ).toBe(false);
    expect(
      await checkSourceLink("http://10.0.0.1/internal", { fetchFn: fetchMock })
    ).toBe(false);
    expect(
      await checkSourceLink("file:///etc/passwd", { fetchFn: fetchMock })
    ).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    const okFetch = vi
      .fn()
      .mockResolvedValue(new Response("ok", { status: 200 }));
    expect(
      await checkSourceLink("https://example.edu.ng/mitosis", {
        lookup: async () => ["93.184.216.34"],
        fetchFn: okFetch,
      })
    ).toBe(true);
  });

  it("coerces unexpected claim-support verdicts to 'cannot tell' and flags dead links", async () => {
    expect(coerceVerdict("supports")).toBe("supports");
    expect(coerceVerdict("probably yes")).toBe("cannot tell");
    expect(coerceVerdict(null)).toBe("cannot tell");

    const fakeModel = vi.fn().mockResolvedValue({
      ok: true,
      text: JSON.stringify(["supports", "maybe"]),
      model: "fake-gemini",
    });
    const verdicts = await verifyClaimSupport(
      [
        {
          claim: "Mitosis creates two cells",
          sourceText: "<b>two identical cells</b>",
        },
        { claim: "Mitosis has 4 phases", sourceText: "four phases" },
      ],
      fakeModel
    );
    expect(verdicts).toEqual(["supports", "cannot tell"]);

    const deadFetch = vi
      .fn()
      .mockResolvedValue(new Response("", { status: 404 }));
    const verified = await verifySources(SAMPLE_SOURCES, ["c1", "c2"], {
      lookup: async () => ["93.184.216.34"],
      fetchFn: deadFetch,
      runModel: fakeModel,
    });
    expect(
      verified.every((v) => v.linkOk === false && v.verdict === "cannot tell")
    ).toBe(true);
  });

  it("removes unmapped citations and handles no-source and too-few-sources paths", async () => {
    expect(stripUnmappedCitations("Fact [1] and fake [9].", 2)).toEqual({
      cleaned: "Fact [1] and fake .",
      hadUnmapped: true,
    });

    const fakeModel = vi.fn().mockResolvedValue({
      ok: true,
      text: "Mitosis splits cells [1] and has phases [2] [99].",
      model: "fake-gemini",
    });

    const noReliable = await composeCitedAnswer(
      "What is mitosis?",
      [{ ...SAMPLE_SOURCES[0], label: "Unchecked" }],
      fakeModel
    );
    expect(noReliable.ok).toBe(true);
    if (noReliable.ok) {
      expect(noReliable.noReliableSource).toBe(true);
      expect(fakeModel).not.toHaveBeenCalled();
    }

    const tooFew = await composeCitedAnswer(
      "What is mitosis?",
      SAMPLE_SOURCES,
      fakeModel
    );
    expect(tooFew.ok).toBe(true);
    if (tooFew.ok) {
      expect(tooFew.reliableCount).toBe(2);
      expect(tooFew.hasEnoughSources).toBe(false);
      expect(tooFew.hadUnmappedCitations).toBe(true);
      expect(tooFew.text).not.toContain("[99]");
    }

    const chat = await composeChatAnswer(
      [{ role: "user", text: "Hi" }],
      fakeModel
    );
    expect(chat.ok && chat.sourceChecked === false).toBe(true);
  });

  it("validates study mode answers and rejects replies with a missing answerKey", async () => {
    const validModel = vi.fn().mockResolvedValue({
      ok: true,
      text: JSON.stringify([
        {
          question: "Define GDP.",
          answerKey: "Total value of goods.",
          explanation: "Measured yearly.",
        },
      ]),
      model: "fake-gemini",
    });
    const ok = await generateStudySet("Economics", 1, validModel);
    expect(ok.ok).toBe(true);

    const missingKeyModel = vi.fn().mockResolvedValue({
      ok: true,
      text: JSON.stringify([
        {
          question: "Define GDP.",
          answerKey: "",
          explanation: "Measured yearly.",
        },
      ]),
      model: "fake-gemini",
    });
    const rejected = await generateStudySet("Economics", 1, missingKeyModel);
    expect(rejected).toEqual({ ok: false, reason: "invalid_format" });
  });
});
