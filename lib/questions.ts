import type { Question } from "./types";

export const QUESTION_BANK: Question[] = [
  // =========================================================================
  // GENERAL INFORMATION (10 items: Professional and Subprofessional)
  // =========================================================================
  {
    id: "gi-01",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Preamble & Art. II",
    prompt:
      "Under Article II, Section 1 of the 1987 Philippine Constitution, sovereignty resides in the people and all government authority emanates from them. What kind of state does this provision declare the Philippines to be?",
    options: [
      "A federal and parliamentary state",
      "A democratic and republican state",
      "A unitary and presidential commonwealth",
      "A constitutional monarchy",
    ],
    correctIndex: 1,
    explanation:
      "Article II, Section 1 states verbatim: 'The Philippines is a democratic and republican State. Sovereignty resides in the people and all government authority emanates from them.'",
    source: "1987 Philippine Constitution, Art. II, Sec. 1",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-02",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. III (Bill of Rights)",
    prompt:
      "Which constitutional writ shall NOT be suspended except in cases of invasion or rebellion, when the public safety requires it?",
    options: [
      "Writ of Amparo",
      "Writ of Kalikasan",
      "Privilege of the writ of habeas corpus",
      "Writ of Mandamus",
    ],
    correctIndex: 2,
    explanation:
      "Article III, Section 15 of the 1987 Constitution provides that the privilege of the writ of habeas corpus shall not be suspended except in cases of invasion or rebellion, when the public safety requires it.",
    source: "1987 Philippine Constitution, Art. III, Sec. 15",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-03",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. III (Bill of Rights)",
    prompt:
      "Under Article III, Section 2 of the 1987 Constitution, a search warrant or warrant of arrest may only be issued upon probable cause to be determined personally by whom?",
    options: [
      "The Chief of Police",
      "The Public Prosecutor",
      "The Judge",
      "The Barangay Captain",
    ],
    correctIndex: 2,
    explanation:
      "Article III, Section 2 mandates that probable cause must be determined personally by the judge after examination under oath or affirmation of the complainant and the witnesses they may produce.",
    source: "1987 Philippine Constitution, Art. III, Sec. 2",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-04",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. IX-B (Civil Service)",
    prompt:
      "According to Article IX-B, Section 1 of the 1987 Constitution, the Civil Service Commission is composed of a Chairman and how many Commissioners?",
    options: [
      "Two (2) Commissioners",
      "Three (3) Commissioners",
      "Four (4) Commissioners",
      "Five (5) Commissioners",
    ],
    correctIndex: 0,
    explanation:
      "Article IX-B, Section 1(2) states that the Civil Service Commission shall be composed of a Chairman and two Commissioners, who serve a term of seven years without reappointment.",
    source: "1987 Philippine Constitution, Art. IX-B, Sec. 1",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-05",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · Sec. 4 (Norms of Conduct)",
    prompt:
      "Under Section 4 of R.A. No. 6713, which norm of conduct requires public officials and employees to provide service to everyone without unfair discrimination and regardless of party affiliation or preference?",
    options: [
      "Commitment to Public Interest",
      "Political Neutrality",
      "Simple Living",
      "Nationalism and Patriotism",
    ],
    correctIndex: 1,
    explanation:
      "Section 4(d) defines Political Neutrality as providing service to everyone without unfair discrimination and regardless of party affiliation or preference.",
    source: "Republic Act No. 6713, Sec. 4(d)",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-06",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · Sec. 5 (Duties of Public Officials)",
    prompt:
      "Under Section 5(a) of R.A. No. 6713, within how many working days from receipt must public officials and employees respond to letters, telegrams, or other means of communications sent by the public?",
    options: [
      "Within five (5) working days",
      "Within ten (10) working days",
      "Within fifteen (15) working days",
      "Within thirty (30) working days",
    ],
    correctIndex: 2,
    explanation:
      "Section 5(a) requires all public officials and employees to respond to letters, telegrams, or other means of communications sent by the public within fifteen (15) working days from receipt thereof.",
    source: "Republic Act No. 6713, Sec. 5(a)",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-07",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · Sec. 5 (Processing Documents)",
    prompt:
      "Under Section 5(b) of R.A. No. 6713, all official papers and documents must be processed and completed within a reasonable time and shall contain, as far as practicable, not more than how many signatories?",
    options: [
      "Two (2) signatories",
      "Three (3) signatories",
      "Four (4) signatories",
      "Five (5) signatories",
    ],
    correctIndex: 1,
    explanation:
      "Section 5(b) states that all official papers and documents must be processed and completed within a reasonable time and shall contain, as far as practicable, not more than three (3) signatories therein.",
    source: "Republic Act No. 6713, Sec. 5(b)",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-08",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · Sec. 8 (SALN)",
    prompt:
      "When must a public official or employee file their annual Statement of Assets, Liabilities, and Net Worth (SALN) under Section 8 of R.A. No. 6713?",
    options: [
      "On or before March 15 of every year",
      "On or before April 15 of every year",
      "On or before April 30 of every year",
      "On or before June 30 of every year",
    ],
    correctIndex: 2,
    explanation:
      "Section 8(A) requires filing the SALN: (a) within 30 days after assumption of office; (b) on or before April 30 of every year thereafter; and (c) within 30 days after separation from the service.",
    source: "Republic Act No. 6713, Sec. 8(A)",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-09",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "Environment Management · R.A. No. 9003",
    prompt:
      "Under R.A. No. 9003 (Ecological Solid Waste Management Act of 2000), at which level is the segregation and collection of biodegradable, compostable, and reusable solid wastes primarily conducted?",
    options: [
      "Regional level",
      "Provincial level",
      "Barangay level",
      "National level",
    ],
    correctIndex: 2,
    explanation:
      "Section 10 of R.A. No. 9003 mandates that segregation and collection of solid waste shall be conducted at the barangay level specifically for biodegradable, compostable, and reusable wastes.",
    source: "Republic Act No. 9003, Sec. 10",
    sourceUrl: "https://www.officialgazette.gov.ph/2001/01/26/republic-act-no-9003/",
  },
  {
    id: "gi-10",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "Peace & Human Rights · 1987 Constitution Art. XIII",
    prompt:
      "Which independent office created under Article XIII, Section 17 of the 1987 Constitution is mandated to investigate, on its own or on complaint by any party, all forms of human rights violations involving civil and political rights?",
    options: [
      "Office of the Ombudsman",
      "Commission on Human Rights",
      "Public Attorney's Office",
      "Department of Justice",
    ],
    correctIndex: 1,
    explanation:
      "Article XIII, Section 17 creates the independent Commission on Human Rights (CHR), and Section 18 empowers it to investigate all forms of human rights violations involving civil and political rights.",
    source: "1987 Philippine Constitution, Art. XIII, Sec. 17–18",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },

  // =========================================================================
  // VERBAL ABILITY (10 items: Professional and Subprofessional)
  // =========================================================================
  {
    id: "va-01",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Vocabulary · Context Clues",
    prompt:
      "Choose the word or phrase closest in meaning to the capitalized word: \"The clerk's METICULOUS attention to detail prevented major errors in the audit report.\"",
    options: [
      "Careless and rushed",
      "Thorough and precise",
      "Hasty and incomplete",
      "Skeptical and hesitant",
    ],
    correctIndex: 1,
    explanation:
      "'Meticulous' means showing great attention to detail; very careful and precise. 'Thorough and precise' is the accurate synonym.",
    source: "CSC Verbal Ability Coverage · Vocabulary",
  },
  {
    id: "va-02",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Vocabulary · Context Clues",
    prompt:
      "Choose the best antonym for the capitalized word: \"The agency issued an EXPLICIT directive regarding the submission of travel liquidations.\"",
    options: [
      "Clear",
      "Vague",
      "Written",
      "Mandatory",
    ],
    correctIndex: 1,
    explanation:
      "'Explicit' means stated clearly and in detail, leaving no room for confusion. Its opposite is 'vague' (uncertain, indefinite, or unclear).",
    source: "CSC Verbal Ability Coverage · Vocabulary",
  },
  {
    id: "va-03",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Grammar · Subject-Verb Agreement",
    prompt:
      "Select the sentence that is grammatically correct.",
    options: [
      "Neither the division chief nor the staff members was informed of the schedule.",
      "Neither the division chief nor the staff members were informed of the schedule.",
      "Neither the staff members nor the division chief were informed of the schedule.",
      "Neither the division chief or the staff members were informed of the schedule.",
    ],
    correctIndex: 1,
    explanation:
      "With 'neither... nor', the verb agrees with the subject closer to it. In option B, 'staff members' is plural and closer to the verb, so 'were' is correct.",
    source: "CSC Verbal Ability Coverage · Grammar & Correct Usage",
  },
  {
    id: "va-04",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Grammar · Prepositions & Usage",
    prompt:
      "Complete the sentence: \"All applicants must comply _____ the documentary requirements before the deadline.\"",
    options: [
      "to",
      "on",
      "with",
      "for",
    ],
    correctIndex: 2,
    explanation:
      "The standard idiomatic verb-preposition collocation in English is 'comply with' (to act in accordance with a rule, request, or requirement).",
    source: "CSC Verbal Ability Coverage · Correct Usage",
  },
  {
    id: "va-05",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Error Recognition",
    prompt:
      "Identify the segment that contains a grammatical error: \"Each of the regional offices (A) / have submitted (B) / its quarterly accomplishment report (C) / on time (D).\"",
    options: [
      "Each of the regional offices",
      "have submitted",
      "its quarterly accomplishment report",
      "on time",
    ],
    correctIndex: 1,
    explanation:
      "The indefinite pronoun 'Each' is singular and takes a singular verb ('has submitted'), not 'have submitted'.",
    source: "CSC Verbal Ability Coverage · Error Recognition",
  },
  {
    id: "va-06",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Paragraph Organization",
    prompt:
      "Arrange the following sentences logically to form a coherent paragraph:\n1. Consequently, modern offices heavily rely on digital communication tools.\n2. This shift has dramatically increased productivity and reduced paperwork.\n3. The traditional workplace has undergone a massive transformation over the past decade.\n4. Email, instant messaging platforms, and video conferencing are now the norm.",
    options: [
      "3 – 1 – 4 – 2",
      "3 – 2 – 1 – 4",
      "1 – 4 – 3 – 2",
      "4 – 1 – 3 – 2",
    ],
    correctIndex: 0,
    explanation:
      "Sentence 3 introduces the main topic (workplace transformation). Sentence 1 states the consequence (relying on digital tools). Sentence 4 gives concrete examples, and Sentence 2 concludes with the result.",
    source: "CSC Verbal Ability Coverage · Paragraph Organization",
  },
  {
    id: "va-07",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Paragraph Organization",
    prompt:
      "Arrange the following sentences in logical order:\n1. Proper waste segregation begins at home with clearly labeled bins.\n2. When households separate recyclables from organic matter, collection becomes faster.\n3. Managing urban waste requires active participation from every citizen.\n4. Ultimately, these small daily habits reduce the volume of trash sent to landfills.",
    options: [
      "1 – 2 – 3 – 4",
      "3 – 1 – 2 – 4",
      "3 – 2 – 1 – 4",
      "2 – 1 – 4 – 3",
    ],
    correctIndex: 1,
    explanation:
      "Sentence 3 states the broad thesis (citizen participation). Sentence 1 gives the first concrete step (segregation at home). Sentence 2 explains the immediate effect, and Sentence 4 gives the ultimate outcome.",
    source: "CSC Verbal Ability Coverage · Paragraph Organization",
  },
  {
    id: "va-08",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Sentence Completion",
    prompt:
      "Choose the pair of words that best completes the sentence: \"Although the committee's proposal was initially met with _____, its clear fiscal benefits eventually won over even the most _____ critics.\"",
    options: [
      "enthusiasm ... supportive",
      "skepticism ... staunch",
      "indifference ... indifferent",
      "approval ... vocal",
    ],
    correctIndex: 1,
    explanation:
      "'Although' signals a contrast. Being met with 'skepticism' (doubt) contrasts with winning over 'staunch' (firm, committed) critics.",
    source: "CSC Verbal Ability Coverage · Sentence Completion",
  },
  {
    id: "va-09",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Reading Comprehension",
    prompt:
      "Read the passage: \"Public accountability means that those who hold public office are answerable to the citizens for their decisions and use of public funds. Transparency in procurement and regular audits are practical mechanisms that reinforce this principle.\" What is the main idea of the passage?",
    options: [
      "Audits are the only way to prevent corruption in government.",
      "Public officials should avoid making difficult financial decisions.",
      "Transparency and audits help uphold public officials' accountability to citizens.",
      "Citizens are responsible for conducting government procurement.",
    ],
    correctIndex: 2,
    explanation:
      "The passage defines public accountability and explains how transparency in procurement and regular audits serve as practical mechanisms to reinforce it.",
    source: "CSC Verbal Ability Coverage · Reading Comprehension",
  },
  {
    id: "va-10",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Filipino · Wastong Gamit",
    prompt:
      "Piliin ang wastong salita upang mabuo ang pangungusap: \"_____ ng punong-guro ang liham na ipinadala ng mga magulang kahapon.\"",
    options: [
      "Binasa",
      "Binabasa",
      "Babasahin",
      "Nagbasa",
    ],
    correctIndex: 0,
    explanation:
      "Ang salitang 'kahapon' ay nagpapahiwatig ng aspektong perpektibo (naganap na), at ang pokus ng pandiwa ay nasa layon ('ang liham'), kaya 'Binasa' ang wastong sagot.",
    source: "CSC Verbal Ability Coverage · Filipino",
  },

  // =========================================================================
  // NUMERICAL ABILITY (10 items: Professional and Subprofessional)
  // =========================================================================
  {
    id: "na-01",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Number Series",
    prompt: "What is the next number in the series: 4, 9, 19, 39, 79, ___?",
    options: ["119", "149", "159", "169"],
    correctIndex: 2,
    explanation:
      "Each term is obtained by multiplying the previous term by 2 and adding 1: (4×2)+1 = 9, (9×2)+1 = 19, (19×2)+1 = 39, (39×2)+1 = 79, so (79×2)+1 = 159.",
    source: "CSC Numerical Ability Coverage · Number Sequence",
  },
  {
    id: "na-02",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Number Series",
    prompt: "Find the missing number in the sequence: 3, 6, 12, 24, 48, ___?",
    options: ["72", "84", "96", "108"],
    correctIndex: 2,
    explanation:
      "This is a geometric sequence with a common ratio of 2 (each term is doubled). 48 × 2 = 96.",
    source: "CSC Numerical Ability Coverage · Number Sequence",
  },
  {
    id: "na-03",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Percentage & Budget Allocation",
    prompt:
      "A local government unit allocated ₱150,000 for a community health project. If 35% was spent on medical supplies and 40% on equipment, how much remained for other operational expenses?",
    options: ["₱37,500", "₱45,000", "₱52,500", "₱60,000"],
    correctIndex: 0,
    explanation:
      "Total spent = 35% + 40% = 75%. Remaining = 100% − 75% = 25%. 25% of ₱150,000 = 0.25 × 150,000 = ₱37,500.",
    source: "CSC Numerical Ability Coverage · Word Problems",
  },
  {
    id: "na-04",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Order of Operations",
    prompt: "Evaluate the expression: 18 + 24 ÷ 6 × 2 − 5",
    options: ["9", "15", "21", "33"],
    correctIndex: 2,
    explanation:
      "Follow PEMDAS (division and multiplication from left to right before addition and subtraction): 24 ÷ 6 = 4; 4 × 2 = 8; then 18 + 8 − 5 = 21.",
    source: "CSC Numerical Ability Coverage · Basic Operations",
  },
  {
    id: "na-05",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Ratio & Proportion",
    prompt:
      "In a municipal office, the ratio of permanent employees to contractual employees is 5:3. If there are 45 permanent employees, how many contractual employees are there?",
    options: ["18", "24", "27", "30"],
    correctIndex: 2,
    explanation:
      "Set up the proportion 5/3 = 45/x. Cross-multiplying gives 5x = 135, so x = 27 contractual employees.",
    source: "CSC Numerical Ability Coverage · Ratio & Proportion",
  },
  {
    id: "na-06",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Fractions",
    prompt:
      "A clerk finished 2/5 of a filing task in the morning and 1/3 of the same task in the afternoon. What fraction of the task remains unfinished?",
    options: ["4/15", "7/15", "11/15", "3/8"],
    correctIndex: 0,
    explanation:
      "Total completed = 2/5 + 1/3 = 6/15 + 5/15 = 11/15. Remaining = 1 − 11/15 = 4/15.",
    source: "CSC Numerical Ability Coverage · Fractions",
  },
  {
    id: "na-07",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Work Rate Problem",
    prompt:
      "Encoder A can type a report in 6 hours, while Encoder B can type the same report in 3 hours. Working together, how many hours will it take them to finish the report?",
    options: ["1.5 hours", "2 hours", "2.5 hours", "4.5 hours"],
    correctIndex: 1,
    explanation:
      "Combined rate = 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2 of the report per hour. Therefore, together they finish in 2 hours.",
    source: "CSC Numerical Ability Coverage · Word Problems",
  },
  {
    id: "na-08",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Percentage Change",
    prompt:
      "An office printer originally priced at ₱12,000 was sold at a 15% discount. What was the discounted price?",
    options: ["₱9,800", "₱10,000", "₱10,200", "₱10,500"],
    correctIndex: 2,
    explanation:
      "Discount = 15% of ₱12,000 = 0.15 × 12,000 = ₱1,800. Discounted price = ₱12,000 − ₱1,800 = ₱10,200.",
    source: "CSC Numerical Ability Coverage · Percentage",
  },
  {
    id: "na-09",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Average / Mean",
    prompt:
      "An examinee scored 78, 84, 80, and 86 on four practice quizzes. What score must the examinee get on the fifth quiz to achieve an average of 83?",
    options: ["85", "86", "87", "88"],
    correctIndex: 2,
    explanation:
      "To average 83 across 5 quizzes, the total must be 83 × 5 = 415. Current sum = 78 + 84 + 80 + 86 = 328. Required fifth score = 415 − 328 = 87.",
    source: "CSC Numerical Ability Coverage · Averages",
  },
  {
    id: "na-10",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Speed, Distance & Time",
    prompt:
      "A service vehicle travels at an average speed of 60 km/h. How long will it take to cover a distance of 150 km?",
    options: [
      "2 hours",
      "2 hours and 15 minutes",
      "2 hours and 30 minutes",
      "2 hours and 45 minutes",
    ],
    correctIndex: 2,
    explanation:
      "Time = Distance ÷ Speed = 150 ÷ 60 = 2.5 hours, which equals 2 hours and 30 minutes.",
    source: "CSC Numerical Ability Coverage · Word Problems",
  },

  // =========================================================================
  // ANALYTICAL ABILITY (6 items: Professional Level Only)
  // =========================================================================
  {
    id: "aa-01",
    levels: ["professional"],
    subject: "analytical",
    topic: "Word Analogy",
    prompt: "ARCHITECT : BLUEPRINT :: AUTHOR : _____",
    options: ["Library", "Publisher", "Manuscript", "Reader"],
    correctIndex: 2,
    explanation:
      "An architect creates a blueprint as the foundational plan before construction; similarly, an author creates a manuscript before publication.",
    source: "CSC Analytical Ability Coverage · Word Analogy",
  },
  {
    id: "aa-02",
    levels: ["professional"],
    subject: "analytical",
    topic: "Word Analogy",
    prompt: "SCALPEL : SURGEON :: GAVEL : _____",
    options: ["Courtroom", "Judge", "Defendant", "Lawbook"],
    correctIndex: 1,
    explanation:
      "A scalpel is the primary tool used by a surgeon; a gavel is the tool used by a judge to maintain order or signify a ruling.",
    source: "CSC Analytical Ability Coverage · Word Analogy",
  },
  {
    id: "aa-03",
    levels: ["professional"],
    subject: "analytical",
    topic: "Logical Reasoning · Syllogism",
    prompt:
      "Premise 1: All civil servants are public employees.\nPremise 2: Some public employees are contractual workers.\nWhich conclusion is logically valid?",
    options: [
      "All contractual workers are civil servants.",
      "Some civil servants may be contractual workers.",
      "No contractual workers are civil servants.",
      "All public employees are civil servants.",
    ],
    correctIndex: 1,
    explanation:
      "Because all civil servants belong to the larger set of public employees and some public employees are contractual workers, the two subsets may overlap; thus, 'some civil servants may be contractual workers' is valid.",
    source: "CSC Analytical Ability Coverage · Logical Reasoning",
  },
  {
    id: "aa-04",
    levels: ["professional"],
    subject: "analytical",
    topic: "Identifying Assumptions",
    prompt:
      "Statement: \"The agency digitized its permit application portal so that citizens in remote municipalities no longer need to travel to the regional office.\"\nWhich assumption underlies this statement?",
    options: [
      "All citizens prefer paper applications over online forms.",
      "Citizens in remote municipalities have access to the internet to use the portal.",
      "The regional office is closing permanently.",
      "Permit fees have been abolished.",
    ],
    correctIndex: 1,
    explanation:
      "For an online portal to eliminate the need for physical travel from remote municipalities, it assumes those citizens can access the portal via the internet.",
    source: "CSC Analytical Ability Coverage · Assumptions & Conclusions",
  },
  {
    id: "aa-05",
    levels: ["professional"],
    subject: "analytical",
    topic: "Data Interpretation",
    prompt:
      "An office processed 400 applications in Q1: 180 online, 140 walk-in, and 80 via courier. What percentage of Q1 applications were submitted online?",
    options: ["35%", "40%", "45%", "50%"],
    correctIndex: 2,
    explanation:
      "Percentage online = (180 ÷ 400) × 100% = 0.45 × 100% = 45%.",
    source: "CSC Analytical Ability Coverage · Data Interpretation",
  },
  {
    id: "aa-06",
    levels: ["professional"],
    subject: "analytical",
    topic: "Symbolic & Pattern Logic",
    prompt:
      "If A = 1, C = 3, F = 6, J = 10, what letter comes next in the sequence?",
    options: ["M", "N", "O", "P"],
    correctIndex: 2,
    explanation:
      "The alphabetical positions increase by +2, +3, +4: 1 (+2) = 3 (C), 3 (+3) = 6 (F), 6 (+4) = 10 (J). Next is 10 (+5) = 15, which is the letter O.",
    source: "CSC Analytical Ability Coverage · Abstract Reasoning",
  },

  // =========================================================================
  // CLERICAL ABILITY (6 items: Subprofessional Level Only)
  // =========================================================================
  {
    id: "ca-01",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Alphabetical Filing · Personal Names",
    prompt:
      "Arrange the following personal names in proper alphabetical filing order:\n1. Albert Benedict Q. De Guzman\n2. Anastacia Casas De Leon-Ramos\n3. Claudia Hera De Ramos-Bautista\n4. Frederic Abad De Leon\n5. Carlene Hannah U. Dela Vega",
    options: [
      "1 – 3 – 5 – 4 – 2",
      "3 – 2 – 1 – 5 – 4",
      "1 – 4 – 2 – 3 – 5",
      "4 – 2 – 3 – 1 – 5",
    ],
    correctIndex: 2,
    explanation:
      "Index by surname first (treat prefixes letter-by-letter): De Guzman (1), De Leon, Frederic (4), De Leon-Ramos, Anastacia (2: shorter surname precedes hyphenated extension), De Ramos-Bautista (3), Dela Vega (5).",
    source: "CSC Clerical Ability Coverage · Alphabetical Filing",
  },
  {
    id: "ca-02",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Alphabetical Filing · Nothing Before Something",
    prompt:
      "Which name should be filed FIRST alphabetically under standard indexing rules?",
    options: [
      "Cruzado, Mario L.",
      "Cruz, Elena R.",
      "Cruz-Santos, Ana P.",
      "Cruz, Roberto A.",
    ],
    correctIndex: 1,
    explanation:
      "Under the 'nothing comes before something' rule, 'Cruz' precedes 'Cruz-Santos' and 'Cruzado'. Between the two 'Cruz' entries, 'Elena' comes before 'Roberto'.",
    source: "CSC Clerical Ability Coverage · Alphabetical Filing",
  },
  {
    id: "ca-03",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Alphabetical Filing · Business & Organization Names",
    prompt:
      "Arrange the following organization names in proper alphabetical filing order:\n1. Department of Trade and Industry\n2. Department of Health\n3. Department of Education\n4. Department of Agriculture",
    options: [
      "4 – 3 – 2 – 1",
      "3 – 4 – 2 – 1",
      "4 – 2 – 3 – 1",
      "1 – 2 – 3 – 4",
    ],
    correctIndex: 0,
    explanation:
      "All four entries share 'Department of', so alphabetize by the next distinct word: Agriculture (4), Education (3), Health (2), Trade (1).",
    source: "CSC Clerical Ability Coverage · Alphabetical Filing",
  },
  {
    id: "ca-04",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Office Spelling",
    prompt:
      "Choose the word that is spelled CORRECTLY for official government correspondence.",
    options: [
      "Questionaire",
      "Questionnaire",
      "Quesionnaire",
      "Questinnaire",
    ],
    correctIndex: 1,
    explanation:
      "'Questionnaire' is spelled with a double 'n' and ends in '-naire'.",
    source: "CSC Clerical Ability Coverage · Spelling",
  },
  {
    id: "ca-05",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Office Spelling",
    prompt: "Which of the following words is spelled CORRECTLY?",
    options: [
      "Maintanance",
      "Maintenence",
      "Maintenance",
      "Maintainance",
    ],
    correctIndex: 2,
    explanation:
      "Although derived from 'maintain', the noun form is spelled 'maintenance' (main-te-nance).",
    source: "CSC Clerical Ability Coverage · Spelling",
  },
  {
    id: "ca-06",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Office Spelling & Usage",
    prompt:
      "Choose the correctly spelled word to complete the memo: \"All _____ are requested to attend the briefing on Friday.\"",
    options: [
      "personel",
      "personnel",
      "personell",
      "personal",
    ],
    correctIndex: 1,
    explanation:
      "'Personnel' (double 'n', single 'l') refers to employees or staff of an organization. 'Personal' refers to private matters.",
    source: "CSC Clerical Ability Coverage · Spelling",
  },
];
