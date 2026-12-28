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

module.exports = {
  createRegistrationZod,
  updateStatusZod,
};
