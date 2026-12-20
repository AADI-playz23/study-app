import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, signal } from '@angular/core';

interface CatalogItem {
  subject: string;
  category: 'BOOKS_SOLUTIONS' | 'MOST_REPEATED' | 'PYQ';
  title: string;
  sizeKb: number;
  url: string;
}

interface Flashcard {
  tag: string;
  front: string;
  back: string;
  tip: string;
}

interface MiniQuestion {
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

type PhoneTab = 'home' | 'tests' | 'focus' | 'ranks' | 'saved';
interface P2PPeerEntry {
  id: string;
  name: string;
  quizPoints: number;
  bestQuizPercent: number;
  chaptersMastered: number;
  longestStreak: number;
  source: 'app' | 'win' | 'web' | 'code';
  updatedAt: number;
  isSelf?: boolean;
}

type LeaderboardSortMode = 'overall' | 'quiz' | 'mastery' | 'streak';
type P2PState = 'offline' | 'connecting' | 'connected' | 'error';

const LEADERBOARD_API_URL = 'https://studybuddy-leaderboard.absoracloud.workers.dev';
const P2P_DEFAULT_ROOM = 'CBSE10-GLOBAL';
interface DatesheetRow {
  isoDate: string;
  dayDate: string;
  time: string;
  code: string;
  subject: string;
  core: boolean;
  gapNote: string;
}

interface CbseNewsItem {
  date: string;
  tag: string;
  title: string;
  summary: string;
  url: string;
}

interface ChatMessage {
  id: number;
  role: 'user' | 'bot';
  text: string;
  links?: { label: string; url: string }[];
  time: string;
}

const OFFICIAL_DATESHEET_URL = 'https://www.cbse.gov.in/cbsenew/documents/Datesheet_ClassX%20_XII_2027_Main_06112026.pdf';

const CBSE_2027_DATESHEET: DatesheetRow[] = [
  { isoDate: '2027-02-16', dayDate: 'Tue, 16 Feb 2027', time: '10:30 AM – 12:30 PM', code: '049', subject: 'Painting (Exam Commences)', core: false, gapNote: 'Day 1' },
  { isoDate: '2027-02-17', dayDate: 'Wed, 17 Feb 2027', time: '10:30 AM – 01:30 PM', code: '041 / 241', subject: 'Mathematics Standard & Mathematics Basic', core: true, gapNote: 'First Core Paper' },
  { isoDate: '2027-02-19', dayDate: 'Fri, 19 Feb 2027', time: '10:30 AM – 01:30 PM', code: '064', subject: 'Home Science', core: false, gapNote: '1-day gap' },
  { isoDate: '2027-02-22', dayDate: 'Mon, 22 Feb 2027', time: '10:30 AM – 01:30 PM', code: '086', subject: 'Science', core: true, gapNote: '4-day gap after Maths' },
  { isoDate: '2027-02-24', dayDate: 'Wed, 24 Feb 2027', time: '10:30 AM – 12:30 PM', code: '165 / 402 / 417', subject: 'Computer Applications, IT (402) & Artificial Intelligence (417)', core: true, gapNote: '1-day gap · 2h paper' },
  { isoDate: '2027-02-26', dayDate: 'Fri, 26 Feb 2027', time: '10:30 AM – 01:30 PM', code: '184 / 101', subject: 'English (Language & Literature) / Communicative', core: true, gapNote: '1-day gap after Tech' },
  { isoDate: '2027-03-01', dayDate: 'Mon, 01 Mar 2027', time: '10:30 AM – 01:30 PM', code: '122 / 119', subject: 'Sanskrit & Sanskrit (Communicative)', core: true, gapNote: '2-day gap' },
  { isoDate: '2027-03-03', dayDate: 'Wed, 03 Mar 2027', time: '10:30 AM – 01:30 PM', code: '002 / 085', subject: 'Hindi Course-A & Hindi Course-B', core: true, gapNote: '4-day gap after English' },
  { isoDate: '2027-03-06', dayDate: 'Sat, 06 Mar 2027', time: '10:30 AM – 01:30 PM', code: '018', subject: 'French', core: false, gapNote: '2-day gap' },
  { isoDate: '2027-03-08', dayDate: 'Mon, 08 Mar 2027', time: '10:30 AM – 01:30 PM', code: '087', subject: 'Social Science', core: true, gapNote: '4-day gap after Hindi' },
  { isoDate: '2027-03-09', dayDate: 'Tue, 09 Mar 2027', time: '10:30 AM – 01:30 PM', code: '020 / 076', subject: 'German / NCC / Book Keeping (Final Day)', core: false, gapNote: 'Last Day' }
];

const INITIAL_CBSE_NEWS: CbseNewsItem[] = [
  {
    date: '10 Dec 2026',
    tag: 'ATTENDANCE',
    title: 'Strict Compliance with 75% Attendance Requirements for Board Exams 2026–27',
    summary: 'Minimum 75% attendance is mandatory for Class X & XII Board eligibility; up to 25% condonation only for documented medical or national sports exigencies.',
    url: 'https://www.cbse.gov.in/cbsenew/documents/Strict_Compliance_attendance_10122026.pdf'
  },
  {
    date: '10 Dec 2026',
    tag: 'SPORTS & OLYMPIADS',
    title: 'Special Exam Provisions for National/International Sports & Olympiad Students',
    summary: 'CBSE circular detailing special examination arrangements for Class X & XII students representing India in recognized sports events and international Olympiads.',
    url: 'https://www.cbse.gov.in/cbsenew/documents/Provisions_students_participating_10122026.pdf'
  },
  {
    date: '07 Dec 2026',
    tag: 'PRACTICALS',
    title: 'Guidelines & SOP for Practical Examinations, Project Work & Internal Assessment 2027',
    summary: 'Official standard operating procedure for schools and students covering Class X internal assessments, practical marks upload, and verification timelines.',
    url: 'https://www.cbse.gov.in/cbsenew/documents/Guidelines_SOP_Conduct_Practical_Examinations_07122026.pdf'
  },
  {
    date: '04 Dec 2026',
    tag: 'CWSN PORTAL',
    title: 'Online Portal for Exemptions & Facilities for CWSN Students in 2027 Exams',
    summary: 'Schools can submit requests for scribe, extra time, and assistive facilities for Children With Special Needs via the official CBSE portal.',
    url: 'https://www.cbse.gov.in/cbsenew/documents/Online_Portal_Facilities_CWSN_04122026.pdf'
  },
  {
    date: '02 Dec 2026',
    tag: 'EXAM CENTRES',
    title: 'Mandatory CCTV Surveillance Systems at All Class X & XII 2027 Exam Centres',
    summary: 'All CBSE board examination centres must maintain live CCTV coverage and retention backups as per Board integrity guidelines.',
    url: 'https://www.cbse.gov.in/cbsenew/documents/Circular_CCTV_Surveillance_Board_Examination_02122026.pdf'
  },
  {
    date: '06 Nov 2026',
    tag: 'DATESHEET',
    title: 'Official Date Sheet Released for Class X & XII Board Examinations 2027',
    summary: 'Released 101 days in advance: Class X exams run 16 Feb – 9 Mar 2027 (Maths 17 Feb, Science 22 Feb, IT/AI/CA 24 Feb, English 26 Feb, Hindi 3 Mar, SST 8 Mar).',
    url: OFFICIAL_DATESHEET_URL
  },
  {
    date: '06 Nov 2026',
    tag: 'MARKING',
    title: 'Subject-wise Marks Bifurcation for Class X & XII Examinations 2026–27',
    summary: 'Complete theory vs practical/internal assessment marks split (80+20 for core subjects, 50+50 for IT 402, AI 417, and Computer Applications 165).',
    url: 'https://www.cbse.gov.in/cbsenew/documents/Circular_Marks_Bifurcation_06112026%20-.pdf'
  }
];

interface KbEntry {
  keys: string[];
  answer: string;
}

const TUTOR_KB: KbEntry[] = [
  {
    keys: ['quadratic', 'discriminant', 'roots', 'nature of roots', 'shridharacharya'],
    answer: 'Quadratic Equation (ax² + bx + c = 0, a ≠ 0):\n• Quadratic Formula: x = (-b ± √(b² - 4ac)) / 2a\n• Discriminant D = b² - 4ac:\n  - D > 0 → Two distinct real roots\n  - D = 0 → Two equal real roots (x = -b / 2a)\n  - D < 0 → No real roots\n• Tip: Try typing "solve x^2 - 5x + 6 = 0" and I will solve it step-by-step!'
  },
  {
    keys: ['trigonometry', 'sin', 'cos', 'tan', 'identity', 'identities', 'sec', 'cosec', 'cot'],
    answer: 'CBSE Class 10 Trigonometry Essentials:\n• Identities: sin²θ + cos²θ = 1 | 1 + tan²θ = sec²θ | 1 + cot²θ = cosec²θ\n• Standard Values:\n  - 0°: sin=0, cos=1, tan=0\n  - 30°: sin=1/2, cos=√3/2, tan=1/√3\n  - 45°: sin=1/√2, cos=1/√2, tan=1\n  - 60°: sin=√3/2, cos=1/2, tan=√3\n  - 90°: sin=1, cos=0, tan=undefined\n• Board Tip: Always convert LHS to sin/cos when proving identities.'
  },
  {
    keys: ['arithmetic progression', 'ap formula', 'nth term', 'sum of ap', 'common difference'],
    answer: 'Arithmetic Progression (AP) Formulas:\n• n-th term: aₙ = a + (n - 1)d\n• Sum of first n terms: Sₙ = (n/2)[2a + (n - 1)d] = (n/2)(a + l)\n• Relationship: aₙ = Sₙ - Sₙ₋₁\n• Common Board Trap: If a question asks "which term is first negative", set aₙ < 0 and pick the smallest integer n.'
  },
  {
    keys: ['ohm', 'electricity', 'resistance', 'resistivity', 'power', 'joule', 'series', 'parallel', 'current', 'voltage'],
    answer: 'Electricity (Science Ch 11) Key Formulas:\n• Ohm’s Law: V = IR (at constant temperature, V ∝ I)\n• Resistance: R = ρ(l/A) (ρ = resistivity, depends ONLY on material & temperature)\n• Series: Rₛ = R₁ + R₂ + ... (same current I) | Parallel: 1/Rₚ = 1/R₁ + 1/R₂ (same voltage V)\n• Electric Power: P = VI = I²R = V²/R | Heat (Joule’s Law): H = I²Rt\n• 1 kWh = 3.6 × 10⁶ Joules.'
  },
  {
    keys: ['mirror', 'lens', 'refraction', 'snell', 'magnification', 'focal length', 'concave', 'convex', 'light'],
    answer: 'Light — Reflection & Refraction (Science Ch 9):\n• Mirror Formula: 1/f = 1/v + 1/u | Magnification m = -v/u = h′/h\n• Lens Formula: 1/f = 1/v - 1/u | Magnification m = v/u = h′/h\n• Power of Lens: P = 1 / f (in metres), unit = Dioptre (D). Convex = +ve, Concave = -ve.\n• Sign Convention: Object distance u is ALWAYS negative. Real & inverted → m is negative; Virtual & erect → m is positive.'
  },
  {
    keys: ['chemical', 'reaction', 'acid', 'base', 'salt', 'ph', 'bleaching', 'baking soda', 'plaster of paris', 'chlor-alkali'],
    answer: 'Chemistry High-Yield Compounds (Ch 1–2):\n• Bleaching Powder: CaOCl₂ — Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O\n• Baking Soda: NaHCO₃ (mild non-corrosive base, antacid, fire extinguisher)\n• Washing Soda: Na₂CO₃·10H₂O (removes permanent hardness of water)\n• Plaster of Paris: CaSO₄·½H₂O (from heating gypsum CaSO₄·2H₂O at 373 K)\n• Chlor-Alkali: 2NaCl + 2H₂O → 2NaOH + Cl₂ (anode) + H₂ (cathode).'
  },
  {
    keys: ['carbon', 'homologous', 'esterification', 'saponification', 'ethanol', 'ethanoic', 'isomer', 'soap', 'micelle'],
    answer: 'Carbon & Its Compounds (Science Ch 4):\n• Homologous Series: Same functional group, consecutive members differ by -CH₂- (14 u).\n• Esterification: Ethanoic acid + Ethanol (conc. H₂SO₄) → Sweet-smelling Ester + H₂O.\n• Saponification: Ester + NaOH → Alcohol + Sodium salt of carboxylic acid (Soap).\n• Micelle: Hydrophobic hydrocarbon tail traps oil/dirt; hydrophilic ionic head faces water.'
  },
  {
    keys: ['life processes', 'photosynthesis', 'respiration', 'nephron', 'heart', 'double circulation', 'digestion', 'enzyme'],
    answer: 'Life Processes (Science Ch 5):\n• Photosynthesis: 6CO₂ + 12H₂O —(Sunlight/Chlorophyll)→ C₆H₁₂O₆ + 6O₂ + 6H₂O.\n• Double Circulation: Blood passes through the heart twice in one cycle (pulmonary + systemic), keeping oxygenated & deoxygenated blood separate for high energy needs.\n• Nephron: Filtration (Bowman’s capsule) → Selective reabsorption (glucose, amino acids, water) → Urine collection.'
  },
  {
    keys: ['heredity', 'mendel', 'monohybrid', 'dihybrid', 'sex determination', 'dominant', 'recessive'],
    answer: 'Heredity (Science Ch 8):\n• Monohybrid F₂ Ratio: Phenotypic = 3:1 | Genotypic = 1:2:1 (TT:Tt:tt).\n• Dihybrid F₂ Phenotypic Ratio: 9:3:3:1 (Law of Independent Assortment).\n• Sex Determination in Humans: Mother is XX, Father is XY → Father’s sperm (X or Y) determines child’s sex with 50% probability each.'
  },
  {
    keys: ['nationalism', 'gandhi', 'non cooperation', 'civil disobedience', 'dandi', 'french revolution', 'unification', 'germany', 'italy', 'bismarck'],
    answer: 'History Board High-Yield Points (SST):\n• Nationalism in Europe: 1848 Liberal Revolution, Unification of Germany (Otto von Bismarck — Blood & Iron, 1871), Unification of Italy (Mazzini, Cavour, Garibaldi, Victor Emmanuel II).\n• Nationalism in India: Champaran (1917), Kheda (1917), Ahmedabad (1918), Rowlatt Satyagraha & Jallianwala Bagh (1919), Non-Cooperation (1921, withdrawn after Chauri Chaura 1922), Dandi Salt March & Civil Disobedience (1930), Poona Pact (1932).'
  },
  {
    keys: ['federalism', 'power sharing', 'belgium', 'sri lanka', 'union list', 'state list', 'concurrent', 'panchayati'],
    answer: 'Political Science (Civics) Essentials:\n• Power Sharing: Prudential reason (reduces conflict) + Moral reason (very spirit of democracy). Belgium accommodated diversity; Sri Lanka’s majoritarianism (1956 Sinhala Act) caused civil war.\n• Federalism in India: 3-tier system (Union, State, Local via 1992 73rd/74th Amendments). Union List (Defence, Banking), State List (Police, Agriculture), Concurrent List (Education, Forests).'
  },
  {
    keys: ['confusion matrix', 'precision', 'recall', 'f1', 'accuracy', 'ai 417', 'nlp', 'tf-idf', 'bag of words', 'computer vision'],
    answer: 'Artificial Intelligence (417) High-Yield Formulas:\n• Accuracy = (TP + TN) / (TP + TN + FP + FN)\n• Precision = TP / (TP + FP) — matters when False Positives are costly (e.g., Spam filter).\n• Recall = TP / (TP + FN) — matters when False Negatives are costly (e.g., Cancer detection, Forest fire).\n• F1 Score = 2 × (Precision × Recall) / (Precision + Recall).\n• NLP Pipeline: Sentence Segmentation → Tokenisation → Stopword Removal → Stemming/Lemmatisation → Bag of Words / TF-IDF.'
  },
  {
    keys: ['sql', 'dbms', 'libreoffice', 'it 402', 'primary key', 'foreign key', 'calc', 'writer', 'mail merge', 'goal seek'],
    answer: 'Information Technology (402) High-Yield Points:\n• LibreOffice Writer: Styles (Page, Paragraph, Character, Frame, List), TOC (Table of Contents), Mail Merge, Track Changes.\n• LibreOffice Calc: Consolidate, Subtotals, What-if Scenarios, Goal Seek (finds input for desired output), Macros.\n• DBMS / SQL: Primary Key (unique + NOT NULL), Foreign Key (links two tables). Common SQL: SELECT * FROM Student WHERE Marks > 80 ORDER BY Name ASC;'
  },
  {
    keys: ['html', 'css', 'networking', 'tcp', 'http', 'https', 'cyber', 'plagiarism', 'computer applications', '165'],
    answer: 'Computer Applications (165) High-Yield Points:\n• Networking: TCP/IP (packet delivery), HTTP/HTTPS (web, HTTPS uses SSL/TLS encryption), FTP (file transfer), SMTP/POP3 (email), SSH (secure remote login).\n• HTML: <table border="1">, <tr>, <th>, <td>, rowspan/colspan, <a href="">, <img src="" alt="">, <ol type="a">, <ul>.\n• Cyber Ethics: Netiquette, Open Source (FOSS), IPR (Copyright, Patent, Trademark), Plagiarism & Digital Divide.'
  },
  {
    keys: ['letter', 'analytical paragraph', 'english', 'grammar', 'tenses', 'modals', 'reported speech'],
    answer: 'CBSE Class 10 English Writing Format (10 Marks):\n• Formal Letter (5 Marks): Sender’s Address → Date → Receiver’s Designation & Address → Subject (underlined, 4–6 words) → Salutation → 3 Paragraphs (Intro, Details/Causes, Action/Conclusion) → Yours sincerely, Name.\n• Analytical Paragraph (5 Marks): 100–120 words, single paragraph — Opening sentence stating what the chart/table shows → Key comparisons with exact numbers/trends → Concluding takeaway.'
  },
  {
    keys: ['strategy', '95%', '98%', 'timetable', 'study plan', 'revision', 'tips', 'score high', 'board exam'],
    answer: 'Proven CBSE Class 10 95%+ Strategy:\n1. NCERT First: 85–90% of board questions come directly from NCERT exercises, in-text examples, and activities (especially Science!).\n2. Official SQP + Marking Scheme: Practice the 2026–27 Official SQP under a strict 3-hour timer (built into StudyBuddy’s PDF reader) and grade yourself with the Marking Scheme.\n3. Daily 10-Q + Weekly 25-Q Tests: Fix weak chapters using Mistake Recovery.\n4. Presentation: Underline keywords, draw neat pencil diagrams with labels, and write formulas before substituting values.'
  }
];


function normalizeP2PRoom(raw: string): string {
  const cleaned = (raw || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 24);
  return cleaned || P2P_DEFAULT_ROOM;
}

function normalizeUsername(raw: string): string {
  return (raw || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20);
}

function studentPeerId(username: string): string {
  return 'sb_u_' + normalizeUsername(username);
}

function computeOverallXp(e: { quizPoints: number; chaptersMastered: number; longestStreak: number }): number {
  return e.quizPoints + (e.chaptersMastered * 25) + (e.longestStreak * 40);
}

const RAW_BASE = 'https://raw.githubusercontent.com/AADI-playz23/study-app/main/';
const EMBEDDED_CATALOG: { subjects: string[]; cats: string[]; items: [number, number, string, number, string][] } = {"subjects":["Artificial Intelligence (417)","Computer Applications","English","Hindi A","Hindi B","Information Technology (402)","Mathematics (Basic)","Mathematics (Standard)","Sanskrit","Science","Social Science"],"cats":["BOOKS_SOLUTIONS","MOST_REPEATED","PYQ"],"items":[[7,0,"Chapter 1: Real Numbers",13,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_01__Real_Numbers.pdf"],[7,0,"Chapter 2: Polynomials",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_02__Polynomials.pdf"],[7,0,"Chapter 3: Pair of Linear Equations in Two Variables",13,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_03__Pair_of_Linear_Equations_in_Two_Variables.pdf"],[7,0,"Chapter 4: Quadratic Equations",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_04__Quadratic_Equations.pdf"],[7,0,"Chapter 5: Arithmetic Progressions",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_05__Arithmetic_Progressions.pdf"],[7,0,"Chapter 6: Triangles",13,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_06__Triangles.pdf"],[7,0,"Chapter 7: Coordinate Geometry",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_07__Coordinate_Geometry.pdf"],[7,0,"Chapter 8: Introduction to Trigonometry",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_08__Introduction_to_Trigonometry.pdf"],[7,0,"Chapter 9: Some Applications of Trigonometry",11,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_09__Some_Applications_of_Trigonometry.pdf"],[7,0,"Chapter 10: Circles",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_10__Circles.pdf"],[7,0,"Chapter 11: Areas Related to Circles",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_11__Areas_Related_to_Circles.pdf"],[7,0,"Chapter 12: Surface Areas and Volumes",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_12__Surface_Areas_and_Volumes.pdf"],[7,0,"Chapter 13: Statistics",12,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_13__Statistics.pdf"],[7,0,"Chapter 14: Probability",11,"CBSE/Class_10/current/Mathematics_Standard/current_books_and_solutions/Ch_14__Probability.pdf"],[6,0,"Chapter 1: Real Numbers",13,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_01__Real_Numbers.pdf"],[6,0,"Chapter 2: Polynomials",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_02__Polynomials.pdf"],[6,0,"Chapter 3: Pair of Linear Equations in Two Variables",13,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_03__Pair_of_Linear_Equations_in_Two_Variables.pdf"],[6,0,"Chapter 4: Quadratic Equations",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_04__Quadratic_Equations.pdf"],[6,0,"Chapter 5: Arithmetic Progressions",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_05__Arithmetic_Progressions.pdf"],[6,0,"Chapter 6: Triangles",13,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_06__Triangles.pdf"],[6,0,"Chapter 7: Coordinate Geometry",13,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_07__Coordinate_Geometry.pdf"],[6,0,"Chapter 8: Introduction to Trigonometry",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_08__Introduction_to_Trigonometry.pdf"],[6,0,"Chapter 9: Some Applications of Trigonometry",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_09__Some_Applications_of_Trigonometry.pdf"],[6,0,"Chapter 10: Circles",13,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_10__Circles.pdf"],[6,0,"Chapter 11: Areas Related to Circles",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_11__Areas_Related_to_Circles.pdf"],[6,0,"Chapter 12: Surface Areas and Volumes",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_12__Surface_Areas_and_Volumes.pdf"],[6,0,"Chapter 13: Statistics",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_13__Statistics.pdf"],[6,0,"Chapter 14: Probability",12,"CBSE/Class_10/current/Mathematics_Basic/current_books_and_solutions/Ch_14__Probability.pdf"],[9,0,"Chapter 1: Chemical Reactions and Equations",12,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_01__Chemical_Reactions_and_Equations.pdf"],[9,0,"Chapter 2: Acids, Bases and Salts",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_02__Acids_Bases_and_Salts.pdf"],[9,0,"Chapter 3: Metals and Non-metals",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_03__Metals_and_Non_metals.pdf"],[9,0,"Chapter 4: Carbon and its Compounds",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_04__Carbon_and_its_Compounds.pdf"],[9,0,"Chapter 5: Life Processes",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_05__Life_Processes.pdf"],[9,0,"Chapter 6: Control and Coordination",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_06__Control_and_Coordination.pdf"],[9,0,"Chapter 7: How do Organisms Reproduce?",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_07__How_do_Organisms_Reproduce.pdf"],[9,0,"Chapter 8: Heredity",12,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_08__Heredity.pdf"],[9,0,"Chapter 9: Light – Reflection and Refraction",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_09__Light_Reflection_and_Refraction.pdf"],[9,0,"Chapter 10: The Human Eye and the Colourful World",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_10__The_Human_Eye_and_the_Colourful_World.pdf"],[9,0,"Chapter 11: Electricity",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_11__Electricity.pdf"],[9,0,"Chapter 12: Magnetic Effects of Electric Current",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_12__Magnetic_Effects_of_Electric_Current.pdf"],[9,0,"Chapter 13: Our Environment",13,"CBSE/Class_10/current/Science/current_books_and_solutions/Ch_13__Our_Environment.pdf"],[10,0,"Ch 01 (History): The Rise of Nationalism in Europe",24,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_01__History_The_Rise_of_Nationalism_in_Europe.pdf"],[10,0,"Ch 02 (History): Nationalism in India",24,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_02__History_Nationalism_in_India.pdf"],[10,0,"Ch 03 (History): The Making of a Global World",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_03__History_The_Making_of_a_Global_World.pdf"],[10,0,"Ch 04 (History): The Age of Industrialisation",21,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_04__History_The_Age_of_Industrialisation.pdf"],[10,0,"Ch 05 (History): Print Culture and the Modern World",23,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_05__History_Print_Culture_and_the_Modern_World.pdf"],[10,0,"Ch 06 (Geography): Resources and Development",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_06__Geography_Resources_and_Development.pdf"],[10,0,"Ch 07 (Geography): Forest and Wildlife Resources",19,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_07__Geography_Forest_and_Wildlife_Resources.pdf"],[10,0,"Ch 08 (Geography): Water Resources",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_08__Geography_Water_Resources.pdf"],[10,0,"Ch 09 (Geography): Agriculture",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_09__Geography_Agriculture.pdf"],[10,0,"Ch 10 (Geography): Minerals and Energy Resources",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_10__Geography_Minerals_and_Energy_Resources.pdf"],[10,0,"Ch 11 (Geography): Manufacturing Industries",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_11__Geography_Manufacturing_Industries.pdf"],[10,0,"Ch 12 (Geography): Lifelines of National Economy",17,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_12__Geography_Lifelines_of_National_Economy.pdf"],[10,0,"Ch 13 (Political Science): Power-sharing",19,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_13__Civics_Power_Sharing.pdf"],[10,0,"Ch 14 (Political Science): Federalism",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_14__Civics_Federalism.pdf"],[10,0,"Ch 15 (Political Science): Gender, Religion and Caste",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_15__Civics_Gender_Religion_and_Caste.pdf"],[10,0,"Ch 16 (Political Science): Political Parties",19,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_16__Civics_Political_Parties.pdf"],[10,0,"Ch 17 (Political Science): Outcomes of Democracy",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_17__Civics_Outcomes_of_Democracy.pdf"],[10,0,"Ch 18 (Economics): Development",19,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_18__Economics_Development.pdf"],[10,0,"Ch 19 (Economics): Sectors of the Indian Economy",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_19__Economics_Sectors_of_the_Indian_Economy.pdf"],[10,0,"Ch 20 (Economics): Money and Credit",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_20__Economics_Money_and_Credit.pdf"],[10,0,"Ch 21 (Economics): Globalisation and the Indian Economy",19,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_21__Economics_Globalisation_and_the_Indian_Economy.pdf"],[10,0,"Ch 22 (Economics): Consumer Rights",19,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_22__Economics_Consumer_Rights.pdf"],[10,0,"Ch 23 (Map Work): Complete Board Exam Map Guide (5 Marks)",18,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_23__Map_Work_History_and_Geography.pdf"],[10,0,"Ch 24 (Internal Assessment): Project Work & Interdisciplinary Project",20,"CBSE/Class_10/current/Social_Science/current_books_and_solutions/Ch_24__Project_Work_and_Interdisciplinary_Project.pdf"],[2,0,"Ch 01 (First Flight — Prose): A Letter to God",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_01__FirstFlight_Prose_A_Letter_to_God.pdf"],[2,0,"Ch 02 (First Flight — Prose): Nelson Mandela: Long Walk to Freedom",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_02__FirstFlight_Prose_Nelson_Mandela.pdf"],[2,0,"Ch 03 (First Flight — Prose): Two Stories about Flying",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_03__FirstFlight_Prose_Two_Stories_about_Flying.pdf"],[2,0,"Ch 04 (First Flight — Prose): From the Diary of Anne Frank",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_04__FirstFlight_Prose_Diary_of_Anne_Frank.pdf"],[2,0,"Ch 05 (First Flight — Prose): Glimpses of India (3 Parts)",18,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_05__FirstFlight_Prose_Glimpses_of_India.pdf"],[2,0,"Ch 06 (First Flight — Prose): Mijbil the Otter",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_06__FirstFlight_Prose_Mijbil_the_Otter.pdf"],[2,0,"Ch 07 (First Flight — Prose): Madam Rides the Bus",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_07__FirstFlight_Prose_Madam_Rides_the_Bus.pdf"],[2,0,"Ch 08 (First Flight — Prose): The Sermon at Benares",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_08__FirstFlight_Prose_The_Sermon_at_Benares.pdf"],[2,0,"Ch 09 (First Flight — Play): The Proposal",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_09__FirstFlight_Prose_The_Proposal.pdf"],[2,0,"Ch 10 (First Flight — Poetry): Dust of Snow",15,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_10__FirstFlight_Poem_Dust_of_Snow.pdf"],[2,0,"Ch 11 (First Flight — Poetry): Fire and Ice",15,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_11__FirstFlight_Poem_Fire_and_Ice.pdf"],[2,0,"Ch 12 (First Flight — Poetry): A Tiger in the Zoo",15,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_12__FirstFlight_Poem_A_Tiger_in_the_Zoo.pdf"],[2,0,"Ch 13 (First Flight — Poetry): How to Tell Wild Animals",15,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_13__FirstFlight_Poem_How_to_Tell_Wild_Animals.pdf"],[2,0,"Ch 14 (First Flight — Poetry): The Ball Poem",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_14__FirstFlight_Poem_The_Ball_Poem.pdf"],[2,0,"Ch 15 (First Flight — Poetry): Amanda!",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_15__FirstFlight_Poem_Amanda.pdf"],[2,0,"Ch 16 (First Flight — Poetry): The Trees",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_16__FirstFlight_Poem_The_Trees.pdf"],[2,0,"Ch 17 (First Flight — Poetry): Fog",15,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_17__FirstFlight_Poem_Fog.pdf"],[2,0,"Ch 18 (First Flight — Poetry): The Tale of Custard the Dragon",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_18__FirstFlight_Poem_Custard_the_Dragon.pdf"],[2,0,"Ch 19 (First Flight — Poetry): For Anne Gregory",15,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_19__FirstFlight_Poem_For_Anne_Gregory.pdf"],[2,0,"Ch 20 (Footprints Without Feet): A Triumph of Surgery",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_20__Footprints_Ch01_A_Triumph_of_Surgery.pdf"],[2,0,"Ch 21 (Footprints Without Feet): The Thief's Story",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_21__Footprints_Ch02_The_Thiefs_Story.pdf"],[2,0,"Ch 22 (Footprints Without Feet): The Midnight Visitor",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_22__Footprints_Ch03_The_Midnight_Visitor.pdf"],[2,0,"Ch 23 (Footprints Without Feet): A Question of Trust",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_23__Footprints_Ch04_A_Question_of_Trust.pdf"],[2,0,"Ch 24 (Footprints Without Feet): Footprints Without Feet",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_24__Footprints_Ch05_Footprints_Without_Feet.pdf"],[2,0,"Ch 25 (Footprints Without Feet): The Making of a Scientist",18,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_25__Footprints_Ch06_The_Making_of_a_Scientist.pdf"],[2,0,"Ch 26 (Footprints Without Feet): The Necklace",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_26__Footprints_Ch07_The_Necklace.pdf"],[2,0,"Ch 27 (Footprints Without Feet): Bholi",18,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_27__Footprints_Ch08_Bholi.pdf"],[2,0,"Ch 28 (Footprints Without Feet): The Book That Saved the Earth",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_28__Footprints_Ch09_The_Book_That_Saved_the_Earth.pdf"],[2,0,"Ch 29 (Section A): Reading Comprehension (Unseen Passages — 20 Marks)",16,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_29__Skills_Reading_Comprehension.pdf"],[2,0,"Ch 30 (Section B): Complete CBSE Class 10 Grammar (10 Marks)",17,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_30__Skills_Grammar_Complete_Guide.pdf"],[2,0,"Ch 31 (Section B): Creative Writing Skills (Formal Letters & Analytical Paragraph — 10 Marks)",20,"CBSE/Class_10/current/English/current_books_and_solutions/Ch_31__Skills_Creative_Writing_Letters_Analytical_Paragraph.pdf"],[3,0,"पाठ 1: पद (सूरदास)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_01__Kshitij_Kavya_Surdas_Ke_Pad.pdf"],[3,0,"पाठ 2: राम-लक्ष्मण-परशुराम संवाद (तुलसीदास)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_02__Kshitij_Kavya_Ram_Lakshman_Parashuram.pdf"],[3,0,"पाठ 3: आत्मकथ्य (जयशंकर प्रसाद)",72,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_03__Kshitij_Kavya_Atmakathya.pdf"],[3,0,"पाठ 4: उत्साह और अट नहीं रही है (निराला)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_04__Kshitij_Kavya_Utsah_At_Nahi_Rahi.pdf"],[3,0,"पाठ 5: यह दंतुरित मुसकान और फसल (नागार्जुन)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_05__Kshitij_Kavya_Danturit_Muskan_Fasal.pdf"],[3,0,"पाठ 6: संगतकार (मंगलेश डबराल)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_06__Kshitij_Kavya_Sangatkar.pdf"],[3,0,"पाठ 7: नेताजी का चश्मा (स्वयं प्रकाश)",74,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_07__Kshitij_Gadya_Netaji_Ka_Chashma.pdf"],[3,0,"पाठ 8: बालगोबिन भगत (रामवृक्ष बेनीपुरी)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_08__Kshitij_Gadya_Balgobin_Bhagat.pdf"],[3,0,"पाठ 9: लखनवी अंदाज़ (यशपाल)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_09__Kshitij_Gadya_Lakhnavi_Andaz.pdf"],[3,0,"पाठ 10: एक कहानी यह भी (मन्नू भंडारी)",74,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_10__Kshitij_Gadya_Ek_Kahani_Yah_Bhi.pdf"],[3,0,"पाठ 11: नौबतखाने में इबादत (यतींद्र मिश्र)",75,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_11__Kshitij_Gadya_Naubatkhane_Mein_Ibadat.pdf"],[3,0,"पाठ 12: संस्कृति (भदंत आनंद कौसल्यायन)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_12__Kshitij_Gadya_Sanskriti.pdf"],[3,0,"पाठ 13 (कृतिका): माता का अँचल (शिवपूजन सहाय)",73,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_13__Kritika_Mata_Ka_Anchal.pdf"],[3,0,"पाठ 14 (कृतिका): साना-साना हाथ जोड़ि (मधु कांकरिया)",75,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_14__Kritika_Sana_Sana_Hath_Jodi.pdf"],[3,0,"पाठ 15 (कृतिका): मैं क्यों लिखता हूँ (अज्ञेय)",74,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_15__Kritika_Main_Kyon_Likhta_Hoon.pdf"],[3,0,"अध्याय 16: अपठित बोध (अपठित गद्यांश एवं काव्यांश)",63,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_16__Apathit_Bodh_Gadyansh_Kavyansh.pdf"],[3,0,"अध्याय 17: व्यावहारिक व्याकरण (हिंदी 'अ' — 002)",65,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_17__Vyavaharik_Vyakaran.pdf"],[3,0,"अध्याय 18: रचनात्मक लेखन (हिंदी 'अ' — 002)",71,"CBSE/Class_10/current/Hindi/Hindi_A/current_books_and_solutions/Ch_18__Rachanatmak_Lekhan.pdf"],[4,0,"पाठ 1: साखी (कबीर)",73,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_01__Sparsh_Kavya_Kabir_Ki_Sakhi.pdf"],[4,0,"पाठ 2: पद (मीरा)",73,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_02__Sparsh_Kavya_Meera_Ke_Pad.pdf"],[4,0,"पाठ 3: मनुष्यता (मैथिलीशरण गुप्त)",73,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_03__Sparsh_Kavya_Manushyata.pdf"],[4,0,"पाठ 4: पर्वत प्रदेश में पावस (सुमित्रानंदन पंत)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_04__Sparsh_Kavya_Parvat_Pradesh_Mein_Pawas.pdf"],[4,0,"पाठ 5: तोप (वीरेन डंगवाल)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_05__Sparsh_Kavya_Top.pdf"],[4,0,"पाठ 6: कर चले हम फ़िदा (कैफ़ी आज़मी)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_06__Sparsh_Kavya_Kar_Chale_Hum_Fida.pdf"],[4,0,"पाठ 7: आत्मत्राण (रवींद्रनाथ ठाकुर)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_07__Sparsh_Kavya_Atmatran.pdf"],[4,0,"पाठ 8: बड़े भाई साहब (प्रेमचंद)",75,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_08__Sparsh_Gadya_Bade_Bhai_Sahab.pdf"],[4,0,"पाठ 9: डायरी का एक पन्ना (सीताराम सेकसरिया)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_09__Sparsh_Gadya_Diary_Ka_Ek_Panna.pdf"],[4,0,"पाठ 10: तताँरा-वामीरो कथा (लीलाधर मंडलोई)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_10__Sparsh_Gadya_Tatara_Vamiro.pdf"],[4,0,"पाठ 11: तीसरी कसम के शिल्पकार शैलेंद्र (प्रह्लाद अग्रवाल)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_11__Sparsh_Gadya_Teesri_Kasam_Shailendra.pdf"],[4,0,"पाठ 12: अब कहाँ दूसरे के दुख से दुखी होने वाले (निदा फ़ाज़ली)",75,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_12__Sparsh_Gadya_Ab_Kahan_Dusre_Ke_Dukh.pdf"],[4,0,"पाठ 13: पतझर में टूटी पत्तियाँ (रवींद्र केलेकर)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_13__Sparsh_Gadya_Patjhar_Mein_Tooti_Pattiyan.pdf"],[4,0,"पाठ 14: कारतूस (हबीब तनवीर)",75,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_14__Sparsh_Gadya_Kartoos.pdf"],[4,0,"पाठ 15 (संचयन): हरिहर काका (मिथिलेश्वर)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_15__Sanchayan_Harihar_Kaka.pdf"],[4,0,"पाठ 16 (संचयन): सपनों के-से दिन (गुरदयाल सिंह)",74,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_16__Sanchayan_Sapnon_Ke_Se_Din.pdf"],[4,0,"पाठ 17 (संचयन): टोपी शुक्ला (राही मासूम रज़ा)",75,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_17__Sanchayan_Topi_Shukla.pdf"],[4,0,"अध्याय 18: अपठित बोध (दो अपठित गद्यांश)",62,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_18__Apathit_Bodh_Do_Gadyansh.pdf"],[4,0,"अध्याय 19: व्यावहारिक व्याकरण (हिंदी 'ब' — 085)",66,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_19__Vyavaharik_Vyakaran.pdf"],[4,0,"अध्याय 20: रचनात्मक लेखन (हिंदी 'ब' — 085)",70,"CBSE/Class_10/current/Hindi/Hindi_B/current_books_and_solutions/Ch_20__Rachanatmak_Lekhan.pdf"],[7,1,"Most Repeated & High-Yield Question Bank — Mathematics (Standard)",41,"CBSE/Class_10/current/Mathematics_Standard/current_most_repeated_questions/Most_Repeated_Mathematics_Standard.pdf"],[6,1,"Most Repeated & High-Yield Question Bank — Mathematics (Basic)",38,"CBSE/Class_10/current/Mathematics_Basic/current_most_repeated_questions/Most_Repeated_Mathematics_Basic.pdf"],[9,1,"Most Repeated & High-Yield Question Bank — Science",39,"CBSE/Class_10/current/Science/current_most_repeated_questions/Most_Repeated_Science.pdf"],[10,1,"Most Repeated & High-Yield Question Bank — Social Science",41,"CBSE/Class_10/current/Social_Science/current_most_repeated_questions/Most_Repeated_Social_Science.pdf"],[2,1,"Most Repeated & High-Yield Question Bank — English",36,"CBSE/Class_10/current/English/current_most_repeated_questions/Most_Repeated_English.pdf"],[3,1,"Most Repeated & High-Yield Question Bank — Hindi A",49,"CBSE/Class_10/current/Hindi/Hindi_A/current_most_repeated_questions/Most_Repeated_Hindi_A.pdf"],[4,1,"Most Repeated & High-Yield Question Bank — Hindi B",47,"CBSE/Class_10/current/Hindi/Hindi_B/current_most_repeated_questions/Most_Repeated_Hindi_B.pdf"],[7,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",2944,"CBSE/Class_10/current/Mathematics_Standard/current_pyqs/CBSE_2026-27_MathsStandard_SQP.pdf"],[7,2,"CBSE 2026-27 — Official CBSE Marking Scheme",2103,"CBSE/Class_10/current/Mathematics_Standard/current_pyqs/CBSE_2026-27_MathsStandard_MS.pdf"],[7,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",500,"CBSE/Class_10/current/Mathematics_Standard/current_pyqs/CBSE_2025-26_MathsStandard_SQP.pdf"],[7,2,"CBSE 2025-26 — Official CBSE Marking Scheme",847,"CBSE/Class_10/current/Mathematics_Standard/current_pyqs/CBSE_2025-26_MathsStandard_MS.pdf"],[7,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",676,"CBSE/Class_10/current/Mathematics_Standard/current_pyqs/CBSE_2024-25_MathsStandard_SQP.pdf"],[7,2,"CBSE 2024-25 — Official CBSE Marking Scheme",659,"CBSE/Class_10/current/Mathematics_Standard/current_pyqs/CBSE_2024-25_MathsStandard_MS.pdf"],[6,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",1821,"CBSE/Class_10/current/Mathematics_Basic/current_pyqs/CBSE_2026-27_MathsBasic_SQP.pdf"],[6,2,"CBSE 2026-27 — Official CBSE Marking Scheme",1142,"CBSE/Class_10/current/Mathematics_Basic/current_pyqs/CBSE_2026-27_MathsBasic_MS.pdf"],[6,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",1040,"CBSE/Class_10/current/Mathematics_Basic/current_pyqs/CBSE_2025-26_MathsBasic_SQP.pdf"],[6,2,"CBSE 2025-26 — Official CBSE Marking Scheme",901,"CBSE/Class_10/current/Mathematics_Basic/current_pyqs/CBSE_2025-26_MathsBasic_MS.pdf"],[6,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",375,"CBSE/Class_10/current/Mathematics_Basic/current_pyqs/CBSE_2024-25_MathsBasic_SQP.pdf"],[6,2,"CBSE 2024-25 — Official CBSE Marking Scheme",240,"CBSE/Class_10/current/Mathematics_Basic/current_pyqs/CBSE_2024-25_MathsBasic_MS.pdf"],[9,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",858,"CBSE/Class_10/current/Science/current_pyqs/CBSE_2026-27_Science_SQP.pdf"],[9,2,"CBSE 2026-27 — Official CBSE Marking Scheme",581,"CBSE/Class_10/current/Science/current_pyqs/CBSE_2026-27_Science_MS.pdf"],[9,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",938,"CBSE/Class_10/current/Science/current_pyqs/CBSE_2025-26_Science_SQP.pdf"],[9,2,"CBSE 2025-26 — Official CBSE Marking Scheme",804,"CBSE/Class_10/current/Science/current_pyqs/CBSE_2025-26_Science_MS.pdf"],[9,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",897,"CBSE/Class_10/current/Science/current_pyqs/CBSE_2024-25_Science_SQP.pdf"],[9,2,"CBSE 2024-25 — Official CBSE Marking Scheme",611,"CBSE/Class_10/current/Science/current_pyqs/CBSE_2024-25_Science_MS.pdf"],[10,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",435,"CBSE/Class_10/current/Social_Science/current_pyqs/CBSE_2026-27_SocialScience_SQP.pdf"],[10,2,"CBSE 2026-27 — Official CBSE Marking Scheme",183,"CBSE/Class_10/current/Social_Science/current_pyqs/CBSE_2026-27_SocialScience_MS.pdf"],[10,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",550,"CBSE/Class_10/current/Social_Science/current_pyqs/CBSE_2025-26_SocialScience_SQP.pdf"],[10,2,"CBSE 2025-26 — Official CBSE Marking Scheme",472,"CBSE/Class_10/current/Social_Science/current_pyqs/CBSE_2025-26_SocialScience_MS.pdf"],[10,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",582,"CBSE/Class_10/current/Social_Science/current_pyqs/CBSE_2024-25_SocialScience_SQP.pdf"],[10,2,"CBSE 2024-25 — Official CBSE Marking Scheme",539,"CBSE/Class_10/current/Social_Science/current_pyqs/CBSE_2024-25_SocialScience_MS.pdf"],[2,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",412,"CBSE/Class_10/current/English/current_pyqs/CBSE_2026-27_EnglishL_SQP.pdf"],[2,2,"CBSE 2026-27 — Official CBSE Marking Scheme",319,"CBSE/Class_10/current/English/current_pyqs/CBSE_2026-27_EnglishL_MS.pdf"],[2,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",514,"CBSE/Class_10/current/English/current_pyqs/CBSE_2025-26_EnglishL_SQP.pdf"],[2,2,"CBSE 2025-26 — Official CBSE Marking Scheme",583,"CBSE/Class_10/current/English/current_pyqs/CBSE_2025-26_EnglishL_MS.pdf"],[2,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",302,"CBSE/Class_10/current/English/current_pyqs/CBSE_2024-25_EnglishL_SQP.pdf"],[2,2,"CBSE 2024-25 — Official CBSE Marking Scheme",501,"CBSE/Class_10/current/English/current_pyqs/CBSE_2024-25_EnglishL_MS.pdf"],[3,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",468,"CBSE/Class_10/current/Hindi/Hindi_A/current_pyqs/CBSE_2026-27_HindiCourseA_SQP.pdf"],[3,2,"CBSE 2026-27 — Official CBSE Marking Scheme",629,"CBSE/Class_10/current/Hindi/Hindi_A/current_pyqs/CBSE_2026-27_HindiCourseA_MS.pdf"],[3,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",408,"CBSE/Class_10/current/Hindi/Hindi_A/current_pyqs/CBSE_2025-26_HindiCourseA_SQP.pdf"],[3,2,"CBSE 2025-26 — Official CBSE Marking Scheme",352,"CBSE/Class_10/current/Hindi/Hindi_A/current_pyqs/CBSE_2025-26_HindiCourseA_MS.pdf"],[3,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",1241,"CBSE/Class_10/current/Hindi/Hindi_A/current_pyqs/CBSE_2024-25_HindiCourseA_SQP.pdf"],[3,2,"CBSE 2024-25 — Official CBSE Marking Scheme",1148,"CBSE/Class_10/current/Hindi/Hindi_A/current_pyqs/CBSE_2024-25_HindiCourseA_MS.pdf"],[4,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",575,"CBSE/Class_10/current/Hindi/Hindi_B/current_pyqs/CBSE_2026-27_HindiCourseB_SQP.pdf"],[4,2,"CBSE 2026-27 — Official CBSE Marking Scheme",564,"CBSE/Class_10/current/Hindi/Hindi_B/current_pyqs/CBSE_2026-27_HindiCourseB_MS.pdf"],[4,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",1076,"CBSE/Class_10/current/Hindi/Hindi_B/current_pyqs/CBSE_2025-26_HindiCourseB_SQP.pdf"],[4,2,"CBSE 2025-26 — Official CBSE Marking Scheme",1017,"CBSE/Class_10/current/Hindi/Hindi_B/current_pyqs/CBSE_2025-26_HindiCourseB_MS.pdf"],[4,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",1123,"CBSE/Class_10/current/Hindi/Hindi_B/current_pyqs/CBSE_2024-25_HindiCourseB_SQP.pdf"],[4,2,"CBSE 2024-25 — Official CBSE Marking Scheme",1040,"CBSE/Class_10/current/Hindi/Hindi_B/current_pyqs/CBSE_2024-25_HindiCourseB_MS.pdf"],[8,0,"पाठ 1: शुचिपर्यावरणम् (हरिदत्त शर्मा)",73,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_01__Shemushi_Shuchiparyavaranam.pdf"],[8,0,"पाठ 2: बुद्धिर्बलवती सदा (शुकसप्ततिः)",74,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_02__Shemushi_Buddhirbalavati_Sada.pdf"],[8,0,"पाठ 4: शिशुलालनम् (दिङ्नाग — कुन्दमाला)",74,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_04__Shemushi_Shishulalanam.pdf"],[8,0,"पाठ 5: जननी तुल्यवत्सला (महाभारत — वनपर्व)",73,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_05__Shemushi_Janani_Tulyavatsala.pdf"],[8,0,"पाठ 6: सुभाषितानि (विविध ग्रंथ संकलन)",73,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_06__Shemushi_Subhashitani.pdf"],[8,0,"पाठ 7: सौहार्दं प्रकृतेः शोभा (नाट्य संकलन)",74,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_07__Shemushi_Sauhardam_Prakriteh_Shobha.pdf"],[8,0,"पाठ 8: विचित्रः साक्षी (ओमप्रकाश ठाकुर)",74,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_08__Shemushi_Vichitrah_Sakshi.pdf"],[8,0,"पाठ 9: सूक्तयः (तिरुक्कुरल् — तिरुवल्लुवर)",73,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_09__Shemushi_Suktayah.pdf"],[8,0,"पाठ 12: अन्योक्तयः (विविध संस्कृत काव्य)",74,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_12__Shemushi_Anyoktayah.pdf"],[8,0,"अध्याय 10: अपठित-अवबोधनम् (Unseen Sanskrit Passage — 10 Marks)",57,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_10__Apathit_Avabodhanam.pdf"],[8,0,"अध्याय 11: रचनात्मकं कार्यम् (पत्र, चित्रवर्णन व अनुवाद — 15 अंक)",62,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_11__Rachanatmakam_Karyam.pdf"],[8,0,"अध्याय 12: अनुप्रयुक्त व्याकरणम् (सन्धि, समास, प्रत्यय, वाच्य, समय, अव्यय, अशुद्धि-संशोधन — 25 अंक)",61,"CBSE/Class_10/current/Sanskrit/current_books_and_solutions/Ch_12__Anuprayukta_Vyakaranam.pdf"],[1,0,"Unit 1: Networking (Internet, Protocols, Web Services & Mobile Tech)",48,"CBSE/Class_10/current/Computer_Applications/current_books_and_solutions/Unit_01__Networking.pdf"],[1,0,"Unit 2: HTML & Cascading Style Sheets (CSS)",55,"CBSE/Class_10/current/Computer_Applications/current_books_and_solutions/Unit_02__HTML_and_CSS.pdf"],[1,0,"Unit 3: Cyber Ethics (Netiquettes, Open Source, IPR, Plagiarism & E-Commerce)",47,"CBSE/Class_10/current/Computer_Applications/current_books_and_solutions/Unit_03__Cyber_Ethics.pdf"],[1,0,"Unit 4: Practical Lab Manual, HTML/CSS Projects & Viva Guide",45,"CBSE/Class_10/current/Computer_Applications/current_books_and_solutions/Unit_04__Practical_Lab_and_Viva_Guide.pdf"],[5,0,"Part A: Employability Skills (Communication, Self-Mgmt, ICT, Entrepreneurship & Green Skills)",46,"CBSE/Class_10/current/Information_Technology_402/current_books_and_solutions/Part_A__Employability_Skills.pdf"],[5,0,"Part B Unit 1: Digital Documentation (Advanced) — LibreOffice Writer",46,"CBSE/Class_10/current/Information_Technology_402/current_books_and_solutions/Unit_01__Digital_Documentation_Advanced.pdf"],[5,0,"Part B Unit 2: Electronic Spreadsheet (Advanced) — LibreOffice Calc",47,"CBSE/Class_10/current/Information_Technology_402/current_books_and_solutions/Unit_02__Electronic_Spreadsheet_Advanced.pdf"],[5,0,"Part B Unit 3: Database Management System — LibreOffice Base",51,"CBSE/Class_10/current/Information_Technology_402/current_books_and_solutions/Unit_03__Database_Management_System.pdf"],[5,0,"Part B Unit 4: Maintain Healthy, Safe & Secure Working Environment (Web & Workplace Safety)",47,"CBSE/Class_10/current/Information_Technology_402/current_books_and_solutions/Unit_04__Health_Safety_and_Security.pdf"],[5,0,"Part C: IT (402) Practical Lab Manual, Portfolio & Viva Guide",43,"CBSE/Class_10/current/Information_Technology_402/current_books_and_solutions/Part_C__IT_402_Practical_Manual.pdf"],[0,0,"Part A: Employability Skills (AI 417 — 10 Marks Theory)",43,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Part_A__Employability_Skills.pdf"],[0,0,"Part B Unit 1: Revisiting AI Project Cycle & Ethical Frameworks for AI",47,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Unit_01__AI_Project_Cycle_and_Ethics.pdf"],[0,0,"Part B Unit 2: Advanced Concepts of Modeling in AI (ML, DL & Neural Networks)",47,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Unit_02__Advanced_Concepts_of_Modeling.pdf"],[0,0,"Part B Unit 3: Evaluating Models (Confusion Matrix, Accuracy, Precision, Recall & F1)",47,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Unit_03__Evaluating_Models.pdf"],[0,0,"Part B Unit 4: Statistical Data & No-Code AI Tools (Practical Assessment Unit)",44,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Unit_04__Statistical_Data_NoCode.pdf"],[0,0,"Part B Unit 5: Computer Vision (Pixels, RGB, Grayscale, Tasks & CNN)",46,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Unit_05__Computer_Vision.pdf"],[0,0,"Part B Unit 6: Natural Language Processing (Text Normalisation, BoW & TF-IDF)",48,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Unit_06__Natural_Language_Processing.pdf"],[0,0,"Part B Unit 7: Advance Python & AI Practical Lab Manual (50 Marks Practical)",48,"CBSE/Class_10/current/Artificial_Intelligence_417/current_books_and_solutions/Unit_07__Advance_Python_and_AI_Practical.pdf"],[8,1,"Most Repeated & High-Yield Question Bank — Sanskrit",42,"CBSE/Class_10/current/Sanskrit/current_most_repeated_questions/Most_Repeated_Sanskrit.pdf"],[1,1,"Most Repeated & High-Yield Question Bank — Computer Applications",29,"CBSE/Class_10/current/Computer_Applications/current_most_repeated_questions/Most_Repeated_Computer_Applications.pdf"],[5,1,"Most Repeated & High-Yield Question Bank — Information Technology (402)",30,"CBSE/Class_10/current/Information_Technology_402/current_most_repeated_questions/Most_Repeated_Information_Technology_402.pdf"],[0,1,"Most Repeated & High-Yield Question Bank — Artificial Intelligence (417)",30,"CBSE/Class_10/current/Artificial_Intelligence_417/current_most_repeated_questions/Most_Repeated_Artificial_Intelligence_417.pdf"],[8,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",901,"CBSE/Class_10/current/Sanskrit/current_pyqs/CBSE_2026-27_Sanskrit_SQP.pdf"],[8,2,"CBSE 2026-27 — Official CBSE Marking Scheme",169,"CBSE/Class_10/current/Sanskrit/current_pyqs/CBSE_2026-27_Sanskrit_MS.pdf"],[1,2,"CBSE 2026-27 — Official CBSE Sample Question Paper",672,"CBSE/Class_10/current/Computer_Applications/current_pyqs/CBSE_2026-27_ComputerApplication_SQP.pdf"],[1,2,"CBSE 2026-27 — Official CBSE Marking Scheme",595,"CBSE/Class_10/current/Computer_Applications/current_pyqs/CBSE_2026-27_ComputerApplication_MS.pdf"],[8,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",3434,"CBSE/Class_10/current/Sanskrit/current_pyqs/CBSE_2025-26_Sanskrit_SQP.pdf"],[8,2,"CBSE 2025-26 — Official CBSE Marking Scheme",173,"CBSE/Class_10/current/Sanskrit/current_pyqs/CBSE_2025-26_Sanskrit_MS.pdf"],[1,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",196,"CBSE/Class_10/current/Computer_Applications/current_pyqs/CBSE_2025-26_ComputerApplication_SQP.pdf"],[1,2,"CBSE 2025-26 — Official CBSE Marking Scheme",260,"CBSE/Class_10/current/Computer_Applications/current_pyqs/CBSE_2025-26_ComputerApplication_MS.pdf"],[8,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",585,"CBSE/Class_10/current/Sanskrit/current_pyqs/CBSE_2024-25_Sanskrit_SQP.pdf"],[8,2,"CBSE 2024-25 — Official CBSE Marking Scheme",164,"CBSE/Class_10/current/Sanskrit/current_pyqs/CBSE_2024-25_Sanskrit_MS.pdf"],[1,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",439,"CBSE/Class_10/current/Computer_Applications/current_pyqs/CBSE_2024-25_ComputerApplication_SQP.pdf"],[1,2,"CBSE 2024-25 — Official CBSE Marking Scheme",193,"CBSE/Class_10/current/Computer_Applications/current_pyqs/CBSE_2024-25_ComputerApplication_MS.pdf"],[5,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",967,"CBSE/Class_10/current/Information_Technology_402/current_pyqs/CBSE_2025-26_402_Information_Tech_SQP.pdf"],[5,2,"CBSE 2025-26 — Official CBSE Marking Scheme",1170,"CBSE/Class_10/current/Information_Technology_402/current_pyqs/CBSE_2025-26_402_Information_Tech_MS.pdf"],[0,2,"CBSE 2025-26 — Official CBSE Sample Question Paper",4274,"CBSE/Class_10/current/Artificial_Intelligence_417/current_pyqs/CBSE_2025-26_417_AI_SQP.pdf"],[0,2,"CBSE 2025-26 — Official CBSE Marking Scheme",422,"CBSE/Class_10/current/Artificial_Intelligence_417/current_pyqs/CBSE_2025-26_417_AI_MS.pdf"],[5,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",369,"CBSE/Class_10/current/Information_Technology_402/current_pyqs/CBSE_2024-25_402_Information_Tech_SQP.pdf"],[5,2,"CBSE 2024-25 — Official CBSE Marking Scheme",284,"CBSE/Class_10/current/Information_Technology_402/current_pyqs/CBSE_2024-25_402_Information_Tech_MS.pdf"],[0,2,"CBSE 2024-25 — Official CBSE Sample Question Paper",951,"CBSE/Class_10/current/Artificial_Intelligence_417/current_pyqs/CBSE_2024-25_417_AI_SQP.pdf"],[0,2,"CBSE 2024-25 — Official CBSE Marking Scheme",789,"CBSE/Class_10/current/Artificial_Intelligence_417/current_pyqs/CBSE_2024-25_417_AI_MS.pdf"]]};

const SAMPLE_FLASHCARDS: Flashcard[] = [
  {
    tag: 'Mathematics / Trigonometry',
    front: 'State the three fundamental trigonometric identities used in CBSE Class 10 proofs.',
    back: '1. sin²θ + cos²θ = 1\n2. 1 + tan²θ = sec²θ\n3. 1 + cot²θ = cosec²θ',
    tip: 'Examiner Note: When stuck on LHS = RHS proofs, express every ratio in terms of sin θ and cos θ.'
  },
  {
    tag: 'Science / Light',
    front: 'Write the Mirror Formula, Lens Formula, and New Cartesian Sign Convention for u and concave f.',
    back: 'Mirror: 1/f = 1/v + 1/u  (m = −v/u)\nLens: 1/f = 1/v − 1/u  (m = +v/u)\nu is always negative; concave focal length f is negative.',
    tip: 'Examiner Note: Lens Power P = 1/f requires f strictly in metres (SI unit: Dioptre).'
  },
  {
    tag: 'Social Science / History',
    front: 'Recall the six key dates: French Revolution, Treaty of Vienna, Jallianwala Bagh, Chauri Chaura, Dandi March, Poona Pact.',
    back: '1789 · 1815 · 1919 (13 Apr) · 1922 (Feb) · 1930 (12 Mar) · 1932',
    tip: 'Examiner Note: Chronological arrangement MCQs frequently test these exact six milestones.'
  },
  {
    tag: 'Artificial Intelligence (417) / Evaluation',
    front: 'In a Confusion Matrix, distinguish Precision vs Recall. Which is prioritised in medical diagnosis?',
    back: 'Precision = TP / (TP + FP)\nRecall = TP / (TP + FN)\nRecall is prioritised because False Negatives (missing an ill patient) carry the highest risk.',
    tip: 'Examiner Note: F1 Score = 2 × (Precision × Recall) / (Precision + Recall).'
  },
  {
    tag: 'Sanskrit (122) / समय-लेखन',
    front: 'संस्कृत में 7:15, 7:30 तथा 7:45 को शुद्ध रूप में लिखिए।',
    back: '7:15 — सपादसप्तवादने\n7:30 — सार्धसप्तवादने\n7:45 — पादोनाष्टवादने',
    tip: 'Examiner Note: 7:45 में पादोन के साथ अगला अंक (अष्ट = 8) प्रयुक्त होता है, सप्त नहीं।'
  }
];

const MINI_QUIZ: MiniQuestion[] = [
  { q: 'Two resistors of 6 Ω and 3 Ω are connected in parallel. Their equivalent resistance is:', opts: ['2 Ω', '9 Ω', '4.5 Ω', '1.5 Ω'], ans: 0, exp: '1/Rp = 1/6 + 1/3 = 3/6 = 1/2, therefore Rp = 2 Ω.' },
  { q: 'If Mean = 20 and Median = 22, using the empirical relationship, Mode equals:', opts: ['26', '24', '18', '28'], ans: 0, exp: '3 Median = Mode + 2 Mean ⇒ Mode = 3(22) − 2(20) = 26.' },
  { q: 'If the roots of quadratic equation kx² − 6x + 1 = 0 are real and equal, then k equals:', opts: ['9', '6', '3', '1'], ans: 0, exp: 'For equal roots, D = b² − 4ac = 0 ⇒ 36 − 4k = 0 ⇒ k = 9.' },
  { q: 'The value of (sin² 30° + cos² 30°) + tan² 45° is:', opts: ['1', '2', '3/2', '0'], ans: 1, exp: 'sin²θ + cos²θ = 1 and tan 45° = 1, so 1 + 1 = 2.' },
  { q: 'HCF(26, 91) is 13. What is LCM(26, 91)?', opts: ['182', '196', '169', '143'], ans: 0, exp: 'LCM = (26 × 91) / 13 = 2 × 91 = 182.' },
  { q: 'The distance of point P(−6, 8) from the origin is:', opts: ['8 units', '10 units', '14 units', '2√7 units'], ans: 1, exp: 'Distance = √((−6)² + 8²) = √(36 + 64) = √100 = 10 units.' },
  { q: 'Which mirror is used as a rear-view mirror in vehicles?', opts: ['Concave mirror', 'Convex mirror', 'Plane mirror', 'Parabolic mirror'], ans: 1, exp: 'Convex mirrors always form erect, diminished images with a wider field of view.' },
  { q: 'What is the SI unit of electrical resistivity?', opts: ['Ohm (Ω)', 'Ohm-metre (Ω·m)', 'Volt/Ampere', 'Watt-hour'], ans: 1, exp: 'From R = ρL/A, ρ = RA/L ⇒ Ω × m² / m = Ω·m.' },
  { q: 'Which gas is released when dilute HCl reacts with zinc granules?', opts: ['Oxygen', 'Carbon dioxide', 'Hydrogen', 'Chlorine'], ans: 2, exp: 'Zn + 2HCl → ZnCl₂ + H₂↑ (burns with a pop sound).' },
  { q: 'The breakdown of pyruvate into CO₂, water and energy takes place in:', opts: ['Cytoplasm', 'Mitochondria', 'Chloroplast', 'Nucleus'], ans: 1, exp: 'Aerobic respiration completes inside mitochondria, releasing 38 ATP.' },
  { q: 'Who led the Salt March from Sabarmati Ashram to Dandi in March 1930?', opts: ['Jawaharlal Nehru', 'Mahatma Gandhi', 'Subhas Chandra Bose', 'Sardar Patel'], ans: 1, exp: 'Mahatma Gandhi marched 240 miles to Dandi to break the Salt Law on 6 April 1930.' },
  { q: 'Which soil is ideal for growing cotton in the Deccan plateau?', opts: ['Alluvial soil', 'Black (Regur) soil', 'Laterite soil', 'Arid soil'], ans: 1, exp: 'Black soil is rich in moisture retention and calcium carbonate, ideal for cotton.' }
];

function buildRandomizedMiniQuiz(count = 5, sourcePool: MiniQuestion[] = MINI_QUIZ): MiniQuestion[] {
  const pool = [...(sourcePool.length > 0 ? sourcePool : MINI_QUIZ)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length)).map((item) => {
    const pairs = item.opts.map((text, idx) => ({ text, isCorrect: idx === item.ans }));
    for (let i = pairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
    }
    return {
      q: item.q,
      opts: pairs.map((p) => p.text),
      ans: pairs.findIndex((p) => p.isCorrect),
      exp: item.exp
    };
  });
}

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
    :host {
      display: block;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    }
    .font-serif-display {
      font-family: 'Instrument Serif', Georgia, serif;
      letter-spacing: -0.02em;
    }
    .font-mono-tech {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
    }
    .device-bezel {
      box-shadow: 0 28px 60px -24px rgba(17, 17, 16, 0.25), 0 0 0 1px rgba(17, 17, 16, 0.10);
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `],
  template: `
    <div [class]="darkMode()
      ? 'min-h-screen bg-[#0E0E0D] text-[#F2F1EC] transition-colors duration-200'
      : 'min-h-screen bg-[#F7F6F2] text-[#141413] transition-colors duration-200'">

      @if (toastMsg()) {
        <div class="fixed bottom-5 right-5 z-50 border border-[#C84B25] bg-[#141413] px-4 py-3 font-mono-tech text-xs text-[#F7F6F2] shadow-lg">
          {{ toastMsg() }}
        </div>
      }

      <!-- Architectural Top Bar -->
      <header [class]="darkMode()
        ? 'sticky top-0 z-40 border-b border-[#252522] bg-[#0E0E0D]/95 backdrop-blur'
        : 'sticky top-0 z-40 border-b border-[#E3E1D8] bg-[#F7F6F2]/95 backdrop-blur'">
        <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#top" class="flex items-center gap-3">
            <span class="flex h-8 w-8 items-center justify-center bg-[#C84B25] font-serif-display text-xl text-white">S</span>
            <div class="leading-none">
              <div class="text-sm font-bold tracking-tight">StudyBuddy</div>
              <div class="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider opacity-60">CBSE X · v2.3.0</div>
            </div>
          </a>

          <nav class="hidden items-center gap-6 text-xs font-semibold uppercase tracking-wider opacity-75 md:flex">
            <a href="#library" class="hover:text-[#C84B25] transition">Archive (237)</a>
            <a href="#cbse" class="hover:text-[#C84B25] transition">Datesheet &amp; News</a>
            <a href="#tutor" class="hover:text-[#C84B25] transition">AI Tutor</a>
            <a href="#demo" class="hover:text-[#C84B25] transition">Study Desk</a>
            <a href="#leaderboard" class="hover:text-[#C84B25] transition">Leaderboard</a>
          </nav>

          <div class="flex items-center gap-2">
            @if (isSignedIn()) {
              <button type="button" (click)="openLoginModal()"
                [class]="darkMode()
                  ? 'border border-[#2E2E2A] bg-[#171715] px-3 py-1.5 font-mono-tech text-[11px] text-[#F2F1EC] hover:border-[#C84B25] transition'
                  : 'border border-[#D8D5CA] bg-white px-3 py-1.5 font-mono-tech text-[11px] text-[#141413] hover:border-[#141413] transition'">
                <span class="font-semibold">{{ selfProfile().name }}</span>
                <span class="ml-1.5 opacity-60 hidden sm:inline">&#64;{{ studentUsername() }}</span>
              </button>
            } @else {
              <button type="button" (click)="openLoginModal()"
                [class]="darkMode()
                  ? 'border border-[#C84B25] bg-[#171715] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#F2F1EC] hover:bg-[#C84B25] transition'
                  : 'border border-[#141413] bg-white px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#141413] hover:bg-[#141413] hover:text-white transition'">
                Sign In
              </button>
            }
            <button type="button" (click)="toggleTheme()" aria-label="Toggle theme"
              [class]="darkMode()
                ? 'border border-[#2E2E2A] bg-[#171715] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#D6D4CC] hover:border-[#C84B25] transition'
                : 'border border-[#D8D5CA] bg-white px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#3F3E3A] hover:border-[#141413] transition'">
              {{ darkMode() ? 'Light' : 'Dark' }}
            </button>
            <a href="https://github.com/AADI-playz23/study-app/releases/latest" target="_blank" rel="noopener noreferrer"
              class="bg-[#141413] px-3.5 py-2 text-xs font-semibold text-[#F7F6F2] hover:bg-[#C84B25] transition dark:bg-[#F2F1EC] dark:text-[#0E0E0D] dark:hover:bg-[#E86A42] dark:hover:text-white">
              Get App
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        <!-- Asymmetric Editorial Hero -->
        <section [class]="darkMode() ? 'border-b border-[#252522] py-14 sm:py-20' : 'border-b border-[#E3E1D8] py-14 sm:py-20'">
          <div class="mx-auto grid max-w-6xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <!-- Left Editorial Column -->
            <div class="space-y-8 lg:col-span-7">
              <div class="flex flex-wrap items-center gap-3 font-mono-tech text-[11px] uppercase tracking-widest opacity-70">
                <span class="inline-block h-1.5 w-1.5 bg-[#C84B25]"></span>
                <span>Session 2026–27</span>
                <span>/</span>
                <span>Android 10+ &amp; Windows PC</span>
                <span>/</span>
                <span>Zero Ads · Zero Login</span>
              </div>

              <h1 class="font-serif-display text-5xl font-normal leading-[1.02] sm:text-6xl lg:text-[72px]">
                Quiet, focused preparation for <span class="italic text-[#C84B25]">Class 10 Boards.</span>
              </h1>

              <p class="max-w-xl text-base leading-relaxed opacity-75">
                Most study apps bury students under pop-ups, ₹699 paywalls, and 120 MB downloads. StudyBuddy is a lightweight offline-first Android &amp; Windows workspace uniting all <strong>11 CBSE subjects (237 PDFs)</strong>, <strong>Daily &amp; Weekly offline tests</strong>, <strong>60 active-recall flashcards</strong>, and a <strong>peer leaderboard</strong>.
              </p>

              <!-- Editorial Action Row -->
              <div class="flex flex-wrap items-center gap-3 pt-1">
                <a [href]="androidDownloadUrl()" target="_blank" rel="noopener noreferrer"
                  class="inline-flex items-center gap-2.5 bg-[#C84B25] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#AD3E1D] transition">
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Android APK ({{ latestReleaseVersion() }})
                </a>
                <a [href]="windowsDownloadUrl()" target="_blank" rel="noopener noreferrer"
                  [class]="darkMode()
                    ? 'inline-flex items-center gap-2.5 border border-[#C84B25] bg-[#161614] px-5 py-3.5 text-sm font-semibold text-[#F2F1EC] hover:bg-[#C84B25] hover:text-white transition'
                    : 'inline-flex items-center gap-2.5 border border-[#141413] bg-[#141413] px-5 py-3.5 text-sm font-semibold text-white hover:bg-[#C84B25] hover:border-[#C84B25] transition'">
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                  Windows PC ({{ latestReleaseVersion() }})
                </a>
                <a href="#library"
                  [class]="darkMode()
                    ? 'inline-flex items-center gap-2 border border-[#2E2E2A] bg-[#161614] px-5 py-3.5 text-sm font-semibold hover:border-[#F2F1EC] transition'
                    : 'inline-flex items-center gap-2 border border-[#D4D1C6] bg-white px-5 py-3.5 text-sm font-semibold hover:border-[#141413] transition'">
                  Browse 237 PDFs
                </a>
                <a href="https://github.com/AADI-playz23/study-app" target="_blank" rel="noopener noreferrer"
                  class="px-3 py-3 font-mono-tech text-xs uppercase tracking-wider underline underline-offset-4 opacity-75 hover:text-[#C84B25] hover:opacity-100">
                  Source Repo
                </a>
              </div>

              <!-- Monospace Countdown & Metric Ledger -->
              <div [class]="darkMode() ? 'border border-[#252522] bg-[#151513]' : 'border border-[#DDDAD0] bg-white'">
                <div [class]="darkMode()
                  ? 'flex items-center justify-between border-b border-[#252522] px-4 py-2.5 font-mono-tech text-[11px] uppercase tracking-wider opacity-70'
                  : 'flex items-center justify-between border-b border-[#E7E4DB] px-4 py-2.5 font-mono-tech text-[11px] uppercase tracking-wider opacity-70'">
                  <span>CBSE Board Exam · 15 Feb 2027</span>
                  <span class="text-[#C84B25]">Live Timer</span>
                </div>
                <div class="grid grid-cols-4 divide-x divide-[#E7E4DB] dark:divide-[#252522]">
                  <div class="px-4 py-3.5">
                    <div class="font-mono-tech text-2xl font-semibold">{{ countdown().days }}</div>
                    <div class="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider opacity-55">Days</div>
                  </div>
                  <div class="px-4 py-3.5">
                    <div class="font-mono-tech text-2xl font-semibold">{{ countdown().hours }}</div>
                    <div class="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider opacity-55">Hours</div>
                  </div>
                  <div class="px-4 py-3.5">
                    <div class="font-mono-tech text-2xl font-semibold">{{ countdown().mins }}</div>
                    <div class="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider opacity-55">Mins</div>
                  </div>
                  <div class="px-4 py-3.5">
                    <div class="font-mono-tech text-2xl font-semibold text-[#C84B25]">{{ countdown().secs }}</div>
                    <div class="mt-0.5 font-mono-tech text-[10px] uppercase tracking-wider opacity-55">Secs</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Interactive Android Preview -->
            <div class="flex justify-center lg:col-span-5 lg:justify-end">
              <div [class]="darkMode()
                ? 'device-bezel w-full max-w-[340px] overflow-hidden rounded-[1.75rem] border border-[#2E2E2A] bg-[#141412]'
                : 'device-bezel w-full max-w-[340px] overflow-hidden rounded-[1.75rem] border border-[#141413]/15 bg-white'">
                <!-- Device Top Strip -->
                <div class="flex items-center justify-between border-b border-[#252522] bg-[#141413] px-5 py-2.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#D6D4CC]">
                  <span>StudyBuddy · 2.1.0</span>
                  <span class="text-[#56C288]">Offline Ready</span>
                </div>

                <!-- Interactive App Screen -->
                <div [class]="darkMode() ? 'h-[400px] overflow-y-auto bg-[#0F0F0E] p-4' : 'h-[400px] overflow-y-auto bg-[#F7F6F2] p-4'">
                  @if (activePhoneTab() === 'home') {
                    <div class="space-y-3">
                      <div class="bg-[#141413] p-4 text-[#F7F6F2]">
                        <div class="font-mono-tech text-[10px] uppercase tracking-wider text-[#A8A69E]">CBSE Class 10 · 2026–27</div>
                        <div class="mt-1 font-serif-display text-2xl">Board Readiness</div>
                        <div class="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 font-mono-tech text-[11px]">
                          <div><span class="opacity-60">Streak</span><div class="font-semibold text-[#E86A42]">14 days</div></div>
                          <div><span class="opacity-60">Focus Today</span><div class="font-semibold">50 mins</div></div>
                        </div>
                        <div class="mt-3">
                          <div class="flex justify-between font-mono-tech text-[10px] opacity-70"><span>Mastery</span><span>68 / 237</span></div>
                          <div class="mt-1 h-1 w-full bg-white/15"><div class="h-1 w-[29%] bg-[#C84B25]"></div></div>
                        </div>
                      </div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3 text-xs' : 'border border-[#E3E1D8] bg-white p-3 text-xs'">
                        <div class="flex justify-between font-semibold"><span>Mathematics (Standard)</span><span class="font-mono-tech text-[11px] opacity-60">21 PDFs</span></div>
                        <div class="mt-2 h-1 bg-[#E3E1D8] dark:bg-[#252522]"><div class="h-1 w-[65%] bg-[#141413] dark:bg-[#F2F1EC]"></div></div>
                      </div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3 text-xs' : 'border border-[#E3E1D8] bg-white p-3 text-xs'">
                        <div class="flex justify-between font-semibold"><span>Science (086)</span><span class="font-mono-tech text-[11px] opacity-60">20 PDFs</span></div>
                        <div class="mt-2 h-1 bg-[#E3E1D8] dark:bg-[#252522]"><div class="h-1 w-[55%] bg-[#1B6B4A]"></div></div>
                      </div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3 text-xs' : 'border border-[#E3E1D8] bg-white p-3 text-xs'">
                        <div class="flex justify-between font-semibold"><span>Social Science (087)</span><span class="font-mono-tech text-[11px] opacity-60">31 PDFs</span></div>
                        <div class="mt-2 h-1 bg-[#E3E1D8] dark:bg-[#252522]"><div class="h-1 w-[42%] bg-[#C84B25]"></div></div>
                      </div>
                    </div>
                  } @else if (activePhoneTab() === 'tests') {
                    <div class="space-y-3">
                      <div class="bg-[#C84B25] p-4 text-white">
                        <div class="flex justify-between font-mono-tech text-[10px] uppercase tracking-wider"><span>Daily Sprint</span><span>+25 XP</span></div>
                        <div class="mt-1 font-serif-display text-2xl">10-Question Board Test</div>
                        <div class="mt-1 text-xs text-white/85">All subjects · 10 mins · 100% offline</div>
                      </div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3.5 text-xs' : 'border border-[#E3E1D8] bg-white p-3.5 text-xs'">
                        <div class="flex justify-between font-bold"><span>Weekly Full Mega Mock</span><span class="font-mono-tech text-[#C84B25]">25 Qs</span></div>
                        <p class="mt-1 opacity-65">25-min timed exam across all 11 subjects · +60 XP</p>
                      </div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3.5 text-xs' : 'border border-[#E3E1D8] bg-white p-3.5 text-xs'">
                        <div class="font-bold">Mistake Recovery Queue</div>
                        <p class="mt-1 opacity-65">Automatically collects wrong answers for re-testing</p>
                      </div>
                    </div>
                  } @else if (activePhoneTab() === 'focus') {
                    <div class="space-y-3 text-center">
                      <div class="flex justify-center gap-1.5 font-mono-tech text-[10px] uppercase">
                        <span class="bg-[#141413] px-2.5 py-1 text-white dark:bg-[#F2F1EC] dark:text-[#0E0E0D]">25m</span>
                        <span class="border border-[#D8D5CA] px-2.5 py-1 dark:border-[#2E2E2A]">50m</span>
                        <span class="border border-[#D8D5CA] px-2.5 py-1 dark:border-[#2E2E2A]">3h Exam</span>
                      </div>
                      <div [class]="darkMode() ? 'mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-[#C84B25] bg-[#161614]' : 'mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 border-[#C84B25] bg-white'">
                        <div class="font-mono-tech text-2xl font-semibold">25:00</div>
                        <div class="mt-0.5 font-mono-tech text-[10px] uppercase opacity-60">Science</div>
                      </div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3 text-left text-xs' : 'border border-[#E3E1D8] bg-white p-3 text-left text-xs'">
                        <div class="font-mono-tech text-[10px] uppercase text-[#C84B25]">60 Offline Flashcards</div>
                        <div class="mt-1 font-semibold">Mirror vs Lens Sign Convention</div>
                      </div>
                    </div>
                  } @else if (activePhoneTab() === 'ranks') {
                    <div class="space-y-2.5 text-xs">
                      <div class="bg-[#141413] p-3 text-white">
                        <div class="font-mono-tech text-[10px] uppercase text-[#A8A69E]">Your Standing</div>
                        <div class="mt-0.5 font-semibold">Rank #02 · 2,740 XP · Class 10 Board</div>
                      </div>
                      <div [class]="darkMode() ? 'flex justify-between border border-[#252522] bg-[#161614] p-2.5' : 'flex justify-between border border-[#E3E1D8] bg-white p-2.5'">
                        <div><div class="font-semibold">01 · Aarav Sharma</div><div class="font-mono-tech text-[10px] opacity-60">1420 pts · 68 ch · 21d</div></div>
                        <span class="font-mono-tech font-semibold">3960</span>
                      </div>
                      <div class="flex justify-between border border-[#C84B25] bg-[#C84B25]/10 p-2.5">
                        <div><div class="font-semibold">02 · You (Class 10)</div><div class="font-mono-tech text-[10px] opacity-75">980 pts · 48 ch · 14d</div></div>
                        <span class="font-mono-tech font-semibold text-[#C84B25]">2740</span>
                      </div>
                      <div [class]="darkMode() ? 'flex justify-between border border-[#252522] bg-[#161614] p-2.5' : 'flex justify-between border border-[#E3E1D8] bg-white p-2.5'">
                        <div><div class="font-semibold">03 · Ananya Verma</div><div class="font-mono-tech text-[10px] opacity-60">890 pts · 42 ch · 12d</div></div>
                        <span class="font-mono-tech font-semibold">2420</span>
                      </div>
                    </div>
                  } @else {
                    <div class="space-y-2.5 text-xs">
                      <div class="font-mono-tech text-[10px] uppercase tracking-wider opacity-60">Saved Locally · Zero Network</div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3' : 'border border-[#E3E1D8] bg-white p-3'">
                        <div class="font-semibold">Ch 8: Introduction to Trigonometry</div>
                        <div class="mt-1 font-mono-tech text-[10px] opacity-60">Resume Page 4 · Night PDF Ready</div>
                      </div>
                      <div [class]="darkMode() ? 'border border-[#252522] bg-[#161614] p-3' : 'border border-[#E3E1D8] bg-white p-3'">
                        <div class="font-semibold">CBSE 2026–27 Official SQP</div>
                        <div class="mt-1 font-mono-tech text-[10px] opacity-60">Science · 15m + 3h Exam Timer</div>
                      </div>
                    </div>
                  }
                </div>

                <!-- Minimal 5-Tab Bar -->
                <div [class]="darkMode() ? 'grid grid-cols-5 border-t border-[#252522] bg-[#141412]' : 'grid grid-cols-5 border-t border-[#E3E1D8] bg-white'">
                  @for (t of phoneTabs; track t.id) {
                    <button type="button" (click)="activePhoneTab.set(t.id)"
                      [class]="activePhoneTab() === t.id
                        ? 'border-t-2 border-[#C84B25] py-2.5 font-mono-tech text-[10px] font-semibold uppercase text-[#C84B25]'
                        : 'border-t-2 border-transparent py-2.5 font-mono-tech text-[10px] uppercase opacity-55 hover:opacity-100'">
                      {{ t.label }}
                    </button>
                  }
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Architectural Numbered Feature Grid -->
        <section id="features" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div class="font-mono-tech text-[11px] uppercase tracking-widest text-[#C84B25]">System Architecture</div>
              <h2 class="mt-2 font-serif-display text-4xl sm:text-5xl">Six tools students usually install separately.</h2>
            </div>
            <p class="max-w-sm text-sm opacity-70">Designed around active recall, exam-day simulation, and zero distraction.</p>
          </div>

          <div [class]="darkMode()
            ? 'mt-10 grid border-l border-t border-[#252522] sm:grid-cols-2 lg:grid-cols-3'
            : 'mt-10 grid border-l border-t border-[#DDDAD0] sm:grid-cols-2 lg:grid-cols-3'">
            @for (f of features; track f.num) {
              <div [class]="darkMode()
                ? 'border-b border-r border-[#252522] bg-[#121210] p-7'
                : 'border-b border-r border-[#DDDAD0] bg-white p-7'">
                <div class="font-mono-tech text-xs font-semibold text-[#C84B25]">{{ f.num }}</div>
                <h3 class="mt-4 text-lg font-bold tracking-tight">{{ f.title }}</h3>
                <p class="mt-2 text-sm leading-relaxed opacity-70">{{ f.desc }}</p>
              </div>
            }
          </div>
        </section>

        <!-- 237-PDF Archive Explorer -->
        <section id="library" [class]="darkMode() ? 'border-y border-[#252522] bg-[#121210] py-16' : 'border-y border-[#E3E1D8] bg-white py-16'">
          <div class="mx-auto max-w-6xl px-4 sm:px-6">
            <div class="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div class="font-mono-tech text-[11px] uppercase tracking-widest text-[#C84B25]">Live Repository Index</div>
                <h2 class="mt-2 font-serif-display text-4xl sm:text-5xl">Complete {{ allItems().length }}-PDF Archive</h2>
              </div>
              <span class="border border-[#1B6B4A]/40 bg-[#1B6B4A]/10 px-3 py-1 font-mono-tech text-[11px] font-medium text-[#1B6B4A] dark:text-[#56C288]">
                {{ catalogBadge() }}
              </span>
            </div>

            <!-- Search & Category Filter Row -->
            <div class="mt-7 flex flex-col gap-3 sm:flex-row">
              <input type="text" [value]="searchQuery()" (input)="onSearch($event)"
                placeholder="Filter by chapter, topic, SQP, Sanskrit, Python, Trigonometry..."
                [class]="darkMode()
                  ? 'flex-1 border border-[#2E2E2A] bg-[#0E0E0D] px-4 py-2.5 text-sm outline-none focus:border-[#C84B25]'
                  : 'flex-1 border border-[#D4D1C6] bg-[#F7F6F2] px-4 py-2.5 text-sm outline-none focus:border-[#141413]'" />
              <div class="flex flex-wrap gap-1.5">
                @for (c of categoryFilters; track c.id) {
                  <button type="button" (click)="selectCategory(c.id)"
                    [class]="activeCategory() === c.id
                      ? 'bg-[#141413] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-white dark:bg-[#F2F1EC] dark:text-[#0E0E0D]'
                      : (darkMode() ? 'border border-[#2E2E2A] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#B8B6AE]' : 'border border-[#D8D5CA] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#575651]')">
                    {{ c.label }}
                  </button>
                }
              </div>
            </div>

            <!-- Subject Rail -->
            <div class="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
              <button type="button" (click)="selectSubject('ALL')"
                [class]="activeSubject() === 'ALL'
                  ? 'shrink-0 bg-[#C84B25] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium text-white'
                  : (darkMode() ? 'shrink-0 border border-[#2A2A27] px-3.5 py-1.5 font-mono-tech text-[11px] text-[#C4C2BA]' : 'shrink-0 border border-[#DDDAD0] px-3.5 py-1.5 font-mono-tech text-[11px] text-[#4A4944]')">
                All Subjects ({{ allItems().length }})
              </button>
              @for (s of subjectList(); track s) {
                <button type="button" (click)="selectSubject(s)"
                  [class]="activeSubject() === s
                    ? 'shrink-0 bg-[#C84B25] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium text-white'
                    : (darkMode() ? 'shrink-0 border border-[#2A2A27] px-3.5 py-1.5 font-mono-tech text-[11px] text-[#C4C2BA]' : 'shrink-0 border border-[#DDDAD0] px-3.5 py-1.5 font-mono-tech text-[11px] text-[#4A4944]')">
                  {{ s }} ({{ subjectCount(s) }})
                </button>
              }
            </div>

            <div class="mt-4 flex items-center justify-between font-mono-tech text-xs opacity-65">
              <span>Showing {{ visibleItems().length }} of {{ filteredItems().length }} documents</span>
              @if (activeSubject() !== 'ALL' || activeCategory() !== 'ALL' || searchQuery().trim().length > 0) {
                <button type="button" (click)="resetFilters()" class="text-[#C84B25] underline underline-offset-4">Reset filters</button>
              }
            </div>

            <!-- Clean Document Ledger Grid -->
            <div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              @for (item of visibleItems(); track item.url) {
                <div [class]="darkMode()
                  ? 'flex flex-col justify-between border border-[#252522] bg-[#0E0E0D] p-4 hover:border-[#C84B25] transition'
                  : 'flex flex-col justify-between border border-[#E3E1D8] bg-[#F7F6F2]/60 p-4 hover:border-[#141413] transition'">
                  <div>
                    <div class="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider">
                      <span class="text-[#C84B25]">{{ categoryLabel(item.category) }}</span>
                      <span class="opacity-55">{{ formatSize(item.sizeKb) }}</span>
                    </div>
                    <div class="mt-2 text-xs font-medium opacity-65">{{ item.subject }}</div>
                    <h3 class="mt-0.5 text-sm font-semibold leading-snug">{{ item.title }}</h3>
                  </div>
                  <div class="mt-4 border-t border-[#E3E1D8] pt-2.5 dark:border-[#252522]">
                    <a [href]="item.url" target="_blank" rel="noopener noreferrer"
                      class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider hover:text-[#C84B25] transition">
                      Open PDF →
                    </a>
                  </div>
                </div>
              } @empty {
                <div class="col-span-full border border-dashed border-[#C8C5BA] p-10 text-center text-sm opacity-65 dark:border-[#2E2E2A]">
                  No documents match this filter.
                </div>
              }
            </div>

            @if (filteredItems().length > visibleLimit()) {
              <div class="mt-7 text-center">
                <button type="button" (click)="showMore()"
                  [class]="darkMode()
                    ? 'border border-[#2E2E2A] bg-[#161614] px-6 py-2.5 font-mono-tech text-xs uppercase tracking-wider hover:border-[#F2F1EC]'
                    : 'border border-[#141413] bg-white px-6 py-2.5 font-mono-tech text-xs uppercase tracking-wider hover:bg-[#141413] hover:text-white transition'">
                  Load More ({{ filteredItems().length - visibleLimit() }} remaining)
                </button>
              </div>
            }
          </div>
        </section>

        <!-- Interactive Study Desk (Index Card + OMR Mini Quiz) -->
        <section id="demo" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div class="font-mono-tech text-[11px] uppercase tracking-widest text-[#C84B25]">Interactive Study Desk</div>
          <h2 class="mt-2 font-serif-display text-4xl sm:text-5xl">Try active recall before installing.</h2>

          <div class="mt-9 grid gap-6 lg:grid-cols-2">
            <!-- Physical Index Card Style Flashcard -->
            <div [class]="darkMode() ? 'flex flex-col justify-between border border-[#252522] bg-[#151513] p-6' : 'flex flex-col justify-between border border-[#DDDAD0] bg-white p-6'">
              <div>
                <div class="flex items-center justify-between border-b-2 border-[#C84B25] pb-3 font-mono-tech text-[11px] uppercase tracking-wider">
                  <span>Index Card · Active Recall</span>
                  <span class="opacity-65">{{ fcIndex() + 1 }} / {{ flashcards.length }}</span>
                </div>

                <button type="button" (click)="fcFlipped.set(!fcFlipped())"
                  [class]="darkMode()
                    ? 'mt-5 w-full border border-[#2A2A27] bg-[#0E0E0D] p-6 text-left transition hover:border-[#C84B25]'
                    : 'mt-5 w-full border border-[#E7E4DB] bg-[#FAF9F5] p-6 text-left transition hover:border-[#141413]'">
                  <div class="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider">
                    <span class="text-[#C84B25]">{{ currentCard().tag }}</span>
                    <span class="opacity-55">{{ fcFlipped() ? 'Answer' : 'Click to Reveal' }}</span>
                  </div>
                  <p class="mt-4 min-h-[104px] whitespace-pre-line font-serif-display text-2xl leading-snug">
                    {{ fcFlipped() ? currentCard().back : currentCard().front }}
                  </p>
                  @if (fcFlipped()) {
                    <div class="mt-4 border-l-2 border-[#C84B25] pl-3 text-xs leading-relaxed opacity-80">
                      {{ currentCard().tip }}
                    </div>
                  }
                </button>
              </div>

              <div class="mt-5 flex items-center justify-between gap-2">
                <button type="button" (click)="prevCard()"
                  class="border border-current/25 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-wider hover:border-[#C84B25]">Prev</button>
                <button type="button" (click)="fcFlipped.set(!fcFlipped())"
                  class="bg-[#141413] px-5 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-white hover:bg-[#C84B25] transition dark:bg-[#F2F1EC] dark:text-[#0E0E0D]">Flip Card</button>
                <button type="button" (click)="nextCard()"
                  class="border border-current/25 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-wider hover:border-[#C84B25]">Next</button>
              </div>
            </div>

            <!-- 3-Question OMR Mini Board Quiz -->
            <div [class]="darkMode() ? 'flex flex-col justify-between border border-[#252522] bg-[#151513] p-6' : 'flex flex-col justify-between border border-[#DDDAD0] bg-white p-6'">
              <div>
                <div class="flex items-center justify-between border-b-2 border-[#141413] pb-3 font-mono-tech text-[11px] uppercase tracking-wider dark:border-[#F2F1EC]">
                  <span>{{ dailyQuizDate() ? 'Daily Quiz · ' + dailyQuizDate() : 'Mini Board Check · 5 Random Qs' }}</span>
                  <span class="text-[#C84B25]">Score {{ mqScore() }}/{{ miniQuiz().length }}</span>
                </div>

                @if (mqDone()) {
                  <div class="mt-6 border border-[#1B6B4A]/40 bg-[#1B6B4A]/10 p-6 text-center">
                    <div class="font-mono-tech text-3xl font-semibold text-[#1B6B4A] dark:text-[#56C288]">{{ mqScore() }} / {{ miniQuiz().length }}</div>
                    <div class="mt-2 font-serif-display text-2xl">{{ mqScore() === miniQuiz().length ? 'Full marks.' : 'Solid run.' }}</div>
                    <p class="mt-2 text-xs opacity-75">All 112 offline MCQs, Daily 10-Q Sprints, Weekly 25-Q Mega Mocks, and Mistake Recovery are included in StudyBuddy.</p>
                  </div>
                } @else {
                  <p class="mt-5 text-sm font-semibold leading-relaxed">{{ currentQuiz().q }}</p>
                  <div class="mt-4 space-y-2">
                    @for (opt of currentQuiz().opts; track opt; let idx = $index) {
                      <button type="button" (click)="chooseOption(idx)" [disabled]="mqSelected() !== null" [class]="optionClass(idx)">
                        <span class="mr-2 font-mono-tech text-[11px] opacity-65">{{ optionLetter(idx) }}.</span>{{ opt }}
                      </button>
                    }
                  </div>
                  @if (mqSelected() !== null) {
                    <div class="mt-4 border-l-2 border-[#1B6B4A] pl-3 text-xs leading-relaxed opacity-85">
                      {{ mqSelected() === currentQuiz().ans ? 'Correct — ' : 'Answer: ' }}{{ currentQuiz().exp }}
                    </div>
                  }
                }
              </div>

              <div class="mt-5 flex items-center justify-between">
                <span class="font-mono-tech text-[10px] uppercase tracking-wider opacity-55">CBSE +1 · No Negative Marking</span>
                @if (mqDone()) {
                  <button type="button" (click)="restartQuiz()" class="bg-[#C84B25] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-white">Retry</button>
                } @else if (mqSelected() !== null) {
                  <button type="button" (click)="nextQuizQuestion()" class="bg-[#141413] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-white dark:bg-[#F2F1EC] dark:text-[#0E0E0D]">
                    {{ mqIndex() === miniQuiz().length - 1 ? 'View Result' : 'Next →' }}
                  </button>
                }
              </div>
            </div>
          </div>
        </section>

        <!-- Clean Monochrome Comparison Ledger -->
        <section id="compare" [class]="darkMode() ? 'border-y border-[#252522] bg-[#121210] py-16' : 'border-y border-[#E3E1D8] bg-white py-16'">
          <div class="mx-auto max-w-5xl px-4 sm:px-6">
            <div class="font-mono-tech text-[11px] uppercase tracking-widest text-[#C84B25]">Honest Benchmark</div>
            <h2 class="mt-2 font-serif-display text-4xl sm:text-5xl">Built differently from typical EdTech apps.</h2>

            <div [class]="darkMode() ? 'mt-8 overflow-x-auto border border-[#252522]' : 'mt-8 overflow-x-auto border border-[#DDDAD0]'">
              <table class="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr [class]="darkMode() ? 'border-b border-[#252522] bg-[#171715] font-mono-tech text-[11px] uppercase tracking-wider' : 'border-b border-[#DDDAD0] bg-[#F7F6F2] font-mono-tech text-[11px] uppercase tracking-wider'">
                    <th class="px-5 py-3.5">Dimension</th>
                    <th class="px-5 py-3.5 text-[#C84B25]">StudyBuddy</th>
                    <th class="px-5 py-3.5 opacity-60">Typical CBSE Apps</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#E3E1D8] dark:divide-[#252522]">
                  <tr><td class="px-5 py-3.5 font-medium">Cost &amp; Access</td><td class="px-5 py-3.5 font-semibold text-[#1B6B4A] dark:text-[#56C288]">100% Free · Zero Ads · Zero Paywalls</td><td class="px-5 py-3.5 opacity-65">₹699+/yr paywalls, phone OTP &amp; sales calls</td></tr>
                  <tr><td class="px-5 py-3.5 font-medium">Install Footprint</td><td class="px-5 py-3.5 font-semibold text-[#1B6B4A] dark:text-[#56C288]">3.6 MB · Works completely offline</td><td class="px-5 py-3.5 opacity-65">80–150 MB · Fails without strong Wi-Fi</td></tr>
                  <tr><td class="px-5 py-3.5 font-medium">Daily &amp; Weekly Practice</td><td class="px-5 py-3.5 font-semibold text-[#1B6B4A] dark:text-[#56C288]">112 Offline MCQs + Mistake Recovery</td><td class="px-5 py-3.5 opacity-65">Passive PDF dumps only</td></tr>
                  <tr><td class="px-5 py-3.5 font-medium">PDF Reading Experience</td><td class="px-5 py-3.5 font-semibold text-[#1B6B4A] dark:text-[#56C288]">Night Invert + Page Resume + 3h Exam Timer</td><td class="px-5 py-3.5 opacity-65">Basic white viewer, resets to page 1</td></tr>
                  <tr><td class="px-5 py-3.5 font-medium">Peer Accountability</td><td class="px-5 py-3.5 font-semibold text-[#1B6B4A] dark:text-[#56C288]">Live Student Leaderboard across App &amp; Website</td><td class="px-5 py-3.5 opacity-65">Locked inside paid coaching batches</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Official CBSE 2027 Datesheet & Latest Announcements -->
        <section id="cbse" [class]="darkMode() ? 'border-b border-[#252522] py-16' : 'border-b border-[#E3E1D8] py-16'">
          <div class="mx-auto max-w-6xl px-4 sm:px-6">
            <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div class="font-mono-tech text-[11px] uppercase tracking-widest text-[#C84B25]">Fetched From cbse.gov.in · Official 2026–27</div>
                <h2 class="mt-2 font-serif-display text-4xl sm:text-5xl">Class 10 Datesheet &amp; CBSE Circulars.</h2>
                <p class="mt-2 max-w-2xl text-sm opacity-75">
                  Verified directly from the official CBSE Secondary School Examination 2027 Date Sheet (Circular dated 06 Nov 2026) and live circulars from <code class="font-mono-tech text-xs">cbse.gov.in</code>.
                </p>
              </div>
              <a [href]="officialDatesheetUrl" target="_blank" rel="noopener noreferrer"
                class="inline-flex items-center gap-2 bg-[#141413] px-4 py-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#C84B25] transition dark:bg-[#F2F1EC] dark:text-[#0E0E0D] dark:hover:bg-[#E86A42] dark:hover:text-white">
                Official Datesheet PDF ↗
              </a>
            </div>

            <div class="mt-8 grid gap-8 lg:grid-cols-12">
              <!-- Official Datesheet Table -->
              <div class="lg:col-span-7">
                <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div class="font-mono-tech text-[11px] uppercase tracking-widest opacity-65">CBSE Class X Board Exam 2027 · 10:30 AM IST</div>
                  <div class="flex gap-1.5">
                    <button type="button" (click)="datesheetCoreOnly.set(true)"
                      [class]="datesheetCoreOnly()
                        ? 'bg-[#C84B25] px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase text-white'
                        : (darkMode() ? 'border border-[#2A2A27] px-3 py-1 font-mono-tech text-[10px] uppercase opacity-75' : 'border border-[#DDDAD0] bg-white px-3 py-1 font-mono-tech text-[10px] uppercase opacity-75')">
                      My 11 Subjects
                    </button>
                    <button type="button" (click)="datesheetCoreOnly.set(false)"
                      [class]="!datesheetCoreOnly()
                        ? 'bg-[#C84B25] px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase text-white'
                        : (darkMode() ? 'border border-[#2A2A27] px-3 py-1 font-mono-tech text-[10px] uppercase opacity-75' : 'border border-[#DDDAD0] bg-white px-3 py-1 font-mono-tech text-[10px] uppercase opacity-75')">
                      Full Schedule
                    </button>
                  </div>
                </div>

                <div [class]="darkMode() ? 'overflow-x-auto border border-[#252522] bg-[#151513]' : 'overflow-x-auto border border-[#DDDAD0] bg-white'">
                  <table class="w-full min-w-[520px] text-left text-xs">
                    <thead>
                      <tr [class]="darkMode() ? 'border-b border-[#252522] bg-[#1A1A18] font-mono-tech text-[10px] uppercase tracking-wider' : 'border-b border-[#DDDAD0] bg-[#F7F6F2] font-mono-tech text-[10px] uppercase tracking-wider'">
                        <th class="px-4 py-3">Date &amp; Time</th>
                        <th class="px-4 py-3">Code</th>
                        <th class="px-4 py-3">Subject</th>
                        <th class="px-4 py-3 text-right">Countdown</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-[#E3E1D8] dark:divide-[#252522]">
                      @for (exam of visibleDatesheet(); track exam.isoDate + exam.code) {
                        <tr>
                          <td class="px-4 py-3 align-top">
                            <div class="font-semibold">{{ exam.dayDate }}</div>
                            <div class="mt-0.5 font-mono-tech text-[10px] opacity-60">{{ exam.time }}</div>
                          </td>
                          <td class="px-4 py-3 align-top font-mono-tech text-[11px] font-semibold text-[#C84B25]">{{ exam.code }}</td>
                          <td class="px-4 py-3 align-top">
                            <div class="font-medium">{{ exam.subject }}</div>
                            <div class="mt-0.5 font-mono-tech text-[10px] opacity-55">{{ exam.gapNote }}</div>
                          </td>
                          <td class="px-4 py-3 align-top text-right font-mono-tech text-[11px] font-bold text-[#1B6B4A] dark:text-[#56C288]">
                            {{ daysUntilExam(exam.isoDate) }}
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Latest CBSE Announcements -->
              <div class="lg:col-span-5">
                <div class="mb-3 flex items-center justify-between">
                  <div class="font-mono-tech text-[11px] uppercase tracking-widest opacity-65">Latest &#64; CBSE Official Feed</div>
                  <span class="font-mono-tech text-[10px] uppercase text-[#1B6B4A] dark:text-[#56C288]">{{ cbseNewsBadge() }}</span>
                </div>
                <div [class]="darkMode() ? 'divide-y divide-[#252522] border border-[#252522] bg-[#151513]' : 'divide-y divide-[#E3E1D8] border border-[#DDDAD0] bg-white'">
                  @for (item of cbseNews(); track item.url) {
                    <a [href]="item.url" target="_blank" rel="noopener noreferrer"
                      class="block p-4 transition hover:bg-[#C84B25]/5">
                      <div class="flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-wider">
                        <span class="font-bold text-[#C84B25]">{{ item.tag }}</span>
                        <span class="opacity-60">{{ item.date }}</span>
                      </div>
                      <div class="mt-1 text-sm font-semibold leading-snug">{{ item.title }}</div>
                      <p class="mt-1 text-xs leading-relaxed opacity-70">{{ item.summary }}</p>
                      <div class="mt-2 font-mono-tech text-[10px] uppercase tracking-wider text-[#1B6B4A] dark:text-[#56C288]">Read Official Circular PDF ↗</div>
                    </a>
                  }
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Ask StudyBuddy — Smart CBSE Class 10 AI Tutor Chatbot -->
        <section id="tutor" [class]="darkMode() ? 'border-b border-[#252522] bg-[#131311] py-16' : 'border-b border-[#E3E1D8] bg-white py-16'">
          <div class="mx-auto max-w-5xl px-4 sm:px-6">
            <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div class="font-mono-tech text-[11px] uppercase tracking-widest text-[#C84B25]">Instant Study Assistant · Zero Login · Works Offline</div>
                <h2 class="mt-2 font-serif-display text-4xl sm:text-5xl">Ask StudyBuddy Tutor.</h2>
                <p class="mt-2 max-w-2xl text-sm opacity-75">
                  Ask doubts across all 11 CBSE Class 10 subjects, solve quadratic equations step-by-step, check your 2027 exam dates, or pull up any chapter PDF or SQP instantly.
                </p>
              </div>
              <button type="button" (click)="clearChat()"
                class="self-start border border-current/20 px-3.5 py-2 font-mono-tech text-[10px] uppercase tracking-wider hover:border-[#C84B25] hover:text-[#C84B25] transition sm:self-auto">
                Clear Chat
              </button>
            </div>

            <!-- Quick Suggested Prompts -->
            <div class="mt-6 flex flex-wrap gap-2">
              @for (prompt of quickPrompts; track prompt) {
                <button type="button" (click)="askQuickPrompt(prompt)"
                  [class]="darkMode()
                    ? 'border border-[#2A2A27] bg-[#171715] px-3 py-1.5 font-mono-tech text-[11px] text-[#D6D4CC] hover:border-[#C84B25] hover:text-[#E86A42] transition'
                    : 'border border-[#DDDAD0] bg-[#F7F6F2] px-3 py-1.5 font-mono-tech text-[11px] text-[#3F3E3A] hover:border-[#141413] transition'">
                  {{ prompt }}
                </button>
              }
            </div>

            <!-- Chat Transcript Window -->
            <div [class]="darkMode()
              ? 'mt-5 border border-[#252522] bg-[#0E0E0D]'
              : 'mt-5 border border-[#DDDAD0] bg-[#FAF9F5]'">
              <div class="max-h-[420px] space-y-4 overflow-y-auto p-5">
                @for (msg of chatMessages(); track msg.id) {
                  <div [class]="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'">
                    <div [class]="msg.role === 'user'
                      ? 'max-w-[85%] bg-[#141413] px-4 py-3 text-sm text-[#F7F6F2] dark:bg-[#C84B25] dark:text-white'
                      : (darkMode()
                        ? 'max-w-[90%] border border-[#252522] bg-[#171715] px-4 py-3 text-sm text-[#F2F1EC]'
                        : 'max-w-[90%] border border-[#E3E1D8] bg-white px-4 py-3 text-sm text-[#141413]')">
                      <div class="mb-1 flex items-center justify-between gap-4 font-mono-tech text-[10px] uppercase tracking-wider opacity-60">
                        <span>{{ msg.role === 'user' ? selfProfile().name : 'StudyBuddy Tutor' }}</span>
                        <span>{{ msg.time }}</span>
                      </div>
                      <div class="whitespace-pre-line leading-relaxed">{{ msg.text }}</div>
                      @if (msg.links && msg.links.length > 0) {
                        <div class="mt-3 flex flex-wrap gap-2 border-t border-current/10 pt-2.5">
                          @for (lnk of msg.links; track lnk.url) {
                            <a [href]="lnk.url" target="_blank" rel="noopener noreferrer"
                              class="border border-[#C84B25] px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-[#C84B25] hover:bg-[#C84B25] hover:text-white transition">
                              {{ lnk.label }} ↗
                            </a>
                          }
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>

              <!-- Input Bar -->
              <form (submit)="submitChat($event)" [class]="darkMode() ? 'flex border-t border-[#252522] bg-[#151513]' : 'flex border-t border-[#DDDAD0] bg-white'">
                <input type="text" [value]="chatInput()" (input)="onChatInput($event)"
                  placeholder="Ask any Class 10 doubt, e.g. 'solve x^2 - 5x + 6 = 0' or 'When is Science exam?'"
                  class="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm outline-none" />
                <button type="submit"
                  class="bg-[#C84B25] px-6 py-3.5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#AD3E1D] transition">
                  Ask
                </button>
              </form>
            </div>
          </div>
        </section>

        <!-- Live Student Leaderboard -->
        <section id="leaderboard" class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div class="font-mono-tech text-[11px] uppercase tracking-widest text-[#C84B25]">CBSE Class 10 · Live Rankings</div>
              <h2 class="mt-2 font-serif-display text-4xl sm:text-5xl">Student Leaderboard.</h2>
              <p class="mt-2 max-w-2xl text-sm opacity-75">
                Sign in with your Student Username to appear on the leaderboard. Already using the StudyBuddy Android app? Sign in with your same username to automatically load your app rank and progress.
              </p>
            </div>
            <div class="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider">
              <span [class]="liveState() === 'connected'
                ? 'inline-block h-2 w-2 rounded-full bg-[#1B6B4A]'
                : liveState() === 'connecting'
                  ? 'inline-block h-2 w-2 rounded-full bg-[#D97706]'
                  : 'inline-block h-2 w-2 rounded-full bg-[#8A8880]'"></span>
              <span>{{ liveStatusLabel() }}</span>
            </div>
          </div>

          <!-- Student Account & Class Batch Bar -->
          <div [class]="darkMode()
            ? 'mt-8 grid gap-5 border border-[#252522] bg-[#151513] p-5 lg:grid-cols-12'
            : 'mt-8 grid gap-5 border border-[#DDDAD0] bg-white p-5 lg:grid-cols-12'">
            <!-- Student Profile / Sign In -->
            <div class="space-y-3 lg:col-span-7">
              @if (isSignedIn()) {
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="font-mono-tech text-[10px] uppercase tracking-widest opacity-60">Signed In Student</div>
                    <div class="mt-0.5 flex items-center gap-2">
                      <span class="text-base font-semibold">{{ selfProfile().name }}</span>
                      <span class="font-mono-tech text-xs opacity-60">&#64;{{ studentUsername() }}</span>
                      @if (appProgressSynced()) {
                        <span class="border border-[#1B6B4A] px-1.5 py-0.5 font-mono-tech text-[9px] uppercase text-[#1B6B4A] dark:text-[#56C288]">App Progress Loaded</span>
                      }
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button type="button" (click)="openLoginModal()"
                      [class]="darkMode() ? 'border border-[#2A2A27] px-2.5 py-1 font-mono-tech text-[10px] uppercase hover:border-[#C84B25]' : 'border border-[#DDDAD0] px-2.5 py-1 font-mono-tech text-[10px] uppercase hover:border-[#141413]'">
                      Switch Account
                    </button>
                    <button type="button" (click)="signOutStudent()"
                      class="font-mono-tech text-[10px] uppercase tracking-wider opacity-60 hover:text-[#C84B25] hover:opacity-100">
                      Sign Out
                    </button>
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-2 font-mono-tech text-[11px]">
                  <span [class]="darkMode() ? 'border border-[#2A2A27] px-2.5 py-1' : 'border border-[#E3E1D8] bg-[#FAF9F5] px-2.5 py-1'">
                    Quiz: <strong>{{ selfProfile().quizPoints }} pts</strong>
                  </span>
                  <span [class]="darkMode() ? 'border border-[#2A2A27] px-2.5 py-1' : 'border border-[#E3E1D8] bg-[#FAF9F5] px-2.5 py-1'">
                    Mastery: <strong>{{ selfProfile().chaptersMastered }} ch</strong>
                  </span>
                  <span [class]="darkMode() ? 'border border-[#2A2A27] px-2.5 py-1' : 'border border-[#E3E1D8] bg-[#FAF9F5] px-2.5 py-1'">
                    Streak: <strong>{{ selfProfile().longestStreak }}d</strong>
                  </span>
                  <button type="button" (click)="logChapterMastered()"
                    class="border border-[#1B6B4A] px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase text-[#1B6B4A] hover:bg-[#1B6B4A] hover:text-white transition dark:text-[#56C288] dark:border-[#56C288]">
                    +1 Ch Mastered
                  </button>
                </div>
              } @else {
                <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div class="font-mono-tech text-[10px] uppercase tracking-widest text-[#C84B25]">Student Account</div>
                    <div class="mt-1 text-base font-semibold">Join the Class 10 Leaderboard</div>
                    <p class="mt-1 text-xs opacity-70">
                      Create a local student profile or enter your StudyBuddy App username to fetch your live rank and progress.
                    </p>
                  </div>
                  <button type="button" (click)="openLoginModal()"
                    class="shrink-0 bg-[#141413] px-4 py-2.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#C84B25] transition dark:bg-[#F2F1EC] dark:text-[#0E0E0D] dark:hover:bg-[#E86A42] dark:hover:text-white">
                    Student Sign In
                  </button>
                </div>
              }
            </div>

            <!-- Class / Batch Switcher -->
            <div [class]="darkMode() ? 'space-y-3 border-t border-[#252522] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0' : 'space-y-3 border-t border-[#E3E1D8] pt-4 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0'">
              <div class="font-mono-tech text-[10px] uppercase tracking-widest opacity-60">Class / Batch Group</div>
              <div class="flex gap-2">
                <input type="text" [value]="roomDraft()" (input)="onRoomInput($event)" maxlength="24"
                  placeholder="CBSE10-GLOBAL"
                  [class]="darkMode()
                    ? 'flex-1 border border-[#2A2A27] bg-[#0E0E0D] px-3 py-2 font-mono-tech text-xs uppercase text-[#F2F1EC] outline-none focus:border-[#C84B25]'
                    : 'flex-1 border border-[#DDDAD0] bg-[#FAF9F5] px-3 py-2 font-mono-tech text-xs uppercase text-[#141413] outline-none focus:border-[#141413]'" />
                <button type="button" (click)="joinClassGroup()"
                  class="bg-[#C84B25] px-3.5 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#AD3E1D] transition">
                  Switch
                </button>
              </div>
              <div class="font-mono-tech text-[11px] opacity-65">
                Current group: <strong>{{ activeRoom() }}</strong> · Use your school or batch code to compete with classmates.
              </div>
            </div>
          </div>

          <!-- Sort Tabs -->
          <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap gap-1.5">
              @for (s of sortOptions; track s.id) {
                <button type="button" (click)="setLeaderboardSort(s.id)"
                  [class]="leaderboardSort() === s.id
                    ? 'bg-[#141413] px-3.5 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-white dark:bg-[#F2F1EC] dark:text-[#0E0E0D]'
                    : (darkMode()
                      ? 'border border-[#2A2A27] bg-[#151513] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#B8B6AE] hover:border-[#C84B25]'
                      : 'border border-[#DDDAD0] bg-white px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#4A4944] hover:border-[#141413]')">
                  {{ s.label }}
                </button>
              }
            </div>
            <div class="font-mono-tech text-[11px] opacity-60">
              {{ rankedLeaderboard().length }} student(s) in {{ activeRoom() }}
            </div>
          </div>

          <!-- Ranked Leaderboard Table -->
          <div [class]="darkMode() ? 'mt-4 overflow-x-auto border border-[#252522] bg-[#151513]' : 'mt-4 overflow-x-auto border border-[#DDDAD0] bg-white'">
            <table class="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr [class]="darkMode() ? 'border-b border-[#252522] bg-[#1A1A18] font-mono-tech text-[11px] uppercase tracking-wider' : 'border-b border-[#DDDAD0] bg-[#F7F6F2] font-mono-tech text-[11px] uppercase tracking-wider'">
                  <th class="px-5 py-3.5">Rank</th>
                  <th class="px-5 py-3.5">Student</th>
                  <th class="px-5 py-3.5">Quiz Score</th>
                  <th class="px-5 py-3.5">Mastery</th>
                  <th class="px-5 py-3.5">Best Streak</th>
                  <th class="px-5 py-3.5 text-right">Overall XP</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#E3E1D8] dark:divide-[#252522]">
                @if (rankedLeaderboard().length === 0) {
                  <tr>
                    <td colspan="6" class="px-5 py-8 text-center text-sm opacity-65">
                      No students in {{ activeRoom() }} yet. Sign in above to take the #1 spot!
                    </td>
                  </tr>
                } @else {
                  @for (row of rankedLeaderboard(); track row.id) {
                    <tr [class]="row.isSelf ? (darkMode() ? 'bg-[#C84B25]/15' : 'bg-[#C84B25]/10') : ''">
                      <td [class]="row.rank <= 3 ? 'px-5 py-3.5 font-mono-tech text-xs font-bold text-[#C84B25]' : 'px-5 py-3.5 font-mono-tech text-xs font-bold'">
                        #{{ row.rank < 10 ? '0' + row.rank : row.rank }}
                      </td>
                      <td class="px-5 py-3.5">
                        <div class="flex items-center gap-2">
                          <span class="font-semibold">{{ row.name }}</span>
                          @if (row.isSelf) {
                            <span class="bg-[#C84B25] px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase text-white">YOU</span>
                          } @else {
                            <span [class]="row.source === 'app'
                              ? 'border border-[#1B6B4A] px-1.5 py-0.5 font-mono-tech text-[9px] uppercase text-[#1B6B4A] dark:text-[#56C288]'
                              : 'border border-current/25 px-1.5 py-0.5 font-mono-tech text-[9px] uppercase opacity-70'">
                              {{ row.source === 'app' ? 'APP' : row.source === 'win' ? 'PC' : 'WEB' }}
                            </span>
                          }
                        </div>
                      </td>
                      <td class="px-5 py-3.5 font-mono-tech text-xs">
                        {{ row.quizPoints }} pts <span class="opacity-55">({{ row.bestQuizPercent }}%)</span>
                      </td>
                      <td class="px-5 py-3.5 font-mono-tech text-xs">{{ row.chaptersMastered }} ch</td>
                      <td class="px-5 py-3.5 font-mono-tech text-xs">{{ row.longestStreak }}d</td>
                      <td class="px-5 py-3.5 text-right font-mono-tech text-xs font-bold text-[#1B6B4A] dark:text-[#56C288]">
                        {{ row.overallXp }} XP
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
          <p class="mt-3 font-mono-tech text-[11px] opacity-60">
            Complete the Mini Board Quiz above or mark mastered chapters — your rank updates automatically across the StudyBuddy app and website.
          </p>
        </section>
      </main>

      <footer [class]="darkMode() ? 'border-t border-[#252522] py-8 text-center font-mono-tech text-[11px] text-[#8A8880]' : 'border-t border-[#E3E1D8] py-8 text-center font-mono-tech text-[11px] text-[#6E6C66]'">
        StudyBuddy · Free CBSE Class 10 Study Platform (Session 2026–27) · <a [href]="androidDownloadUrl()" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4 hover:text-[#C84B25]">Android APK ({{ latestReleaseVersion() }})</a> · <a [href]="windowsDownloadUrl()" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4 hover:text-[#C84B25]">Windows PC ({{ latestReleaseVersion() }})</a>
      </footer>

      <!-- Local Student Sign In Modal -->
      @if (showLoginModal()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" (click)="closeLoginModal()">
          <div (click)="$event.stopPropagation()"
            [class]="darkMode()
              ? 'w-full max-w-md border border-[#2E2E2A] bg-[#141413] p-6 text-[#F2F1EC] shadow-2xl'
              : 'w-full max-w-md border border-[#D8D5CA] bg-[#F7F6F2] p-6 text-[#141413] shadow-2xl'">
            <div class="flex items-start justify-between gap-4">
              <div>
                <div class="font-mono-tech text-[10px] uppercase tracking-widest text-[#C84B25]">Student Profile</div>
                <h3 class="mt-1 font-serif-display text-3xl">{{ isSignedIn() ? 'Switch Student Account' : 'Student Sign In' }}</h3>
              </div>
              <button type="button" (click)="closeLoginModal()" class="font-mono-tech text-xs uppercase opacity-60 hover:opacity-100">Close</button>
            </div>
            <p class="mt-2 text-xs leading-relaxed opacity-75">
              Saved locally on your device — no password or OTP required. Use the same username as your StudyBuddy Android app to load your app rank and progress automatically.
            </p>
            <div class="mt-5 space-y-4">
              <div>
                <label class="block font-mono-tech text-[10px] uppercase tracking-widest opacity-65">Your Full Name</label>
                <input type="text" [value]="loginNameDraft()" (input)="onLoginNameInput($event)" maxlength="32"
                  placeholder="e.g. Aadarsh Pandey"
                  [class]="darkMode()
                    ? 'mt-1.5 w-full border border-[#2A2A27] bg-[#0E0E0D] px-3 py-2.5 text-sm text-[#F2F1EC] outline-none focus:border-[#C84B25]'
                    : 'mt-1.5 w-full border border-[#DDDAD0] bg-white px-3 py-2.5 text-sm text-[#141413] outline-none focus:border-[#141413]'" />
              </div>
              <div>
                <label class="block font-mono-tech text-[10px] uppercase tracking-widest opacity-65">Student Username (Unique ID)</label>
                <input type="text" [value]="loginUsernameDraft()" (input)="onLoginUsernameInput($event)" maxlength="20"
                  placeholder="e.g. aadarsh10"
                  [class]="darkMode()
                    ? 'mt-1.5 w-full border border-[#2A2A27] bg-[#0E0E0D] px-3 py-2.5 font-mono-tech text-sm text-[#F2F1EC] outline-none focus:border-[#C84B25]'
                    : 'mt-1.5 w-full border border-[#DDDAD0] bg-white px-3 py-2.5 font-mono-tech text-sm text-[#141413] outline-none focus:border-[#141413]'" />
                <div class="mt-1 font-mono-tech text-[10px] opacity-60">Letters, numbers, and underscores only (lowercase).</div>
              </div>
              <div>
                <label class="block font-mono-tech text-[10px] uppercase tracking-widest opacity-65">Class / Batch Code</label>
                <input type="text" [value]="loginRoomDraft()" (input)="onLoginRoomInput($event)" maxlength="24"
                  placeholder="CBSE10-GLOBAL"
                  [class]="darkMode()
                    ? 'mt-1.5 w-full border border-[#2A2A27] bg-[#0E0E0D] px-3 py-2.5 font-mono-tech text-xs uppercase text-[#F2F1EC] outline-none focus:border-[#C84B25]'
                    : 'mt-1.5 w-full border border-[#DDDAD0] bg-white px-3 py-2.5 font-mono-tech text-xs uppercase text-[#141413] outline-none focus:border-[#141413]'" />
              </div>
              @if (loginError()) {
                <div class="font-mono-tech text-[11px] text-[#C84B25]">{{ loginError() }}</div>
              }
              <div class="flex items-center justify-end gap-2 pt-2">
                <button type="button" (click)="closeLoginModal()"
                  [class]="darkMode() ? 'border border-[#2A2A27] px-4 py-2 font-mono-tech text-[11px] uppercase' : 'border border-[#DDDAD0] px-4 py-2 font-mono-tech text-[11px] uppercase'">
                  Cancel
                </button>
                <button type="button" (click)="submitStudentLogin()"
                  class="bg-[#C84B25] px-5 py-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-[#AD3E1D] transition">
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class App implements OnInit, OnDestroy {
  readonly darkMode = signal(false);
  readonly toastMsg = signal<string | null>(null);
  readonly activePhoneTab = signal<PhoneTab>('home');
  readonly phoneTabs: { id: PhoneTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'tests', label: 'Tests' },
    { id: 'focus', label: 'Focus' },
    { id: 'ranks', label: 'Ranks' },
    { id: 'saved', label: 'Saved' }
  ];

  readonly features = [
    { num: '01', title: 'All 11 CBSE Subjects', desc: '164 Books & Solutions, 11 Most Repeated Packs, and 62 Official CBSE SQP & Marking Scheme PDFs — strict 2026–27 syllabus.' },
    { num: '02', title: 'Daily & Weekly Offline Tests', desc: '112 board-pattern MCQs with Daily 10-Q Sprints, Weekly 25-Q Mega Mocks, instant explanations, and Mistake Recovery.' },
    { num: '03', title: 'Live Student Leaderboard', desc: 'Compete with CBSE Class 10 students by Quiz Score, Syllabus Mastery, and Study Streak across the Android app and website.' },
    { num: '04', title: 'Exam-Mode Night PDF Reader', desc: 'Eye-comfort dark PDF invert mode, auto-resume last page, and built-in 15-min Reading + 3-hour Writing CBSE exam timer.' },
    { num: '05', title: 'Focus Timer & 60 Flashcards', desc: 'Pomodoro 25m, Deep Work 50m, and 3h Board Paper presets paired with 60 high-yield active recall flashcards.' },
    { num: '06', title: 'Lightweight & Offline (3.6 MB)', desc: 'One-tap Download All per subject, automatic progress backup across updates, and zero ads or pop-ups.' }
  ];

  readonly categoryFilters: { id: 'ALL' | 'BOOKS_SOLUTIONS' | 'MOST_REPEATED' | 'PYQ'; label: string }[] = [
    { id: 'ALL', label: 'All' },
    { id: 'BOOKS_SOLUTIONS', label: 'Books' },
    { id: 'MOST_REPEATED', label: 'Repeated' },
    { id: 'PYQ', label: 'Official SQPs' }
  ];

  readonly allItems = signal<CatalogItem[]>(
    EMBEDDED_CATALOG.items.map((r) => ({
      subject: EMBEDDED_CATALOG.subjects[r[0]],
      category: EMBEDDED_CATALOG.cats[r[1]] as CatalogItem['category'],
      title: r[2],
      sizeKb: r[3],
      url: RAW_BASE + r[4]
    }))
  );
  readonly catalogBadge = signal('237 PDFs Indexed · v4');
  readonly activeSubject = signal('ALL');
  readonly activeCategory = signal<'ALL' | 'BOOKS_SOLUTIONS' | 'MOST_REPEATED' | 'PYQ'>('ALL');
  readonly searchQuery = signal('');
  readonly visibleLimit = signal(18);

  readonly subjectList = computed(() => Array.from(new Set(this.allItems().map((i) => i.subject))).sort());

  readonly filteredItems = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const subj = this.activeSubject();
    const cat = this.activeCategory();
    return this.allItems().filter((it) => {
      if (subj !== 'ALL' && it.subject !== subj) return false;
      if (cat !== 'ALL' && it.category !== cat) return false;
      if (q && !it.title.toLowerCase().includes(q) && !it.subject.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  readonly visibleItems = computed(() => this.filteredItems().slice(0, this.visibleLimit()));

  readonly countdown = signal({ days: '--', hours: '--', mins: '--', secs: '--' });
  private timerId: ReturnType<typeof setInterval> | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly flashcards = SAMPLE_FLASHCARDS;
  readonly fcIndex = signal(0);
  readonly fcFlipped = signal(false);
  readonly currentCard = computed(() => this.flashcards[this.fcIndex()]);

  readonly miniQuiz = signal<MiniQuestion[]>(buildRandomizedMiniQuiz(5));
  readonly mqIndex = signal(0);
  readonly mqScore = signal(0);
  readonly mqSelected = signal<number | null>(null);
  readonly mqDone = signal(false);
  readonly currentQuiz = computed(() => this.miniQuiz()[this.mqIndex()]);

  // Official CBSE 2027 Datesheet & News Signals
  readonly officialDatesheetUrl = OFFICIAL_DATESHEET_URL;
  readonly datesheetCoreOnly = signal(true);
  readonly cbseNews = signal<CbseNewsItem[]>(INITIAL_CBSE_NEWS);
  readonly cbseNewsBadge = signal('Synced · Dec 2026');
  readonly visibleDatesheet = computed(() =>
    this.datesheetCoreOnly()
      ? CBSE_2027_DATESHEET.filter((r) => r.core)
      : CBSE_2027_DATESHEET
  );

  // StudyBuddy AI Tutor Chatbot Signals
  readonly quickPrompts: string[] = [
    'When is my Maths & Science Board Exam?',
    'Solve x^2 - 5x + 6 = 0',
    'Explain Ohm’s Law & Resistance',
    'Latest CBSE 75% attendance news',
    'AI 417 Confusion Matrix & F1 Score',
    'Give me Science Official SQP PDF'
  ];
  readonly chatInput = signal('');
  private chatSeq = 1;
  readonly chatMessages = signal<ChatMessage[]>([
    {
      id: 1,
      role: 'bot',
      text: 'Hello! I am StudyBuddy Tutor for CBSE Class 10 (2026–27). Ask me any subject concept, formula, quadratic equation (e.g. "solve x^2 - 7x + 12 = 0"), 2027 exam date, latest CBSE circular, or PDF request!',
      time: 'Now'
    }
  ]);

  // Live Leaderboard & Local Student Account State
  readonly latestReleaseVersion = signal('v2.6.0');
  readonly dailyQuizDate = signal('');
  private dailyQuizPool: MiniQuestion[] = [];
  readonly androidDownloadUrl = signal('https://github.com/AADI-playz23/study-app/releases/latest');
  readonly windowsDownloadUrl = signal('https://github.com/AADI-playz23/study-app/releases/latest');

  readonly liveState = signal<P2PState>('offline');
  readonly activeRoom = signal(P2P_DEFAULT_ROOM);
  readonly roomDraft = signal(P2P_DEFAULT_ROOM);
  readonly studentUsername = signal('');
  readonly isSignedIn = computed(() => this.studentUsername().length >= 2);
  readonly appProgressSynced = signal(false);
  readonly showLoginModal = signal(false);
  readonly loginNameDraft = signal('');
  readonly loginUsernameDraft = signal('');
  readonly loginRoomDraft = signal(P2P_DEFAULT_ROOM);
  readonly loginError = signal('');

  readonly leaderboardSort = signal<LeaderboardSortMode>('overall');
  readonly sortOptions: { id: LeaderboardSortMode; label: string }[] = [
    { id: 'overall', label: 'Overall XP' },
    { id: 'quiz', label: 'Quiz Score' },
    { id: 'mastery', label: 'Mastery' },
    { id: 'streak', label: 'Longest Streak' }
  ];

  readonly selfProfile = signal<P2PPeerEntry>({
    id: '',
    name: 'Student',
    quizPoints: 0,
    bestQuizPercent: 0,
    chaptersMastered: 0,
    longestStreak: 1,
    source: 'web',
    updatedAt: Date.now(),
    isSelf: true
  });
  readonly remotePeers = signal<Record<string, P2PPeerEntry>>({});

  private lbPollTimer: ReturnType<typeof setInterval> | null = null;
  private lbPublishTimer: ReturnType<typeof setTimeout> | null = null;

  readonly liveStatusLabel = computed(() => {
    const st = this.liveState();
    if (st === 'connected') return 'Live';
    if (st === 'connecting') return 'Connecting...';
    return 'Offline';
  });

  readonly rankedLeaderboard = computed(() => {
    const signedIn = this.isSignedIn();
    const self = this.selfProfile();
    const others = Object.values(this.remotePeers()).filter((p) => !signedIn || p.id !== self.id);
    const list = signedIn ? [self, ...others] : others;
    const all = list.map((e) => ({ ...e, overallXp: computeOverallXp(e) }));
    const mode = this.leaderboardSort();
    all.sort((a, b) => {
      if (mode === 'quiz') return b.quizPoints - a.quizPoints || b.bestQuizPercent - a.bestQuizPercent;
      if (mode === 'mastery') return b.chaptersMastered - a.chaptersMastered || b.overallXp - a.overallXp;
      if (mode === 'streak') return b.longestStreak - a.longestStreak || b.overallXp - a.overallXp;
      return b.overallXp - a.overallXp || b.quizPoints - a.quizPoints;
    });
    return all.map((item, idx) => ({ ...item, rank: idx + 1 }));
  });

  ngOnInit(): void {
    try {
      const saved = localStorage.getItem('sb_ng_theme');
      if (saved === 'dark') this.darkMode.set(true);
    } catch {}
    this.initP2PProfileAndConnect();
    void this.loadLatestGitHubRelease();
    void this.loadDailyQuizFromGitHub();
    this.tickCountdown();
    this.timerId = setInterval(() => this.tickCountdown(), 1000);

    if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
      fetch('./content.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && Array.isArray(data.items) && data.items.length > 0) {
            this.allItems.set(
              data.items.map((it: { subject: string; category?: string; title: string; sizeKb?: number; url: string }) => ({
                subject: it.subject,
                category: (it.category || 'BOOKS_SOLUTIONS') as CatalogItem['category'],
                title: it.title,
                sizeKb: it.sizeKb || 0,
                url: it.url
              }))
            );
            this.catalogBadge.set(`Live Synced · ${data.items.length} PDFs (v${data.version || 4})`);
          }
        })
        .catch(() => {});

      fetch('./cbse-news.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((newsData) => {
          if (newsData && Array.isArray(newsData.items) && newsData.items.length > 0) {
            this.cbseNews.set(newsData.items);
            this.cbseNewsBadge.set(`Live · ${newsData.updated || 'cbse.gov.in'}`);
          }
        })
        .catch(() => {});
    }
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.closeP2PSocket();
  }

  private tickCountdown(): void {
    const target = new Date('2027-02-17T10:30:00+05:30').getTime();
    const diff = Math.max(0, target - Date.now());
    this.countdown.set({
      days: String(Math.floor(diff / 86400000)),
      hours: String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0'),
      mins: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
      secs: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0')
    });
  }

  toggleTheme(): void {
    const next = !this.darkMode();
    this.darkMode.set(next);
    try { localStorage.setItem('sb_ng_theme', next ? 'dark' : 'light'); } catch {}
  }

  onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.visibleLimit.set(18);
  }

  selectSubject(s: string): void {
    this.activeSubject.set(s);
    this.visibleLimit.set(18);
  }

  selectCategory(c: 'ALL' | 'BOOKS_SOLUTIONS' | 'MOST_REPEATED' | 'PYQ'): void {
    this.activeCategory.set(c);
    this.visibleLimit.set(18);
  }

  resetFilters(): void {
    this.activeSubject.set('ALL');
    this.activeCategory.set('ALL');
    this.searchQuery.set('');
    this.visibleLimit.set(18);
  }

  showMore(): void {
    this.visibleLimit.update((v) => v + 24);
  }

  subjectCount(subject: string): number {
    return this.allItems().filter((i) => i.subject === subject).length;
  }

  categoryLabel(cat: string): string {
    if (cat === 'BOOKS_SOLUTIONS') return 'Book & Solutions';
    if (cat === 'MOST_REPEATED') return 'Most Repeated';
    return 'Official SQP / MS';
  }

  formatSize(kb: number): string {
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
  }

  prevCard(): void {
    this.fcIndex.update((i) => (i - 1 + this.flashcards.length) % this.flashcards.length);
    this.fcFlipped.set(false);
  }

  nextCard(): void {
    this.fcIndex.update((i) => (i + 1) % this.flashcards.length);
    this.fcFlipped.set(false);
  }

  chooseOption(idx: number): void {
    if (this.mqSelected() !== null) return;
    this.mqSelected.set(idx);
    if (idx === this.currentQuiz().ans) {
      this.mqScore.update((s) => s + 1);
    }
  }

  optionLetter(idx: number): string {
    return String.fromCharCode(65 + idx);
  }

  optionClass(idx: number): string {
    const sel = this.mqSelected();
    const ans = this.currentQuiz().ans;
    const base = 'w-full px-3.5 py-2.5 text-left text-xs font-medium transition ';
    if (sel === null) {
      return base + (this.darkMode()
        ? 'border border-[#2A2A27] bg-[#0E0E0D] hover:border-[#C84B25]'
        : 'border border-[#DDDAD0] bg-[#FAF9F5] hover:border-[#141413]');
    }
    if (idx === ans) return base + 'border border-[#1B6B4A] bg-[#1B6B4A]/15 font-semibold text-[#1B6B4A] dark:text-[#56C288]';
    if (idx === sel) return base + 'border border-[#C84B25] bg-[#C84B25]/15 font-semibold text-[#C84B25]';
    return base + 'border border-current/15 opacity-45';
  }

  nextQuizQuestion(): void {
    if (this.mqIndex() < this.miniQuiz().length - 1) {
      this.mqIndex.update((i) => i + 1);
      this.mqSelected.set(null);
    } else {
      this.mqDone.set(true);
      const earned = this.mqScore() * 100;
      const pct = Math.round((this.mqScore() * 100) / this.miniQuiz().length);
      this.selfProfile.update((p) => ({
        ...p,
        quizPoints: p.quizPoints + earned,
        bestQuizPercent: Math.max(p.bestQuizPercent, pct),
        longestStreak: Math.max(p.longestStreak, 1),
        updatedAt: Date.now()
      }));
      this.persistSelfProfile();
      this.publishSelfToP2P();
      this.showToast(this.isSignedIn() ? `+${earned} Quiz Pts added to your leaderboard rank.` : `+${earned} Quiz Pts earned! Sign in to save to the leaderboard.`);
    }
  }

  restartQuiz(): void {
    this.miniQuiz.set(buildRandomizedMiniQuiz(5, this.dailyQuizPool));
    this.mqIndex.set(0);
    this.mqScore.set(0);
    this.mqSelected.set(null);
    this.mqDone.set(false);
  }

  private async loadDailyQuizFromGitHub(): Promise<void> {
    const base = 'https://raw.githubusercontent.com/AADI-playz23/study-app/main/quizzes';
    const ist = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const todayIst = ist.toISOString().slice(0, 10);
    const mapPayload = (data: { date?: string; questions?: Array<Record<string, unknown>> } | null): MiniQuestion[] => {
      if (!data || !Array.isArray(data.questions)) return [];
      return data.questions
        .filter((q) => q && typeof q['question'] === 'string' && Array.isArray(q['options']) && (q['options'] as unknown[]).length >= 2)
        .map((q) => {
          const opts = (q['options'] as unknown[]).map(String);
          const ans = Math.max(0, Math.min(opts.length - 1, Number(q['correctIndex']) || 0));
          return {
            q: String(q['question']),
            opts,
            ans,
            exp: String(q['explanation'] || ('Correct answer: ' + opts[ans]))
          };
        });
    };

    for (const url of [`${base}/${todayIst}.json`, `${base}/latest.json`]) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json() as { date?: string; questions?: Array<Record<string, unknown>> };
        const mapped = mapPayload(data);
        if (mapped.length > 0) {
          this.dailyQuizPool = mapped;
          this.dailyQuizDate.set(data.date || todayIst);
          this.miniQuiz.set(buildRandomizedMiniQuiz(5, this.dailyQuizPool));
          try { localStorage.setItem('sb_daily_quiz_cache', JSON.stringify(data)); } catch {}
          return;
        }
      } catch {}
    }

    try {
      const cached = JSON.parse(localStorage.getItem('sb_daily_quiz_cache') || 'null') as { date?: string; questions?: Array<Record<string, unknown>> } | null;
      const mapped = mapPayload(cached);
      if (mapped.length > 0) {
        this.dailyQuizPool = mapped;
        this.dailyQuizDate.set(cached?.date || '');
        this.miniQuiz.set(buildRandomizedMiniQuiz(5, this.dailyQuizPool));
      }
    } catch {}
  }

  private async loadLatestGitHubRelease(): Promise<void> {
    try {
      const res = await fetch('https://api.github.com/repos/AADI-playz23/study-app/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) return;
      const rel = await res.json() as {
        tag_name?: string;
        html_url?: string;
        assets?: Array<{ name?: string; browser_download_url?: string }>;
      };
      if (rel.tag_name) {
        this.latestReleaseVersion.set(rel.tag_name.startsWith('v') ? rel.tag_name : 'v' + rel.tag_name);
      }
      const fallback = rel.html_url || 'https://github.com/AADI-playz23/study-app/releases/latest';
      const assets = Array.isArray(rel.assets) ? rel.assets : [];
      const apk = assets.find((a) => /\.apk$/i.test(a.name || ''))
        || assets.find((a) => /apk.*\.zip$/i.test(a.name || ''));
      const win = assets.find((a) => /\.exe$/i.test(a.name || ''))
        || assets.find((a) => /windows.*\.zip$/i.test(a.name || ''));
      this.androidDownloadUrl.set(apk?.browser_download_url || fallback);
      this.windowsDownloadUrl.set(win?.browser_download_url || fallback);
    } catch {}
  }

  private initP2PProfileAndConnect(): void {
    try {
      const savedRoom = normalizeP2PRoom(localStorage.getItem('sb_class_room') || localStorage.getItem('sb_p2p_room') || P2P_DEFAULT_ROOM);
      this.activeRoom.set(savedRoom);
      this.roomDraft.set(savedRoom);
      this.loginRoomDraft.set(savedRoom);

      const rawAccount = localStorage.getItem('sb_student_account');
      if (rawAccount) {
        const acc = JSON.parse(rawAccount) as { username?: string; name?: string; room?: string };
        const uname = normalizeUsername(acc.username || '');
        if (uname.length >= 2) {
          this.loadStudentSession(uname, (acc.name || uname).trim().slice(0, 32), normalizeP2PRoom(acc.room || savedRoom));
        }
      }

      const rawPeers = localStorage.getItem('sb_lb_peers_' + this.activeRoom());
      if (rawPeers) {
        const parsedPeers = JSON.parse(rawPeers) as Record<string, P2PPeerEntry>;
        if (parsedPeers && typeof parsedPeers === 'object') {
          this.remotePeers.set(parsedPeers);
        }
      }
    } catch {}
    this.connectP2PMesh();
  }

  private loadStudentSession(username: string, displayName: string, room: string): void {
    const peerId = studentPeerId(username);
    this.studentUsername.set(username);
    this.activeRoom.set(room);
    this.roomDraft.set(room);
    this.appProgressSynced.set(false);

    let savedStats: Partial<P2PPeerEntry> = {};
    try {
      const raw = localStorage.getItem('sb_student_progress_' + username);
      if (raw) savedStats = JSON.parse(raw) as Partial<P2PPeerEntry>;
    } catch {}

    const existingRemote = this.remotePeers()[peerId];
    const qp = Math.max(Number(savedStats.quizPoints) || 0, existingRemote?.quizPoints || 0);
    const bp = Math.max(Number(savedStats.bestQuizPercent) || 0, existingRemote?.bestQuizPercent || 0);
    const cm = Math.max(Number(savedStats.chaptersMastered) || 0, existingRemote?.chaptersMastered || 0);
    const ls = Math.max(Number(savedStats.longestStreak) || 1, existingRemote?.longestStreak || 1);
    if (existingRemote && existingRemote.source === 'app') {
      this.appProgressSynced.set(true);
    }

    this.selfProfile.set({
      id: peerId,
      name: displayName || existingRemote?.name || username,
      quizPoints: qp,
      bestQuizPercent: Math.min(100, bp),
      chaptersMastered: cm,
      longestStreak: ls,
      source: 'web',
      updatedAt: Date.now(),
      isSelf: true
    });
    this.persistSelfProfile();
  }

  private persistSelfProfile(): void {
    if (!this.isSignedIn()) return;
    try {
      const uname = this.studentUsername();
      localStorage.setItem('sb_student_account', JSON.stringify({
        username: uname,
        name: this.selfProfile().name,
        room: this.activeRoom()
      }));
      localStorage.setItem('sb_student_progress_' + uname, JSON.stringify(this.selfProfile()));
    } catch {}
  }

  private persistRemotePeers(): void {
    try {
      localStorage.setItem('sb_lb_peers_' + this.activeRoom(), JSON.stringify(this.remotePeers()));
    } catch {}
  }

  openLoginModal(): void {
    this.loginError.set('');
    this.loginNameDraft.set(this.isSignedIn() ? this.selfProfile().name : '');
    this.loginUsernameDraft.set(this.isSignedIn() ? this.studentUsername() : '');
    this.loginRoomDraft.set(this.activeRoom());
    this.showLoginModal.set(true);
  }

  closeLoginModal(): void {
    this.showLoginModal.set(false);
    this.loginError.set('');
  }

  onLoginNameInput(event: Event): void {
    this.loginNameDraft.set((event.target as HTMLInputElement).value);
  }

  onLoginUsernameInput(event: Event): void {
    this.loginUsernameDraft.set((event.target as HTMLInputElement).value.toLowerCase());
  }

  onLoginRoomInput(event: Event): void {
    this.loginRoomDraft.set((event.target as HTMLInputElement).value.toUpperCase());
  }

  submitStudentLogin(): void {
    const cleanName = this.loginNameDraft().trim().slice(0, 32);
    const cleanUname = normalizeUsername(this.loginUsernameDraft());
    const nextRoom = normalizeP2PRoom(this.loginRoomDraft());
    if (cleanName.length < 2) {
      this.loginError.set('Please enter your name (at least 2 characters).');
      return;
    }
    if (cleanUname.length < 3) {
      this.loginError.set('Please enter a username (at least 3 letters or numbers).');
      return;
    }

    const roomChanged = nextRoom !== this.activeRoom();
    this.loadStudentSession(cleanUname, cleanName, nextRoom);
    try {
      localStorage.setItem('sb_class_room', nextRoom);
    } catch {}
    this.showLoginModal.set(false);
    this.loginError.set('');

    if (roomChanged) {
      try {
        const cached = localStorage.getItem('sb_lb_peers_' + nextRoom);
        this.remotePeers.set(cached ? (JSON.parse(cached) as Record<string, P2PPeerEntry>) : {});
      } catch {
        this.remotePeers.set({});
      }
      this.connectP2PMesh();
    } else if (this.liveState() === 'connected') {
      this.schedulePublishAfterFetch();
    } else {
      this.connectP2PMesh();
    }
    this.showToast(`Signed in as ${cleanName} (@${cleanUname}).`);
  }

  signOutStudent(): void {
    try {
      localStorage.removeItem('sb_student_account');
    } catch {}
    this.studentUsername.set('');
    this.appProgressSynced.set(false);
    this.selfProfile.set({
      id: '',
      name: 'Student',
      quizPoints: 0,
      bestQuizPercent: 0,
      chaptersMastered: 0,
      longestStreak: 1,
      source: 'web',
      updatedAt: Date.now(),
      isSelf: true
    });
    this.showToast('Signed out.');
  }

  logChapterMastered(): void {
    if (!this.isSignedIn()) {
      this.openLoginModal();
      return;
    }
    this.selfProfile.update((p) => ({
      ...p,
      chaptersMastered: p.chaptersMastered + 1,
      longestStreak: Math.max(p.longestStreak, 1),
      updatedAt: Date.now()
    }));
    this.persistSelfProfile();
    this.publishSelfToP2P();
    this.showToast('+1 Chapter Mastered updated on your leaderboard.');
  }

  onRoomInput(event: Event): void {
    this.roomDraft.set((event.target as HTMLInputElement).value.toUpperCase());
  }

  joinClassGroup(): void {
    const nextRoom = normalizeP2PRoom(this.roomDraft());
    this.roomDraft.set(nextRoom);
    this.activeRoom.set(nextRoom);
    this.loginRoomDraft.set(nextRoom);
    try {
      localStorage.setItem('sb_class_room', nextRoom);
      if (this.isSignedIn()) this.persistSelfProfile();
      const cached = localStorage.getItem('sb_lb_peers_' + nextRoom);
      this.remotePeers.set(cached ? (JSON.parse(cached) as Record<string, P2PPeerEntry>) : {});
    } catch {
      this.remotePeers.set({});
    }
    this.connectP2PMesh();
    this.showToast(`Switched to group ${nextRoom}.`);
  }

  setLeaderboardSort(mode: LeaderboardSortMode): void {
    this.leaderboardSort.set(mode);
  }

  private closeP2PSocket(): void {
    if (this.lbPollTimer) {
      clearInterval(this.lbPollTimer);
      this.lbPollTimer = null;
    }
    if (this.lbPublishTimer) {
      clearTimeout(this.lbPublishTimer);
      this.lbPublishTimer = null;
    }
  }

  private schedulePublishAfterFetch(): void {
    if (!this.isSignedIn()) return;
    if (this.lbPublishTimer) clearTimeout(this.lbPublishTimer);
    this.lbPublishTimer = setTimeout(() => {
      if (this.isSignedIn()) {
        this.publishSelfToP2P();
      }
    }, 600);
  }

  private connectP2PMesh(): void {
    this.closeP2PSocket();
    this.liveState.set('connecting');
    void (async () => {
      if (this.isSignedIn()) {
        await this.syncSelfWithCloudflare();
      }
      await this.fetchLeaderboardFromCloudflare();
    })();
    this.lbPollTimer = setInterval(() => {
      void this.fetchLeaderboardFromCloudflare();
    }, 20000);
  }

  private publishSelfToP2P(): void {
    void this.syncSelfWithCloudflare();
  }

  private async syncSelfWithCloudflare(): Promise<void> {
    if (!this.isSignedIn()) return;
    const uname = this.studentUsername();
    const me = this.selfProfile();
    if (!uname || !me.id) return;
    try {
      const res = await fetch(`${LEADERBOARD_API_URL}/api/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          username: uname,
          room: this.activeRoom(),
          name: me.name,
          quizPoints: me.quizPoints,
          bestQuizPercent: me.bestQuizPercent,
          chaptersMastered: me.chaptersMastered,
          longestStreak: me.longestStreak,
          source: 'web'
        })
      });
      if (!res.ok) return;
      const data = await res.json() as { ok?: boolean; student?: Partial<P2PPeerEntry> & { source?: string } };
      if (data && data.ok && data.student) {
        this.mergeSelfFromRemote(data.student);
        this.liveState.set('connected');
      }
    } catch {}
  }

  private mergeSelfFromRemote(s: Partial<P2PPeerEntry> & { source?: string }): void {
    if (!this.isSignedIn() || !s) return;
    if (s.source === 'app') this.appProgressSynced.set(true);
    const cur = this.selfProfile();
    const mQp = Math.max(cur.quizPoints, Number(s.quizPoints) || 0);
    const mBp = Math.min(100, Math.max(cur.bestQuizPercent, Number(s.bestQuizPercent) || 0));
    const mCm = Math.max(cur.chaptersMastered, Number(s.chaptersMastered) || 0);
    const mLs = Math.max(cur.longestStreak, Number(s.longestStreak) || 1);
    if (mQp > cur.quizPoints || mBp > cur.bestQuizPercent || mCm > cur.chaptersMastered || mLs > cur.longestStreak) {
      this.selfProfile.set({
        ...cur,
        quizPoints: mQp,
        bestQuizPercent: mBp,
        chaptersMastered: mCm,
        longestStreak: mLs,
        updatedAt: Date.now()
      });
      this.persistSelfProfile();
    }
  }

  private async fetchLeaderboardFromCloudflare(): Promise<void> {
    try {
      const url = `${LEADERBOARD_API_URL}/api/leaderboard?room=${encodeURIComponent(this.activeRoom())}&sort=overall&limit=100`;
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json() as { ok?: boolean; students?: Array<Record<string, unknown>> };
      if (!data || !data.ok || !Array.isArray(data.students)) throw new Error('Invalid response');

      const nextPeers: Record<string, P2PPeerEntry> = {};
      const myId = this.selfProfile().id;
      for (const raw of data.students) {
        const id = String(raw['id'] || '').slice(0, 32);
        if (!id) continue;
        const srcRaw = String(raw['source'] || 'web');
        const entry: P2PPeerEntry = {
          id,
          name: String(raw['name'] || raw['username'] || 'Student').trim().slice(0, 32),
          quizPoints: Math.max(0, Number(raw['quizPoints']) || 0),
          bestQuizPercent: Math.min(100, Math.max(0, Number(raw['bestQuizPercent']) || 0)),
          chaptersMastered: Math.max(0, Number(raw['chaptersMastered']) || 0),
          longestStreak: Math.max(0, Number(raw['longestStreak']) || 0),
          source: srcRaw === 'app' ? 'app' : srcRaw === 'win' ? 'win' : 'web',
          updatedAt: Number(raw['updatedAt']) || Date.now()
        };
        if (this.isSignedIn() && id === myId) {
          this.mergeSelfFromRemote(entry);
        } else {
          nextPeers[id] = entry;
        }
      }
      this.remotePeers.set(nextPeers);
      this.persistRemotePeers();
      this.liveState.set('connected');
    } catch {
      if (this.liveState() !== 'connected') {
        this.liveState.set('error');
      }
    }
  }

  private copyText(text: string, okMsg: string): void {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => this.showToast(okMsg)).catch(() => this.fallbackCopy(text, okMsg));
    } else {
      this.fallbackCopy(text, okMsg);
    }
  }

  private fallbackCopy(text: string, okMsg: string): void {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      this.showToast(okMsg);
    } catch {
      this.showToast('Copy failed — select text manually.');
    }
    document.body.removeChild(ta);
  }

  daysUntilExam(isoDate: string): string {
    const target = new Date(isoDate + 'T10:30:00+05:30').getTime();
    const diffDays = Math.ceil((target - Date.now()) / 86400000);
    if (diffDays < 0) return 'Completed';
    if (diffDays === 0) return 'Today';
    return `${diffDays}d left`;
  }

  onChatInput(event: Event): void {
    this.chatInput.set((event.target as HTMLInputElement).value);
  }

  askQuickPrompt(prompt: string): void {
    this.chatInput.set(prompt);
    this.sendChatMessage(prompt);
  }

  submitChat(event: Event): void {
    event.preventDefault();
    const q = this.chatInput().trim();
    if (!q) return;
    this.sendChatMessage(q);
  }

  clearChat(): void {
    this.chatMessages.set([
      {
        id: ++this.chatSeq,
        role: 'bot',
        text: 'Chat cleared. Ask any CBSE Class 10 question, quadratic equation, exam date, or PDF search!',
        time: this.nowClock()
      }
    ]);
  }

  private nowClock(): string {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private sendChatMessage(rawQuery: string): void {
    const q = rawQuery.trim();
    if (!q) return;
    const t = this.nowClock();
    this.chatMessages.update((list) => [...list, { id: ++this.chatSeq, role: 'user', text: q, time: t }]);
    this.chatInput.set('');

    const reply = this.generateTutorReply(q);
    this.chatMessages.update((list) => [
      ...list,
      { id: ++this.chatSeq, role: 'bot', text: reply.text, links: reply.links, time: this.nowClock() }
    ]);
  }

  private generateTutorReply(query: string): { text: string; links?: { label: string; url: string }[] } {
    const q = query.toLowerCase().trim();

    // 1. Live Quadratic Equation Solver (e.g. "solve x^2 - 5x + 6 = 0" or "2x^2 + 3x - 2 = 0")
    const quadMatch = q.replace(/\s+/g, '').replace(/²/g, '^2').match(/([+-]?\d*)x\^2([+-]\d*)x([+-]\d+)=?0?/);
    if (quadMatch) {
      const parseCoeff = (s: string): number => (s === '' || s === '+' ? 1 : s === '-' ? -1 : Number(s));
      const a = parseCoeff(quadMatch[1]);
      const b = parseCoeff(quadMatch[2]);
      const c = Number(quadMatch[3]);
      if (a !== 0 && !Number.isNaN(a) && !Number.isNaN(b) && !Number.isNaN(c)) {
        const D = b * b - 4 * a * c;
        let rootsLine = '';
        if (D > 0) {
          const r1 = ((-b + Math.sqrt(D)) / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
          const r2 = ((-b - Math.sqrt(D)) / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
          rootsLine = `Since D > 0, there are 2 distinct real roots:\n• x₁ = (-${b} + √${D}) / ${2 * a} = ${r1}\n• x₂ = (-${b} - √${D}) / ${2 * a} = ${r2}`;
        } else if (D === 0) {
          const r = (-b / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
          rootsLine = `Since D = 0, there are 2 equal real roots:\n• x = -b / 2a = ${r}`;
        } else {
          rootsLine = `Since D = ${D} < 0, this quadratic equation has NO real roots.`;
        }
        return {
          text: `Step-by-step Quadratic Solution for (${a})x² + (${b})x + (${c}) = 0:\n1. Coefficients: a = ${a}, b = ${b}, c = ${c}\n2. Discriminant D = b² - 4ac = (${b})² - 4(${a})(${c}) = ${D}\n3. ${rootsLine}`
        };
      }
    }

    // 2. Simple Arithmetic Calculator ("calculate 25 * 14 + 6")
    const calcMatch = q.match(/(?:calculate|calc|eval|what is)\s+([0-9.+\-*/()\s]+)/);
    if (calcMatch && /^[0-9.+\-*/()\s]+$/.test(calcMatch[1])) {
      try {
        const expr = calcMatch[1].trim();
        const val = Function(`"use strict"; return (${expr});`)();
        if (typeof val === 'number' && Number.isFinite(val)) {
          return { text: `Calculation Result:\n${expr} = ${Number(val.toFixed(6))}` };
        }
      } catch {}
    }

    // 3. Official CBSE 2027 Datesheet Lookup
    if (/date\s*sheet|datesheet|exam date|when is|board exam|schedule|timetable/.test(q)) {
      const matched = CBSE_2027_DATESHEET.filter((row) => {
        const subj = row.subject.toLowerCase();
        return (
          (q.includes('math') && subj.includes('math')) ||
          (q.includes('science') && !q.includes('social') && subj === 'science') ||
          ((q.includes('social') || q.includes('sst')) && subj.includes('social')) ||
          (q.includes('english') && subj.includes('english')) ||
          (q.includes('hindi') && subj.includes('hindi')) ||
          (q.includes('sanskrit') && subj.includes('sanskrit')) ||
          ((q.includes('computer') || q.includes('165') || q.includes('it') || q.includes('402') || q.includes('ai') || q.includes('417')) && subj.includes('computer'))
        );
      });
      const rows = matched.length > 0 ? matched : CBSE_2027_DATESHEET.filter((r) => r.core);
      const lines = rows.map((r) => `• ${r.dayDate} (${r.time}) — [${r.code}] ${r.subject} (${this.daysUntilExam(r.isoDate)})`);
      return {
        text: `Official CBSE Class X 2027 Board Exam Schedule (cbse.gov.in):\n${lines.join('\n')}`,
        links: [{ label: 'Official CBSE 2027 Datesheet PDF', url: OFFICIAL_DATESHEET_URL }]
      };
    }

    // 4. Official CBSE News / Circulars Lookup
    if (/news|circular|announcement|attendance|practical|cctv|cwsn|latest cbse/.test(q)) {
      const topNews = this.cbseNews().slice(0, 4);
      const lines = topNews.map((n) => `• [${n.date}] ${n.title} — ${n.summary}`);
      return {
        text: `Latest Official CBSE Announcements (cbse.gov.in):\n${lines.join('\n')}`,
        links: topNews.slice(0, 2).map((n) => ({ label: `${n.tag} PDF (${n.date})`, url: n.url }))
      };
    }

    // 5. Knowledge Base Concept Match
    let bestKb: KbEntry | null = null;
    let bestScore = 0;
    for (const entry of TUTOR_KB) {
      let score = 0;
      for (const k of entry.keys) {
        if (q.includes(k)) score += k.length;
      }
      if (score > bestScore) {
        bestScore = score;
        bestKb = entry;
      }
    }
    if (bestKb && bestScore > 0) {
      const relatedPdfs = this.searchCatalogLinks(q, 2);
      return { text: bestKb.answer, links: relatedPdfs };
    }

    // 6. Direct 237-PDF Archive Search Fallback
    const pdfHits = this.searchCatalogLinks(q, 4);
    if (pdfHits.length > 0) {
      return {
        text: `I found ${pdfHits.length} matching study PDF(s) in the StudyBuddy CBSE Class 10 archive for "${query}":`,
        links: pdfHits
      };
    }

    // 7. Helpful Guided Response
    return {
      text: `I can help with any CBSE Class 10 topic across all 11 subjects! Try asking:\n• A concept or formula (e.g. "Ohm's law", "Trigonometry identities", "Confusion matrix", "Nationalism in India")\n• A quadratic equation to solve (e.g. "solve x^2 - 5x + 6 = 0")\n• Exam dates (e.g. "When is Science exam?") or "Latest CBSE news"\n• Any chapter notes or Official SQP (e.g. "Maths Standard SQP")`
    };
  }

  private searchCatalogLinks(q: string, limit: number): { label: string; url: string }[] {
    const tokens = q.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 2 && !['the', 'for', 'and', 'give', 'me', 'pdf', 'notes', 'class', 'cbse', 'what', 'explain'].includes(w));
    if (tokens.length === 0) return [];
    const scored = this.allItems()
      .map((it) => {
        const hay = `${it.subject} ${it.title} ${it.category}`.toLowerCase();
        let score = 0;
        for (const tk of tokens) {
          if (hay.includes(tk)) score += tk.length;
        }
        return { it, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
    return scored.map((s) => ({ label: `${s.it.subject}: ${s.it.title.slice(0, 42)}`, url: s.it.url }));
  }

  private showToast(msg: string): void {
    this.toastMsg.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastMsg.set(null), 2400);
  }
}
