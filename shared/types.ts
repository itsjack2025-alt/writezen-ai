// Shared types between web app and extension

export type RephraseMode = "standard" | "formal" | "casual" | "creative" | "concise";

export type EmailTone = "professional" | "friendly" | "concise" | "detailed";

export interface RephraseRequest {
  text: string;
  mode: RephraseMode;
}

export interface RephraseResponse {
  original: string;
  rephrased: string;
  mode: RephraseMode;
  demo?: boolean;
}

export interface GrammarMatch {
  message: string;
  offset: number;
  length: number;
  replacements: { value: string }[];
  rule: {
    id: string;
    description: string;
    category: { name: string };
  };
}

export interface GrammarResponse {
  matches: GrammarMatch[];
  language?: object;
  software?: object;
}

export interface EmailReplyRequest {
  text: string;
  mode: EmailTone;
}

export interface EmailReplyResponse {
  reply: string;
  mode: EmailTone;
  demo?: boolean;
}
