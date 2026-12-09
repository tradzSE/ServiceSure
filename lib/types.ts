export type ExamLevel = "professional" | "subprofessional";

export type Subject =
  | "verbal"
  | "numerical"
  | "analytical"
  | "clerical"
  | "general-info";

export type ExamMode = "study" | "timed";

export interface Question {
  id: string;
  levels: ExamLevel[];
  subject: Subject;
  topic: string;
  prompt: string;
  options: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  source: string;
  sourceUrl?: string;
}

export interface ReliableSource {
  id: string;
  title: string;
  publisher: string;
  scope: string;
  url: string;
}

export interface ExamConfig {
  level: ExamLevel;
  mode: ExamMode;
  subject: Subject | "all";
  questionCount: number;
}
