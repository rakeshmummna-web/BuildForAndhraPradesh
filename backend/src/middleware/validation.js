const { z } = require('zod');

const memberZod = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required').max(150),
  phone: z
    .string()
    .trim()
    .min(8, 'Valid phone number is required')
    .max(20)
    .regex(/^[+\d\s\-()]+$/, 'Invalid phone number format'),
  gender: z.enum(['Male', 'Female', 'Other'], {
    errorMap: () => ({ message: 'Please select gender' }),
  }),
  rollNumber: z.string().trim().max(40).optional().default(''),
  campus: z.enum(['RGUKT Nuzvid', 'RGUKT RK Valley', 'RGUKT Ongole', 'RGUKT Srikakulam'], {
    errorMap: () => ({ message: 'Please select campus / college name for every team member' }),
  }),
  yearOfStudy: z
    .enum(['PUC-1', 'PUC-2', 'E1', 'E2', 'E3', 'E4', 'PG', 'Other', ''])
    .optional()
    .default(''),
  branch: z.string().trim().max(60).optional().default(''),
  role: z.string().trim().max(60).optional().default('Member'),
});

const createRegistrationZod = z
  .object({
    teamName: z.string().trim().min(2, 'Team name must be at least 2 characters').max(80),
    teamSize: z
      .number()
      .int()
      .min(3, 'Minimum team size is 3 students (solo and 2-member teams are not accepted)')
      .max(5, 'Maximum team size is 5 students'),
    campus: z.enum(['RGUKT Nuzvid', 'RGUKT RK Valley', 'RGUKT Ongole', 'RGUKT Srikakulam']),
    institutionName: z.string().trim().max(140).optional().default('RGUKT-AP'),
    ideaDomain: z.string().trim().max(120).optional().default(''),
    projectTitle: z.string().trim().max(120).optional().default(''),
    projectPitch: z.string().trim().max(800).optional().default(''),
    leader: memberZod,
    members: z.array(memberZod).optional().default([]),
    agreedToRules: z.boolean().refine((val) => val === true, {
      message: 'Please agree to the official guidelines',
    }),
  })
  .superRefine((data, ctx) => {
    if (data.members.length !== data.teamSize - 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Expected ${data.teamSize - 1} additional member(s) for team size ${data.teamSize}`,
        path: ['members'],
      });
    }
    const allEmails = [
      data.leader.email.toLowerCase(),
      ...data.members.map((m) => m.email.toLowerCase()),
    ];
    if (new Set(allEmails).size !== allEmails.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Each team member must have a unique email address',
        path: ['members'],
      });
    }
  });

const updateStatusZod = z
  .object({
    status: z
      .enum(['Registered', 'Verified', 'Phase 1', 'Phase 2', 'Phase 3', 'Finalist', 'Withdrawn'])
      .optional(),
    currentPhase: z.number().int().min(1).max(4).optional(),
    notes: z.string().trim().max(500).optional(),
    teamName: z.string().trim().min(2, 'Team name must be at least 2 characters').max(80).optional(),
    teamSize: z
      .number()
      .int()
      .min(3, 'Minimum team size is 3 students')
      .max(5, 'Maximum team size is 5 students')
      .optional(),
    campus: z
      .enum(['RGUKT Nuzvid', 'RGUKT RK Valley', 'RGUKT Ongole', 'RGUKT Srikakulam'])
      .optional(),
    leader: memberZod.optional(),
    members: z.array(memberZod).optional(),
  })
  .superRefine((data, ctx) => {
    const editingRoster =
      data.teamSize !== undefined || data.leader !== undefined || data.members !== undefined;
    if (!editingRoster) return;

    if (data.teamSize !== undefined && data.members !== undefined) {
      if (data.members.length !== data.teamSize - 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Expected ${data.teamSize - 1} additional member(s) for team size ${data.teamSize}`,
          path: ['members'],
        });
      }
    }

    if (data.leader && data.members) {
      const allEmails = [
        data.leader.email.toLowerCase(),
        ...data.members.map((m) => m.email.toLowerCase()),
      ];
      if (new Set(allEmails).size !== allEmails.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Each team member must have a unique email address',
          path: ['members'],
        });
      }
    }
  });

