export interface PhaseItem {
  number: number;
  stage: string;
  title: string;
  focus: string;
  evaluationDate: string;
  resultsDate: string;
  venue: string;
}

export interface TimelineRow {
  activity: string;
  date: string;
  isResult?: boolean;
  groupStart?: boolean;
}

export const EVENT_META = {
  name: '30 days Techno-Intellect Challenge',
  challengeTitle:
    '30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh',
  shortTitle: 'Techno-Intellect Challenge',
  tagline: 'To Empower/Innovate/Create For Frontier Andhra Pradesh',
  edition: 'Edition 1',
  initiative:
    'A first initiative of RGUKT-AP “University Centre for Innovation and Frontier Technologies” (UCIFT)',
  centreShort: 'UCIFT',
  centreFull: 'University Centre for Innovation and Frontier Technologies',
  venue: 'Amaravati Quantum Valley, Medha Towers, Vijayawada',
  universityFull: 'Rajiv Gandhi University of Knowledge Technologies - Andhra Pradesh',
  universityShort: 'RGUKT – AP',
  universityWebsite: 'https://www.rgukt.in',
  universityMotto: 'Catering to the Educational Needs of Gifted Rural Youth of Andhra Pradesh',
  universityAct:
    'Established by the Govt. of Andhra Pradesh and recognized as per Section 2(f), 12(B) of UGC Act, 1956',
  durationDays: 30,
  teamSizeMin: 3,
  teamSizeMax: 5,
  eligibility: 'Students of RGUKT-AP',
  themeHeadline: 'UN Sustainable Development Goals',
  themeDetail: 'Any real problem which needs technology solution',
  launchDate: '26-12-2026',
  registrationDeadline: '31-12-2026',
  registrationDeadlineISO: '2026-12-31T23:59:59+05:30',
  registrationOpen: false,
  resultsAnnouncementDate: '26-01-2027',
  whatsappGroupUrl: 'https://chat.whatsapp.com/DaT1OaMsurUA1YFP4cNnXK?s=sh&p=a&iam=2',
};

export const CAMPUSES = [
  {
    name: 'RGUKT Nuzvid',
    district: 'Eluru District',
    established: '2008',
    url: 'https://rguktn.ac.in',
    tag: 'Constituent Campus',
  },
  {
    name: 'RGUKT RK Valley',
    district: 'Idupulapaya, Kadapa',
    established: '2008',
    url: 'https://rguktrkv.ac.in',
    tag: 'Constituent Campus',
  },
  {
    name: 'RGUKT Ongole',
    district: 'Prakasam District',
    established: '2016',
    url: 'https://rguktong.ac.in',
    tag: 'Constituent Campus',
  },
  {
    name: 'RGUKT Srikakulam',
    district: 'Etcherla, Srikakulam',
    established: '2016',
    url: 'https://rguktsklm.ac.in',
    tag: 'Constituent Campus',
  },
];

export const CAMPUS_SELECT_OPTIONS = [
  'RGUKT Nuzvid',
  'RGUKT RK Valley',
  'RGUKT Ongole',
  'RGUKT Srikakulam',
] as const;

export const YEAR_OPTIONS = ['PUC-1', 'PUC-2', 'E1', 'E2', 'E3', 'E4', 'PG', 'Other'] as const;

/**
 * Official 17 United Nations Sustainable Development Goals (Themes).
 */
export const UN_SDGS = [
  { code: 'SDG 01', title: 'No Poverty' },
  { code: 'SDG 02', title: 'Zero Hunger' },
  { code: 'SDG 03', title: 'Good Health and Well-being' },
  { code: 'SDG 04', title: 'Quality Education' },
  { code: 'SDG 05', title: 'Gender Equality' },
  { code: 'SDG 06', title: 'Clean Water and Sanitation' },
  { code: 'SDG 07', title: 'Affordable and Clean Energy' },
  { code: 'SDG 08', title: 'Decent Work and Economic Growth' },
  { code: 'SDG 09', title: 'Industry, Innovation and Infrastructure' },
  { code: 'SDG 10', title: 'Reduced Inequalities' },
  { code: 'SDG 11', title: 'Sustainable Cities and Communities' },
  { code: 'SDG 12', title: 'Responsible Consumption and Production' },
  { code: 'SDG 13', title: 'Climate Action' },
  { code: 'SDG 14', title: 'Life Below Water' },
  { code: 'SDG 15', title: 'Life on Land' },
  { code: 'SDG 16', title: 'Peace, Justice and Strong Institutions' },
  { code: 'SDG 17', title: 'Partnerships for the Goals' },
];

export const SDG_SELECT_OPTIONS = [
  'UN Sustainable Development Goals (General)',
  ...UN_SDGS.map((g) => `${g.code}: ${g.title}`),
];

