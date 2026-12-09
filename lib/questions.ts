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
  // =========================================================================
  // EXPANDED VERIFIED CSE ITEMS (gi-11..20, va-11..20, na-11..20, aa-07..12, ca-07..12)
  // =========================================================================
  {
    id: "gi-11",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. II (State Policies)",
    prompt:
      "Under Article II, Section 4 of the 1987 Philippine Constitution, what is declared as the prime duty of the Government?",
    options: [
      "To collect taxes and build infrastructure",
      "To serve and protect the people",
      "To regulate commerce and foreign trade",
      "To maintain diplomatic ties with neighboring states",
    ],
    correctIndex: 1,
    explanation:
      "Article II, Section 4 explicitly states: 'The prime duty of the Government is to serve and protect the people.'",
    source: "1987 Philippine Constitution, Art. II, Sec. 4",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-12",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. XI (Accountability)",
    prompt:
      "Which article and section of the 1987 Philippine Constitution mandates public officers and employees to submit a declaration under oath of their assets, liabilities, and net worth (SALN)?",
    options: [
      "Article II, Section 27",
      "Article VI, Section 12",
      "Article IX-B, Section 3",
      "Article XI, Section 17",
    ],
    correctIndex: 3,
    explanation:
      "Article XI (Accountability of Public Officers), Section 17 mandates that a public officer or employee shall, upon assumption of office and as often thereafter as may be required by law, submit a declaration under oath of their assets, liabilities, and net worth.",
    source: "1987 Philippine Constitution, Art. XI, Sec. 17",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-13",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · Sec. 8 (Initial SALN)",
    prompt:
      "Under Section 8(A) of R.A. No. 6713, within how many days after assumption of office must a newly appointed public official or employee file their initial SALN?",
    options: [
      "Within fifteen (15) days",
      "Within thirty (30) days",
      "Within forty-five (45) days",
      "Within sixty (60) days",
    ],
    correctIndex: 1,
    explanation:
      "Section 8(A) of R.A. No. 6713 requires filing the SALN within thirty (30) days after assumption of office, on or before April 30 of every year thereafter, and within thirty (30) days after separation from the service.",
    source: "Republic Act No. 6713, Sec. 8(A)",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-14",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · SALN Exemptions",
    prompt:
      "Which of the following personnel are EXEMPTED from filing a Statement of Assets, Liabilities, and Net Worth (SALN) under R.A. No. 6713?",
    options: [
      "Permanent rank-and-file civil servants",
      "Temporary career service employees",
      "Persons serving in an honorary capacity without service credit and pay",
      "Appointed department undersecretaries",
    ],
    correctIndex: 2,
    explanation:
      "Under R.A. No. 6713 and its implementing rules, those serving in an honorary capacity (without pay or service credit), laborers whose work is purely physical, and casual or temporary workers are exempt from filing a SALN.",
    source: "Republic Act No. 6713, Sec. 8 & CSC Rules",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-15",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · Sec. 4(h) (Norms of Conduct)",
    prompt:
      "A government official leads a modest life appropriate to their position and income, avoiding extravagant or ostentatious displays of wealth. Which norm of conduct under R.A. No. 6713 is being practiced?",
    options: [
      "Professionalism",
      "Political Neutrality",
      "Commitment to Democracy",
      "Simple Living",
    ],
    correctIndex: 3,
    explanation:
      "Section 4(h) of R.A. No. 6713 defines Simple Living as public officials and employees and their families leading modest lives appropriate to their positions and income, without indulging in extravagant or ostentatious display of wealth.",
    source: "Republic Act No. 6713, Sec. 4(h)",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-16",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. VI (Legislative)",
    prompt:
      "Under Article VI, Section 2 of the 1987 Philippine Constitution, how many Senators compose the Senate of the Philippines?",
    options: [
      "Twelve (12) Senators",
      "Twenty-four (24) Senators",
      "Thirty-six (36) Senators",
      "Forty-eight (48) Senators",
    ],
    correctIndex: 1,
    explanation:
      "Article VI, Section 2 provides that the Senate shall be composed of twenty-four (24) Senators who shall be elected at large by the qualified voters of the Philippines.",
    source: "1987 Philippine Constitution, Art. VI, Sec. 2",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-17",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. VII (Executive)",
    prompt:
      "Under Article VII, Section 4 of the 1987 Philippine Constitution, what is the term of office of the President of the Philippines?",
    options: [
      "Four (4) years with one re-election",
      "Six (6) years without re-election",
      "Five (5) years with unlimited re-election",
      "Six (6) years with one re-election",
    ],
    correctIndex: 1,
    explanation:
      "Article VII, Section 4 states that the President and the Vice-President shall be elected by direct vote of the people for a term of six years, and the President shall not be eligible for any re-election.",
    source: "1987 Philippine Constitution, Art. VII, Sec. 4",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-18",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "R.A. No. 6713 · Sec. 7(d) (Prohibited Acts)",
    prompt:
      "Under Section 7(d) of R.A. No. 6713, what are public officials and employees strictly prohibited from doing in the course of their official duties?",
    options: [
      "Attending professional seminars during office hours",
      "Soliciting or accepting any gift, gratuity, favor, or loan from any person in the course of official duties",
      "Responding to public inquiries within 15 working days",
      "Filing an updated SALN after separation from service",
    ],
    correctIndex: 1,
    explanation:
      "Section 7(d) prohibits public officials and employees from soliciting or accepting, directly or indirectly, any gift, gratuity, favor, entertainment, loan, or anything of monetary value from any person in the course of their official duties.",
    source: "Republic Act No. 6713, Sec. 7(d)",
    sourceUrl: "https://www.officialgazette.gov.ph/1989/02/20/republic-act-no-6713/",
  },
  {
    id: "gi-19",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "1987 Constitution · Art. III (Custodial Investigation)",
    prompt:
      "Under Article III, Section 12(1) of the 1987 Constitution, any person under investigation for the commission of an offense has the right to be informed of which rights?",
    options: [
      "Right to bail only after conviction",
      "Right to remain silent and to have competent and independent counsel preferably of their own choice",
      "Right to a jury trial in all criminal cases",
      "Right to appeal directly to the Office of the President",
    ],
    correctIndex: 1,
    explanation:
      "Article III, Section 12(1) guarantees that any person under investigation has the right to be informed of their right to remain silent and to have competent and independent counsel preferably of their own choice.",
    source: "1987 Philippine Constitution, Art. III, Sec. 12(1)",
    sourceUrl: "https://www.officialgazette.gov.ph/constitutions/1987-constitution/",
  },
  {
    id: "gi-20",
    levels: ["professional", "subprofessional"],
    subject: "general-info",
    topic: "Environment Management · R.A. No. 8749",
    prompt:
      "Which Philippine environmental law is officially known as the 'Philippine Clean Air Act of 1999'?",
    options: [
      "Republic Act No. 8749",
      "Republic Act No. 9003",
      "Republic Act No. 9275",
      "Republic Act No. 9512",
    ],
    correctIndex: 0,
    explanation:
      "Republic Act No. 8749 is the Philippine Clean Air Act of 1999. (R.A. 9003 is Ecological Solid Waste Management; R.A. 9275 is Clean Water; R.A. 9512 is Environmental Awareness and Education.)",
    source: "Republic Act No. 8749 (Philippine Clean Air Act)",
    sourceUrl: "https://www.officialgazette.gov.ph/1999/06/23/republic-act-no-8749/",
  },
  {
    id: "va-11",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Vocabulary · Synonyms",
    prompt:
      "Choose the word that is most nearly SIMILAR in meaning to the capitalized word: MITIGATE.",
    options: ["Aggravate", "Alleviate", "Intensify", "Prolong"],
    correctIndex: 1,
    explanation:
      "To 'mitigate' means to make less severe, harsh, or painful, which is synonymous with 'alleviate'.",
    source: "CSC Verbal Ability Coverage · Vocabulary",
  },
  {
    id: "va-12",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Vocabulary · Antonyms",
    prompt:
      "Choose the word that is most nearly OPPOSITE in meaning to the capitalized word: EPHEMERAL.",
    options: ["Brief", "Permanent", "Fragile", "Sudden"],
    correctIndex: 1,
    explanation:
      "'Ephemeral' means lasting for a very short time. Its opposite is 'permanent'.",
    source: "CSC Verbal Ability Coverage · Vocabulary",
  },
  {
    id: "va-13",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Grammar · Subject-Verb Agreement",
    prompt: "Identify the sentence that uses CORRECT grammar and pronoun agreement:",
    options: [
      "Each of the employees are required to submit their daily time record.",
      "Each of the employees is required to submit his or her daily time record.",
      "Each of the employees are required to submit his daily time record.",
      "Each of the employees were required to submit their daily time records.",
    ],
    correctIndex: 1,
    explanation:
      "'Each' is a singular indefinite pronoun, so it takes the singular verb 'is' and singular pronoun 'his or her'.",
    source: "CSC Verbal Ability Coverage · Grammar",
  },
  {
    id: "va-14",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Grammar · Correlative Conjunctions",
    prompt:
      "Complete the sentence correctly: \"Neither the division chief nor the clerks _____ notified about the schedule change.\"",
    options: ["was", "is", "were", "has been"],
    correctIndex: 2,
    explanation:
      "With 'neither... nor', the verb agrees with the nearer subject ('clerks', plural), requiring the plural verb 'were'.",
    source: "CSC Verbal Ability Coverage · Grammar",
  },
  {
    id: "va-15",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Grammar · Subject-Verb Agreement",
    prompt:
      "Choose the correct verb: \"The number of civil service examinees _____ steadily over the past three years.\"",
    options: ["have grown", "has grown", "are growing", "were growing"],
    correctIndex: 1,
    explanation:
      "'The number of...' takes a singular verb ('has grown'), whereas 'A number of...' takes a plural verb.",
    source: "CSC Verbal Ability Coverage · Grammar",
  },
  {
    id: "va-16",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Vocabulary · Synonyms",
    prompt:
      "Choose the word closest in meaning to the underlined word: \"The auditor made a PRUDENT decision before signing the disbursement voucher.\"",
    options: ["Reckless", "Wise and careful", "Hasty", "Indifferent"],
    correctIndex: 1,
    explanation:
      "'Prudent' means acting with or showing care and thought for the future (wise and careful).",
    source: "CSC Verbal Ability Coverage · Vocabulary",
  },
  {
    id: "va-17",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Vocabulary · Antonyms",
    prompt:
      "Choose the word most nearly OPPOSITE in meaning to CANDID.",
    options: ["Frank", "Sincere", "Deceptive", "Direct"],
    correctIndex: 2,
    explanation:
      "'Candid' means truthful and straightforward; its opposite is 'deceptive'.",
    source: "CSC Verbal Ability Coverage · Vocabulary",
  },
  {
    id: "va-18",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Grammar · Correct Usage",
    prompt:
      "Choose the correct conjunction: \"Hardly had the proctor distributed the test booklets _____ the bell rang.\"",
    options: ["than", "when", "since", "while"],
    correctIndex: 1,
    explanation:
      "In formal English usage, 'hardly' and 'scarcely' pair with 'when' ('Hardly had... when...'), while 'no sooner' pairs with 'than'.",
    source: "CSC Verbal Ability Coverage · Correct Usage",
  },
  {
    id: "va-19",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Filipino · Wastong Gamit (ng vs nang)",
    prompt:
      "Piliin ang tamang salita upang mabuo ang pangungusap: \"Sinagutan _____ maingat ng mga aplikante ang kanilang papel.\"",
    options: ["ng", "nang", "na", "sa"],
    correctIndex: 1,
    explanation:
      "Ginagamit ang 'nang' bago ang pang-abay (adverb) na naglalarawan kung paano ginawa ang kilos ('maingat').",
    source: "CSC Verbal Ability Coverage · Filipino",
  },
  {
    id: "va-20",
    levels: ["professional", "subprofessional"],
    subject: "verbal",
    topic: "Filipino · Wastong Gamit (din vs rin)",
    prompt:
      "Piliin ang tamang salita: \"Pupunta _____ si Maria sa tanggapan ng Komisyon bukas.\"",
    options: ["din", "rin", "daw", "ng"],
    correctIndex: 1,
    explanation:
      "Ginagamit ang 'rin' kapag ang sinusundang salita ay nagtatapos sa patinig (vowel) o malapatinig na w/y ('pupunta').",
    source: "CSC Verbal Ability Coverage · Filipino",
  },
  {
    id: "na-11",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Percentage & Discount",
    prompt:
      "If a laptop originally priced at P25,000 is on sale at a 15% discount, how much will you pay for the laptop?",
    options: ["P3,750", "P21,250", "P21,500", "P22,000"],
    correctIndex: 1,
    explanation:
      "Discount = 25,000 x 0.15 = P3,750. Sale price = 25,000 - 3,750 = P21,250.",
    source: "CSC Numerical Ability Coverage · Percentages",
  },
  {
    id: "na-12",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Work Rate Problem",
    prompt:
      "Worker A can finish a road-clearing project in 6 days, while Worker B can finish the same project in 3 days. How many days will it take them if they work together?",
    options: ["2 days", "2.5 days", "4 days", "4.5 days"],
    correctIndex: 0,
    explanation:
      "Combined rate = 1/6 + 1/3 = 3/6 = 1/2 project per day, so together they finish in 2 days.",
    source: "CSC Numerical Ability Coverage · Word Problems",
  },
  {
    id: "na-13",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Work Rate Problem",
    prompt:
      "Ana can paint a room alone in 4 hours, while Bea can paint the same room alone in 6 hours. How long will it take them to paint the room together?",
    options: [
      "2 hours and 12 minutes",
      "2 hours and 24 minutes",
      "3 hours",
      "3 hours and 15 minutes",
    ],
    correctIndex: 1,
    explanation:
      "Combined rate = 1/4 + 1/6 = 5/12 per hour. Time = 12/5 = 2.4 hours = 2 hours and 24 minutes.",
    source: "CSC Numerical Ability Coverage · Word Problems",
  },
  {
    id: "na-14",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Age Problem",
    prompt:
      "A father is 4 times as old as his son. In 20 years, the father will be twice as old as his son. How old is the son now?",
    options: ["5 years old", "10 years old", "15 years old", "20 years old"],
    correctIndex: 1,
    explanation:
      "Let x be the son's age. 4x + 20 = 2(x + 20) -> 4x + 20 = 2x + 40 -> 2x = 20 -> x = 10.",
    source: "CSC Numerical Ability Coverage · Algebra",
  },
  {
    id: "na-15",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Mixture Problem",
    prompt:
      "How many liters of pure alcohol must be added to 40 liters of a 15% alcohol solution to make a 25% alcohol solution?",
    options: ["4 liters", "5 liters", "5.33 liters", "6 liters"],
    correctIndex: 2,
    explanation:
      "40(0.15) + x(1.0) = (40 + x)(0.25) -> 6 + x = 10 + 0.25x -> 0.75x = 4 -> x = 16/3 = 5.33 liters.",
    source: "CSC Numerical Ability Coverage · Word Problems",
  },
  {
    id: "na-16",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Ratio & Proportion",
    prompt:
      "The ratio of boys to girls in a seminar is 3:5. If there is a total of 120 participants, how many more girls are there than boys?",
    options: ["30", "45", "60", "75"],
    correctIndex: 0,
    explanation:
      "Total parts = 3 + 5 = 8. Each part = 120 / 8 = 15. Difference = (5 - 3) x 15 = 30.",
    source: "CSC Numerical Ability Coverage · Ratio",
  },
  {
    id: "na-17",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Number Series",
    prompt: "Find the next number in the series: 3, 6, 11, 18, 27, ___",
    options: ["36", "38", "40", "42"],
    correctIndex: 1,
    explanation:
      "The differences between consecutive terms are +3, +5, +7, +9. Adding the next odd difference (+11) gives 27 + 11 = 38.",
    source: "CSC Numerical Ability Coverage · Number Series",
  },
  {
    id: "na-18",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Number Series",
    prompt: "Find the next number in the series: 2, 6, 12, 20, 30, ___",
    options: ["38", "40", "42", "44"],
    correctIndex: 2,
    explanation:
      "Differences increase by 2 each step (+4, +6, +8, +10, +12). Therefore, 30 + 12 = 42.",
    source: "CSC Numerical Ability Coverage · Number Series",
  },
  {
    id: "na-19",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Simple Interest",
    prompt:
      "How much simple interest does P10,000 earn in 2 years at an annual interest rate of 6%?",
    options: ["P600", "P1,000", "P1,200", "P1,500"],
    correctIndex: 2,
    explanation:
      "Simple Interest I = P x r x t = 10,000 x 0.06 x 2 = P1,200.",
    source: "CSC Numerical Ability Coverage · Consumer Math",
  },
  {
    id: "na-20",
    levels: ["professional", "subprofessional"],
    subject: "numerical",
    topic: "Speed, Distance & Time",
    prompt:
      "A service vehicle travels 240 kilometers at an average speed of 60 kilometers per hour. How many hours did the trip take?",
    options: ["3 hours", "4 hours", "4.5 hours", "5 hours"],
    correctIndex: 1,
    explanation:
      "Time = Distance / Speed = 240 km / 60 km/h = 4 hours.",
    source: "CSC Numerical Ability Coverage · Word Problems",
  },
  {
    id: "aa-07",
    levels: ["professional"],
    subject: "analytical",
    topic: "Word Analogy",
    prompt: "DOCTOR : HOSPITAL :: TEACHER : ___",
    options: ["Blackboard", "School", "Student", "Lesson"],
    correctIndex: 1,
    explanation:
      "A doctor works primarily in a hospital, just as a teacher works primarily in a school.",
    source: "CSC Analytical Ability Coverage · Word Analogy",
  },
  {
    id: "aa-08",
    levels: ["professional"],
    subject: "analytical",
    topic: "Word Analogy",
    prompt: "ARCHITECT : BUILDING :: AUTHOR : ___",
    options: ["Book", "Stage", "Library", "Typewriter"],
    correctIndex: 0,
    explanation:
      "An architect designs and creates a building, just as an author writes and creates a book.",
    source: "CSC Analytical Ability Coverage · Word Analogy",
  },
  {
    id: "aa-09",
    levels: ["professional"],
    subject: "analytical",
    topic: "Word Analogy",
    prompt: "OBESE : WEIGHT :: GIGANTIC : ___",
    options: ["Money", "Knowledge", "Size", "Speed"],
    correctIndex: 2,
    explanation:
      "Obese describes an extreme degree of weight, just as gigantic describes an extreme degree of size.",
    source: "CSC Analytical Ability Coverage · Word Analogy",
  },
  {
    id: "aa-10",
    levels: ["professional"],
    subject: "analytical",
    topic: "Word Analogy",
    prompt: "THERMOMETER : TEMPERATURE :: COMPASS : ___",
    options: ["Direction", "Rain", "Hour", "Altitude"],
    correctIndex: 0,
    explanation:
      "A thermometer is an instrument used to determine temperature, just as a compass is used to determine direction.",
    source: "CSC Analytical Ability Coverage · Word Analogy",
  },
  {
    id: "aa-11",
    levels: ["professional"],
    subject: "analytical",
    topic: "Identifying Assumptions",
    prompt:
      "Statement: \"Our local government unit should transition its entire service fleet to electric vehicles next year to drastically reduce our carbon footprint.\" Which assumption underlies this statement?",
    options: [
      "Electric vehicles are cheaper to buy than gasoline vehicles.",
      "Operating electric vehicles will result in lower net carbon emissions than the current fuel vehicles.",
      "Drivers prefer electric cars over diesel vans.",
      "Gasoline vehicles will become illegal next year.",
    ],
    correctIndex: 1,
    explanation:
      "For transitioning to electric vehicles to reduce the carbon footprint, the argument must assume electric vehicles produce lower net carbon emissions than the current fleet.",
    source: "CSC Analytical Ability Coverage · Logic",
  },
  {
    id: "aa-12",
    levels: ["professional"],
    subject: "analytical",
    topic: "Drawing Conclusions",
    prompt:
      "Statement: \"Data shows that barangays implementing strict community waste segregation saw a 40% decrease in clogged drainage canals during heavy monsoon rains.\" Which conclusion is valid?",
    options: [
      "Monsoon rains will stop if every barangay segregates waste.",
      "Clogged drainage canals are caused solely by improper waste disposal.",
      "Effective waste segregation helps reduce drainage blockages during heavy rains.",
      "Only barangay officials are responsible for maintaining canals.",
    ],
    correctIndex: 2,
    explanation:
      "The statement directly supports that waste segregation is associated with a 40% reduction in clogged drainage canals, avoiding extreme absolutes like 'solely' or 'only'.",
    source: "CSC Analytical Ability Coverage · Logic",
  },
  {
    id: "ca-07",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Alphabetical Filing · Personal Names",
    prompt:
      "Arrange these names in correct alphabetical filing order: (1) Cruz, Juan Jr.  (2) Cruz, Juan A.  (3) Cruz, Jaime",
    options: ["1, 2, 3", "3, 2, 1", "3, 1, 2", "2, 3, 1"],
    correctIndex: 1,
    explanation:
      "All share the surname 'Cruz'. Comparing first names places 'Jaime' (3) before 'Juan' (1, 2). Comparing middle initial/suffix places 'Juan A.' (2) before 'Juan Jr.' (1): 3, 2, 1.",
    source: "CSC Clerical Ability Coverage · Filing Rules",
  },
  {
    id: "ca-08",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Alphabetical Filing · Suffixes & Titles",
    prompt:
      "Arrange these personnel records alphabetically: (A) Dr. Juanito P. Gomez  (B) Atty. Ana M. Gomez  (C) Hon. Juanito P. Gomez, Jr.  (D) Mayor Juanito P. Gomez, Sr.",
    options: ["B, A, C, D", "B, A, D, C", "A, B, C, D", "B, C, D, A"],
    correctIndex: 0,
    explanation:
      "Invert to Last, First, Middle, Suffix, Title. 'Gomez, Ana M.' (B) comes first. Among the three 'Gomez, Juanito P.' entries, no suffix (A) precedes 'Jr.' (C), which precedes 'Sr.' (D): B, A, C, D.",
    source: "CSC Clerical Ability Coverage · Filing Rules",
  },
  {
    id: "ca-09",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Alphabetical Filing · Organization Names",
    prompt:
      "Choose the correct alphabetical sequence: (A) Department of Health  (B) De La Salle University  (C) Data Center Inc.  (D) Department of Education",
    options: ["A, B, C, D", "B, C, D, A", "C, B, D, A", "C, B, A, D"],
    correctIndex: 2,
    explanation:
      "Alphabetizing letter-by-letter ignoring spaces: 'Datacenter...' (C) comes first, then 'Delasalle...' (B), then 'Departmentofeducation' (D) before 'Departmentofhealth' (A): C, B, D, A.",
    source: "CSC Clerical Ability Coverage · Filing Rules",
  },
  {
    id: "ca-10",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Office Spelling",
    prompt: "Which of the following words is spelled CORRECTLY?",
    options: ["Accomodate", "Accommodate", "Acomodate", "Acommodate"],
    correctIndex: 1,
    explanation:
      "'Accommodate' is spelled with a double 'c' and a double 'm'.",
    source: "CSC Clerical Ability Coverage · Spelling",
  },
  {
    id: "ca-11",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Office Spelling · Error Identification",
    prompt: "Which of the following words is spelled INCORRECTLY?",
    options: ["Maintenance", "Privilege", "Occurence", "Independent"],
    correctIndex: 2,
    explanation:
      "'Occurence' is misspelled; the correct spelling is 'Occurrence' (double 'c' and double 'r').",
    source: "CSC Clerical Ability Coverage · Spelling",
  },
  {
    id: "ca-12",
    levels: ["subprofessional"],
    subject: "clerical",
    topic: "Office Spelling",
    prompt: "Choose the CORRECTLY spelled word:",
    options: ["Beurocracy", "Bureaucracy", "Buraucracy", "Buerocracy"],
    correctIndex: 1,
    explanation:
      "'Bureaucracy' is formed from 'bureau' + '-cracy'.",
    source: "CSC Clerical Ability Coverage · Spelling",
  },
];
