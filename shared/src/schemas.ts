import { z } from 'zod';
import { isValidCalendarDate, isValidTimezone } from './dates.js';

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  timestamp: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const CalendarDateSchema = z
  .string()
  .refine(isValidCalendarDate, 'Date must be a valid YYYY-MM-DD calendar date');

export const TimezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine(isValidTimezone, 'Invalid IANA timezone');

// Auth & User
export const RegisterSchema = z.object({
  email: z.string().trim().email('Valid email is required').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  name: z.string().trim().min(1, 'Name is required').max(60, 'Name must be 60 characters or less'),
  timezone: TimezoneSchema.optional().default('Asia/Kolkata'),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().email('Valid email is required').max(254),
  password: z.string().min(1, 'Password is required').max(128),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const UpdateSettingsSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  timezone: TimezoneSchema.optional(),
});
export type UpdateSettingsInput = z.infer<typeof UpdateSettingsSchema>;

export const DeleteAccountSchema = z.object({
  confirmEmail: z.string().trim().email(),
});
export type DeleteAccountInput = z.infer<typeof DeleteAccountSchema>;

export const UserPublicSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  timezone: z.string(),
  createdAt: z.string(),
});
export type UserPublic = z.infer<typeof UserPublicSchema>;

// Vision Goals
export const GoalStatusSchema = z.enum(['active', 'achieved']);
export type GoalStatus = z.infer<typeof GoalStatusSchema>;

export const GoalCreateSchema = z.object({
  title: z.string().trim().min(1, 'Goal title is required').max(300, 'Goal title must be 300 characters or less'),
  description: z.string().trim().max(300, 'Description must be 300 characters or less').optional().default(''),
  targetDate: z.string().optional().default(''),
});
export type GoalCreateInput = z.infer<typeof GoalCreateSchema>;

export const GoalUpdateSchema = z.object({
  title: z.string().trim().min(1).max(300).optional(),
  description: z.string().trim().max(300).optional(),
  targetDate: z.string().optional(),
  status: GoalStatusSchema.optional(),
});
export type GoalUpdateInput = z.infer<typeof GoalUpdateSchema>;

export const GoalSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  targetDate: z.string(),
  status: GoalStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type GoalDto = z.infer<typeof GoalSchema>;

// Habits
export const HabitNameSchema = z
  .string()
  .trim()
  .min(1, 'Habit name is required')
  .max(60, 'Habit name must be 60 characters or less');

export const HabitTypeSchema = z.enum(['habit', 'rule']);
export type HabitType = z.infer<typeof HabitTypeSchema>;

export const HabitCreateSchema = z.object({
  name: HabitNameSchema,
  description: z.string().trim().max(200, 'Description must be 200 characters or less').optional().default(''),
  type: HabitTypeSchema.optional().default('habit'),
  goalId: z.string().nullable().optional().default(null),
});
export type HabitCreateInput = z.infer<typeof HabitCreateSchema>;

export const HabitUpdateSchema = z
  .object({
    name: HabitNameSchema.optional(),
    description: z.string().trim().max(200).optional(),
    goalId: z.string().nullable().optional(),
    order: z.number().int().min(0).max(10000).optional(),
    archived: z.boolean().optional(),
  })
  .refine(
    (v) =>
      v.name !== undefined ||
      v.description !== undefined ||
      v.goalId !== undefined ||
      v.order !== undefined ||
      v.archived !== undefined,
    'At least one field must be provided',
  );
export type HabitUpdateInput = z.infer<typeof HabitUpdateSchema>;

export const HabitSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional().default(''),
  type: HabitTypeSchema,
  goalId: z.string().nullable().optional().default(null),
  startDate: CalendarDateSchema,
  archivedAt: z.string().nullable(),
  order: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type HabitDto = z.infer<typeof HabitSchema>;

// Logs
export const LogStatusSchema = z.enum(['done', 'missed', 'followed', 'break']);
export type LogStatus = z.infer<typeof LogStatusSchema>;

export const LogUpsertSchema = z.object({
  status: LogStatusSchema,
  note: z.string().trim().max(200, 'Note must be 200 characters or less').optional().default(''),
});
export type LogUpsertInput = z.infer<typeof LogUpsertSchema>;

