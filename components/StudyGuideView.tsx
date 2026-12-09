"use client";

import { useState } from "react";
import { IconExternalLink, IconSearch } from "@tabler/icons-react";
import {
  EXAM_LEVEL_META,
  PASSING_GRADE_PERCENT,
  RELIABLE_SOURCES,
} from "@/lib/sources";

interface GuideSection {
  id: string;
  category:
    | "Exam Structure"
    | "1987 Constitution"
    | "R.A. No. 6713"
    | "Clerical Rules";
  title: string;
  summary: string;
  points: string[];
  source: string;
}

const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: "structure",
    category: "Exam Structure",
    title: "CSC-PPT Item Counts, Time Limits, and Passing Score",
    summary:
      "Both exam levels require a minimum rating of 80.00% on the scored items. The 20-item EDQ is not scored.",
    points: [
      `Professional: ${EXAM_LEVEL_META.professional.officialItems} scored items + ${EXAM_LEVEL_META.professional.edqItems} EDQ (${EXAM_LEVEL_META.professional.timeLimitLabel}). Covers Verbal, Numerical, Analytical, and General Information.`,
      `Subprofessional: ${EXAM_LEVEL_META.subprofessional.officialItems} scored items + ${EXAM_LEVEL_META.subprofessional.edqItems} EDQ (${EXAM_LEVEL_META.subprofessional.timeLimitLabel}). Covers Verbal, Numerical, Clerical, and General Information.`,
      `Passing Grade: ${PASSING_GRADE_PERCENT.toFixed(2)}% overall rating.`,
    ],
    source: "Civil Service Commission (csc.gov.ph)",
  },
  {
    id: "const-bill",
    category: "1987 Constitution",
    title: "Article II and Article III (Bill of Rights)",
    summary:
      "Core constitutional principles and citizen rights tested in General Information.",
    points: [
      "Art. II, Sec. 1: The Philippines is a democratic and republican State. Sovereignty resides in the people.",
      "Art. III, Sec. 1: Due process of law and equal protection of the laws.",
      "Art. III, Sec. 2: A judge must personally determine probable cause before issuing a search warrant or warrant of arrest.",
      "Art. III, Sec. 15: The writ of habeas corpus cannot be suspended except during invasion or rebellion when public safety requires it.",
      "Art. IX-B, Sec. 1: The Civil Service Commission has one Chairman and two Commissioners.",
      "Art. XIII, Sec. 17 to 18: The Commission on Human Rights investigates human rights violations involving civil and political rights.",
    ],
    source: "1987 Philippine Constitution (Official Gazette)",
  },
  {
    id: "ra-6713-norms",
    category: "R.A. No. 6713",
    title: "Section 4: Eight Norms of Conduct",
    summary:
      "Public officials and employees must obey these eight standards during official duty.",
    points: [
      "1. Commitment to Public Interest: Put public interest above personal interest.",
      "2. Professionalism: Perform duties with excellence, intelligence, and skill.",
      "3. Justness and Sincerity: Remain true to the people and avoid discrimination.",
      "4. Political Neutrality: Serve all citizens without regard to party affiliation.",
      "5. Responsiveness to the Public: Provide prompt, courteous, and adequate service.",
      "6. Nationalism and Patriotism: Stay loyal to the Republic and promote local goods.",
      "7. Commitment to Democracy: Defend the Constitution and democratic institutions.",
      "8. Simple Living: Lead a modest life appropriate to position and income.",
    ],
    source: "Republic Act No. 6713, Sec. 4",
  },
  {
    id: "ra-6713-deadlines",
    category: "R.A. No. 6713",
    title: "Sections 5 and 8: Timelines and SALN Filing",
    summary:
      "Statutory deadlines and document rules under the Code of Conduct and Ethical Standards.",
    points: [
      "15 Working Days (Sec. 5a): Reply to letters and public communications within 15 working days from receipt.",
      "3 Signatories (Sec. 5b): Official documents must contain not more than three signatories as far as practicable.",
      "45 Working Days (Sec. 5c): Submit annual performance reports within 45 working days from the end of the year.",
      "SALN Filing (Sec. 8): File within 30 days after assumption of office, on or before April 30 each year, and within 30 days after separation.",
    ],
    source: "Republic Act No. 6713, Sec. 5 and Sec. 8",
  },
  {
    id: "clerical-filing",
    category: "Clerical Rules",
    title: "Alphabetical Filing and Office Spelling",
    summary:
      "Indexing and spelling rules for the Subprofessional Clerical Ability subtest.",
    points: [
      "Personal Names: Index by Surname, First Name, Middle Name or Initial (Cruz, Juan Santos).",
      "Prefixes: Alphabetize surname prefixes such as De, Del, Dela, San, Mac, and Mc letter by letter.",
      "Nothing Before Something: Shorter names come before longer names with the same leading letters (Cruz before Cruzado).",
      "Spelling Traps: Questionnaire (double n), Maintenance (-tenance), Personnel (staff, double n) vs Personal (private).",
    ],
    source: "CSC Clerical Ability Coverage",
  },
];

export function StudyGuideView() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = [
    "All",
    "Exam Structure",
    "1987 Constitution",
    "R.A. No. 6713",
    "Clerical Rules",
  ];

  const filtered = GUIDE_SECTIONS.filter((sec) => {
    const matchesCat =
      activeCategory === "All" || sec.category === activeCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      sec.title.toLowerCase().includes(q) ||
      sec.summary.toLowerCase().includes(q) ||
      sec.points.some((p) => p.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <header className="border-b border-rule pb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
          Study Guide and Coverage
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Read key rules from the CSC guidelines, 1987 Philippine Constitution,
          and R.A. No. 6713.
        </p>
      </header>

      <div className="mt-6 space-y-3">
        <div className="relative">
          <IconSearch
            size={16}
            stroke={1.75}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes: SALN, 15 working days, habeas corpus, filing"
            aria-label="Search study guide notes"
            className="min-h-10 w-full rounded-md border border-rule bg-sheet py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={`min-h-8 rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? "border-cobalt bg-cobalt-tint text-cobalt"
                  : "border-rule bg-sheet text-ink-muted hover:border-rule-strong hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-md border border-rule bg-sheet p-6 text-center text-sm text-ink-muted">
            No notes match your search.
          </div>
        ) : (
          filtered.map((sec) => (
            <article
              key={sec.id}
              className="rounded-md border border-rule bg-sheet p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-ink">
                  {sec.title}
                </h2>
                <span className="rounded border border-rule bg-ledger px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                  {sec.category}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {sec.summary}
              </p>
              <ul className="mt-3 space-y-1.5 border-t border-rule pt-3 text-sm text-ink">
                {sec.points.map((pt, i) => (
                  <li key={i} className="leading-relaxed">
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-3 text-xs text-ink-subtle">
                Source: {sec.source}
              </div>
            </article>
          ))
        )}
      </div>

      <section className="mt-10 border-t border-rule pt-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Official Reference Sources
        </h2>
        <div className="mt-3 divide-y divide-rule rounded-md border border-rule bg-sheet">
          {RELIABLE_SOURCES.map((src) => (
            <div
              key={src.id}
              className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="text-sm font-medium text-ink">{src.title}</div>
                <div className="mt-0.5 text-xs text-ink-subtle">
                  {src.publisher}: {src.scope}
                </div>
              </div>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-cobalt hover:underline"
              >
                <span>Open</span>
                <IconExternalLink size={13} stroke={1.75} />
              </a>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
