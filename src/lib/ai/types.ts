// PRD F-02, F-03, F-04, F-05, F-06, F-12

export type SourceLabel =
  "Scholarly or official" | "News or organisation" | "Unchecked" | "Your notes";

export interface SourceRecord {
  title: string;
  authorsOrPublisher: string;
  year: string;
  link: string;
  doi?: string;
  sourceText?: string;
}

export interface LabelledSource extends SourceRecord {
  label: SourceLabel;
}

export type ClaimVerdict = "supports" | "does not support" | "cannot tell";

export interface VerifiedSource extends LabelledSource {
  linkOk: boolean;
  verdict: ClaimVerdict;
}

export interface StudyQuestion {
  question: string;
  answerKey: string;
  explanation: string;
}

export type StudySetResult =
  | { ok: true; questions: StudyQuestion[]; model: string }
  | {
      ok: false;
      reason: "unconfigured" | "provider_error" | "invalid_format";
    };