export const LogQuerySchema = z.object({
  from: CalendarDateSchema,
  to: CalendarDateSchema,
});
export type LogQueryInput = z.infer<typeof LogQuerySchema>;

export const LogSchema = z.object({
  id: z.string(),
  habitId: z.string(),
  date: CalendarDateSchema,
  status: LogStatusSchema,
  note: z.string(),
  updatedAt: z.string(),
});
export type LogDto = z.infer<typeof LogSchema>;

// Stats
export const StatsRangeSchema = z.enum(['7', '30', '90', 'all']);
export type StatsRange = z.infer<typeof StatsRangeSchema>;

export const CompletionWindowSchema = z.object({
  eligibleDays: z.number().int().nonnegative(),
  doneDays: z.number().int().nonnegative(),
  percentage: z.number().int().min(0).max(100).nullable(), // null => "no data yet"
});
export type CompletionWindow = z.infer<typeof CompletionWindowSchema>;

export const HeatmapDaySchema = z.object({
  date: CalendarDateSchema,
  doneCount: z.number().int().nonnegative(),
  activeCount: z.number().int().nonnegative(),
  intensity: z.number().min(0).max(1).nullable(), // null when activeCount === 0
});
export type HeatmapDay = z.infer<typeof HeatmapDaySchema>;

export const HabitSummaryRowSchema = z.object({
  habitId: z.string(),
  name: z.string(),
  startDate: CalendarDateSchema,
  archivedAt: z.string().nullable(),
  currentStreak: z.number().int().nonnegative(),
  bestStreak: z.number().int().nonnegative(),
  totalDone: z.number().int().nonnegative(),
  completion: CompletionWindowSchema,
});
export type HabitSummaryRow = z.infer<typeof HabitSummaryRowSchema>;

export const WeeklyPointSchema = z.object({
  weekStart: CalendarDateSchema,
  eligibleDays: z.number().int().nonnegative(),
  doneDays: z.number().int().nonnegative(),
  percentage: z.number().int().min(0).max(100).nullable(),
});
export type WeeklyPoint = z.infer<typeof WeeklyPointSchema>;

export const OverviewStatsSchema = z.object({
  today: CalendarDateSchema,
  range: StatsRangeSchema,
  activeHabitCount: z.number().int().nonnegative(),
  totalDoneAllTime: z.number().int().nonnegative(),
  currentOverallStreak: z.number().int().nonnegative(),
  bestOverallStreak: z.number().int().nonnegative(),
  completion: CompletionWindowSchema,
  windows: z.object({
    '7': CompletionWindowSchema,
    '30': CompletionWindowSchema,
    '90': CompletionWindowSchema,
    all: CompletionWindowSchema,
  }),
  thirtyDayDeltaPoints: z.number().int().nullable(),
  heatmap: z.array(HeatmapDaySchema),
  weeklySeries: z.array(WeeklyPointSchema),
  habits: z.array(HabitSummaryRowSchema),
});
export type OverviewStats = z.infer<typeof OverviewStatsSchema>;

export const WeekdayStatSchema = z.object({
  weekday: z.number().int().min(0).max(6), // 0 = Sun .. 6 = Sat
  label: z.string(),
  eligibleDays: z.number().int().nonnegative(),
  doneDays: z.number().int().nonnegative(),
  percentage: z.number().int().min(0).max(100).nullable(),
});
export type WeekdayStat = z.infer<typeof WeekdayStatSchema>;

export const HabitDetailStatsSchema = z.object({
  today: CalendarDateSchema,
  habit: HabitSchema,
  currentStreak: z.number().int().nonnegative(),
  bestStreak: z.number().int().nonnegative(),
  totalDone: z.number().int().nonnegative(),
  windows: z.object({
    '7': CompletionWindowSchema,
    '30': CompletionWindowSchema,
    '90': CompletionWindowSchema,
    all: CompletionWindowSchema,
  }),
  bestWeekday: WeekdayStatSchema.nullable(),
  weakestWeekday: WeekdayStatSchema.nullable(),
  weekdays: z.array(WeekdayStatSchema),
  logs: z.array(LogSchema),
});
export type HabitDetailStats = z.infer<typeof HabitDetailStatsSchema>;
