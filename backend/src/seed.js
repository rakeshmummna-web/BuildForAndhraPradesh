require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const EventConfig = require('./models/EventConfig');

const officialEventConfig = {
  slug: 'build-for-andhra-pradesh-e1',
  name: '30 days Techno-Intellect Challenge',
  challengeTitle:
    '30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh',
  edition: 'Edition 1',
  initiative:
    'A first initiative of RGUKT-AP “University Centre for Innovation and Frontier Technologies” (UCIFT)',
  centre: 'University Centre for Innovation and Frontier Technologies (UCIFT)',
  venue: 'Amaravati Quantum Valley, Medha Towers, Vijayawada',
  university: 'Rajiv Gandhi University of Knowledge Technologies - Andhra Pradesh',
  universityShort: 'RGUKT – AP',
  universityWebsite: 'https://www.rgukt.in',
  durationDays: 30,
  teamSizeMin: 3,
  teamSizeMax: 5,
  launchDate: '26-12-2026',
  registrationDeadline: '31-12-2026',
  registrationDeadlineISO: '2026-12-31T23:59:59+05:30',
  resultsAnnouncementDate: '26-01-2027',
  eligibility: 'Students of RGUKT-AP',
  theme: 'UN Sustainable Development Goals (Any real problem which needs technology solution)',
  registrationOpen: false,
  updatedBy: 'registration-closed',
  timeline: [
    {
      activity:
        'Launch of 30 days Techno-Intellect Challenge To Empower/Innovate/Create For Frontier Andhra Pradesh',
      date: '26-12-2026',
    },
    { activity: 'Last date for registration', date: '31-12-2026' },
    { activity: 'Phase-1 submissions (Real-time problem identification)', date: '02-01-2027' },
    { activity: 'Results', date: '03-01-2027' },
    { activity: 'Phase-2 evaluation (Quarter - Finals) – (concept of solution)', date: '19-01-2027' },
    { activity: 'Results', date: '20-01-2027' },
    { activity: 'Phase-3 evaluation (Semi-Finals) – (solution prototype)', date: '22-01-2027' },
    { activity: 'Results', date: '23-01-2027' },
    { activity: 'Phase-4 evaluation (Grand Finale) – (advanced prototype)', date: '25-01-2027' },
    { activity: 'Results announcement', date: '26-01-2027' },
  ],
  phases: [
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
  ],
  benefits: [
    'e-certificate of excellence for Top-20 teams from the University',
    'Mentorship from RGUKT Alumni for Top-10 teams for product development',
    'Incubation support and space for Top-5 teams at UCIFT, AQV, Medha towers, Vijayawada',
    'Direct entry for semifinals of State Level Hackathon “30 days Techno-Intellect Challenge For Frontier Andhra Pradesh – Edition 2”.',
  ],
  guidelines: [
    'Eligibility: Students of RGUKT-AP',
    'Team size: 3 to 5 students (no solo or 2-member teams)',
    'Themes: UN Sustainable Development Goals (Any real problem which needs technology solution)',
    'There will be check to find AI based content in the submitted solutions. So, avoid AI generated solutions.',
    'Evaluations till Phase-3 will be conducted in respective RGUKT campuses and Phase-4 will be conducted at a Common location (To Be Declared).',
  ],
};

async function runSeed() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Seed] Aborted: Could not connect to MongoDB.');
    process.exit(1);
  }

  // Remove stale old EventConfig documents
  const removedOld = await EventConfig.deleteMany({
    slug: { $in: ['build-from-amaravati', 'build-for-amaravati'] },
  });
  if (removedOld.deletedCount > 0) {
    console.log(`[Seed] Removed ${removedOld.deletedCount} old EventConfig document(s).`);
  }

  await EventConfig.findOneAndUpdate(
    { slug: 'build-for-andhra-pradesh-e1' },
    { $set: officialEventConfig },
    { upsert: true, new: true }
  );
  console.log('[Seed] Official EventConfig upserted: build-for-andhra-pradesh-e1');

  await EventConfig.syncIndexes();
  await mongoose.disconnect();
  console.log('[Seed] Done (zero dummy registrations inserted).');
}

runSeed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
