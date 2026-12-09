import type { ExamLevel, ReliableSource, Subject } from "./types";

export const PASSING_GRADE_PERCENT = 80;

export const EXAM_LEVEL_META: Record<
  ExamLevel,
  {
    label: string;
    officialItems: number;
    edqItems: number;
    timeLimitLabel: string;
    eligibility: string;
    subjects: Subject[];
  }
> = {
  professional: {
    label: "Professional",
    officialItems: 150,
    edqItems: 20,
    timeLimitLabel: "3 hrs 10 mins",
    eligibility: "First- and Second-Level non-board government positions",
    subjects: ["verbal", "numerical", "analytical", "general-info"],
  },
  subprofessional: {
    label: "Subprofessional",
    officialItems: 145,
    edqItems: 20,
    timeLimitLabel: "2 hrs 40 mins",
    eligibility: "First-Level clerical, trade, and custodial government positions",
    subjects: ["verbal", "numerical", "clerical", "general-info"],
  },
};

export const SUBJECT_META: Record<
  Subject,
  { label: string; shortLabel: string; description: string }
> = {
  verbal: {
    label: "Verbal Ability",
    shortLabel: "Verbal",
    description:
      "Vocabulary, grammar and correct usage, paragraph organization, and reading comprehension.",
  },
  numerical: {
    label: "Numerical Ability",
    shortLabel: "Numerical",
    description:
      "Basic operations, number series, percentages, ratios, and worded math problems.",
  },
  analytical: {
    label: "Analytical Ability",
    shortLabel: "Analytical",
    description:
      "Word analogy, logical reasoning, identifying assumptions, and data interpretation.",
  },
  clerical: {
    label: "Clerical Ability",
    shortLabel: "Clerical",
    description:
      "Alphabetical filing rules, office spelling, and standard correspondence conventions.",
  },
  "general-info": {
    label: "General Information",
    shortLabel: "Gen. Info",
    description:
      "1987 Philippine Constitution, R.A. 6713, peace and human rights, and environment.",
  },
};

export const RELIABLE_SOURCES: ReliableSource[] = [
  {
    id: "csc-coverage",
    title: "Career Service Examination (CSE-PPT) Official Scope & Guidelines",
    publisher: "Civil Service Commission (CSC) Philippines",
    scope:
      "Official subtest coverage, 80.00 passing rating, item counts (150 Prof / 145 Subprof scored + 20 EDQ), and time limits.",
    url: "https://www.csc.gov.ph",
  },
  {
    id: "const-1987",
    title: "The 1987 Constitution of the Republic of the Philippines",
    publisher: "Official Gazette of the Republic of the Philippines",
    scope:
      "Article II (State Policies), Article III (Bill of Rights), Article VI (Legislative), Article IX-B (Civil Service Commission), and Article XIII (Human Rights).",
    url: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "ra-6713",
    title:
      "Republic Act No. 6713: Code of Conduct and Ethical Standards for Public Officials and Employees",
    publisher: "Official Gazette / Office of the Ombudsman",
    scope:
      "Section 4 (Eight Norms of Conduct), Section 5 (15-working-day response & 45-working-day report rules), and Section 8 (SALN filing deadlines).",
    url: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "ra-9003",
    title: "Republic Act No. 9003: Ecological Solid Waste Management Act of 2000",
    publisher: "Official Gazette / DENR",
    scope:
      "Environmental management and protection principles tested under General Information.",
    url: "https://www.officialgazette.gov.ph/2001/01/26/republic-act-no-9003/",
  },
];