export const TIMELINE_ROWS: TimelineRow[] = [
  {
    activity:
      'Launch of 30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh',
    date: '26-12-2026',
    groupStart: true,
  },
  { activity: 'Last date for registration (Extended)', date: '31-12-2026' },
  {
    activity: 'Phase-1 submissions (Real-time problem identification)',
    date: '02-01-2027',
    groupStart: true,
  },
  { activity: 'Results', date: '03-01-2027', isResult: true },
  {
    activity: 'Phase-2 evaluation (Quarter - Finals) – (concept of solution)',
    date: '19-01-2027',
    groupStart: true,
  },
  { activity: 'Results', date: '20-01-2027', isResult: true },
  {
    activity: 'Phase-3 evaluation (Semi-Finals) – (solution prototype)',
    date: '22-01-2027',
    groupStart: true,
  },
  { activity: 'Results', date: '23-01-2027', isResult: true },
  {
    activity: 'Phase-4 evaluation (Grand Finale) – (advanced prototype)',
    date: '25-01-2027',
    groupStart: true,
  },
  { activity: 'Results announcement', date: '26-01-2027', isResult: true },
];

export const PHASES: PhaseItem[] = [
  {
    number: 1,
    stage: 'Submissions',
    title: 'Phase 1',
    focus: 'Real-time problem identification',
    evaluationDate: '02-01-2027',
    resultsDate: '03-01-2027',
    venue: 'Respective RGUKT campus',
  },
  {
    number: 2,
    stage: 'Quarter-Finals',
    title: 'Phase 2',
    focus: 'Concept of solution',
    evaluationDate: '19-01-2027',
    resultsDate: '20-01-2027',
    venue: 'Respective RGUKT campus',
  },
  {
    number: 3,
    stage: 'Semi-Finals',
    title: 'Phase 3',
    focus: 'Solution prototype',
    evaluationDate: '22-01-2027',
    resultsDate: '23-01-2027',
    venue: 'Respective RGUKT campus',
  },
  {
    number: 4,
    stage: 'Grand Finale',
    title: 'Phase 4',
    focus: 'Advanced prototype',
    evaluationDate: '25-01-2027',
    resultsDate: '26-01-2027',
    venue: 'Common location (To Be Declared)',
  },
];

export const BENEFITS = [
  {
    tier: 'Top 20 Teams',
    title: 'e-Certificate of Excellence',
    description: 'e-certificate of excellence for Top-20 teams from the University.',
  },
  {
    tier: 'Top 10 Teams',
    title: 'RGUKT Alumni Mentorship',
    description: 'Mentorship from RGUKT Alumni for Top-10 teams for product development.',
  },
  {
    tier: 'Top 5 Teams',
    title: 'Incubation Support & Space',
    description:
      'Incubation support and space for Top-5 teams at UCIFT, AQV, Medha Towers, Vijayawada.',
  },
  {
    tier: 'State Level Access',
    title: 'Direct Entry to Edition 2 Semi-Finals',
    description:
      'Direct entry for semifinals of State Level Hackathon “30 days Techno-Intellect Challenge For Frontier Andhra Pradesh – Edition 2”.',
  },
];

export const GUIDELINES = [
  {
    index: '01',
    label: 'Eligibility',
    text: 'Students of RGUKT-AP.',
  },
  {
    index: '02',
    label: 'Team Size',
    text: '3 to 5 students per team (no solo or 2-member teams).',
  },
  {
    index: '03',
    label: 'Themes',
    text: 'UN Sustainable Development Goals (Any real problem which needs technology solution).',
  },
  {
    index: '04',
    label: 'Originality / AI Check',
    text: 'There will be a check to find AI-based content in the submitted solutions. So, avoid AI-generated solutions.',
  },
  {
    index: '05',
    label: 'Evaluation Venues',
    text: 'Evaluations till Phase-3 will be conducted in respective RGUKT campuses and Phase-4 will be conducted at a Common location (To Be Declared).',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Who is eligible to participate?',
    a: 'Students of RGUKT-AP across all constituent campuses (Nuzvid, RK Valley, Ongole, and Srikakulam) are eligible to participate.',
  },
  {
    q: 'What is the maximum team size?',
    a: '3 to 5 students per team. Solo (1) and 2-member teams are not accepted.',
  },
  {
    q: 'What are the hackathon themes?',
    a: 'UN Sustainable Development Goals — any real problem which needs a technology solution.',
  },
  {
    q: 'Are AI-generated solutions allowed?',
    a: 'No. There will be a check to find AI-based content in the submitted solutions, so avoid AI-generated solutions.',
  },
  {
    q: 'Where will the phase evaluations take place?',
    a: 'Evaluations till Phase-3 will be conducted in respective RGUKT campuses. Phase-4 (Grand Finale) will be conducted at a Common location (To Be Declared).',
  },
  {
    q: 'What is the last date to register?',
    a: 'Registrations closed on 31-12-2026, 11:59 PM. The 30-day challenge launched on 26-12-2026 and final results are announced on 26-01-2027.',
  },
];