function countWords(text) {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).length;
}

function requiredWordLimited(label, maxWords) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine((v) => countWords(v) <= maxWords, {
      message: `${label} must be ${maxWords} words or fewer`,
    });
}

function optionalWordLimited(label, maxWords) {
  return z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => !v || countWords(v) <= maxWords, {
      message: `${label} must be ${maxWords} words or fewer`,
    });
}

const checklistItemZod = (label, maxWords = 80) =>
  z.object({
    answer: z.enum(['Yes', 'No'], {
      errorMap: () => ({ message: `Please select Yes or No for "${label}"` }),
    }),
    explanation: requiredWordLimited(`"${label}" explanation`, maxWords),
  });

const phase1VerifyZod = z.object({
  registrationId: z.string().trim().min(4, 'Enter your Registration ID').max(40),
  leaderEmail: z.string().trim().email('Enter a valid Team Leader email').max(150),
});

const phase1SubmitZod = z.object({
  registrationId: z.string().trim().min(4, 'Registration ID is required').max(40),
  leaderEmail: z.string().trim().email('Valid Team Leader email is required').max(150),
  problemTitle: requiredWordLimited('Problem title', 20).refine((v) => v.length <= 160, {
    message: 'Problem title must be 160 characters or fewer',
  }),
  category: z.enum(['Software', 'Hardware', 'Hardware & Software'], {
    errorMap: () => ({ message: 'Please select whether your problem is Software, Hardware, or Hardware & Software' }),
  }),
  sdgTheme: z.string().trim().min(2, 'Please select a UN SDG theme').max(160),
  exactProblem: requiredWordLimited('What is the exact problem', 150),
  whoAreFacing: requiredWordLimited('Who are facing it', 100),
  whyImportant: requiredWordLimited('Why is it important to solve', 150),
  personalExperienceChoice: z.enum(['Yes', 'No'], {
    errorMap: () => ({ message: 'Please select Yes or No for personal/relatives experience' }),
  }),
  personalExperience: requiredWordLimited('Have you / relatives faced this problem', 120),
  motivation: requiredWordLimited('What motivated you to choose this problem', 120),
  currentSolutions: requiredWordLimited('Current solutions to this problem', 150),
  drawbacks: optionalWordLimited('Drawbacks in current solutions', 150),
  isRelevant: checklistItemZod('Is it a relevant problem?', 80),
  isTeamPassionate: checklistItemZod('Is it one your team feels passionate about?', 80),
  isPainfulOrDesirable: checklistItemZod('Is it highly painful or highly desirable to solve?', 80),
  mattersToMany: checklistItemZod('Is it one that matters to many people or companies?', 80),
  notAlreadySolved: checklistItemZod('Has it not been solved many times already?', 80),
  originalityConfirmed: z.boolean().refine((v) => v === true, {
    message: 'Please confirm that your submission is original and not AI-generated.',
  }),
});

const updateProblemStatementZod = z.object({
  reviewStatus: z
    .enum(['Submitted', 'Under Review', 'Shortlisted', 'Not Shortlisted'])
    .optional(),
  score: z.union([z.number().min(0).max(100), z.null()]).optional(),
  reviewerNotes: z.string().trim().max(1000).optional(),
});

const emailSendZod = z.object({
  mode: z.enum(['test', 'bulk']),
  testEmail: z.string().trim().email().optional(),
  campus: z.string().trim().optional(),
  filter: z.enum(['all', 'not_submitted', 'submitted']).optional().default('all'),
  subject: z.string().trim().min(3, 'Subject is required').max(180),
  bodyTemplate: z.string().trim().min(10, 'Email message is required').max(5000),
});

module.exports = {
  countWords,
  createRegistrationZod,
  updateStatusZod,
  phase1VerifyZod,
  phase1SubmitZod,
  updateProblemStatementZod,
  emailSendZod,
};
