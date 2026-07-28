import { pgTable, uuid, text, boolean, timestamp, integer, numeric, date, unique } from 'drizzle-orm/pg-core';

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  weekKey: text('week_key').notNull(),
  text: text('text').notNull(),
  completed: boolean('completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const gymSessions = pgTable('gym_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  date: date('date').notNull(),
  weekKey: text('week_key').notNull(),
  notes: text('notes').default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const weeklyFocus = pgTable('weekly_focus', {
  id: uuid('id').defaultRandom().primaryKey(),
  weekKey: text('week_key').notNull().unique(),
  focus: text('focus').default('').notNull(),
  goals: text('goals').array().default([]).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const reflections = pgTable('reflections', {
  id: uuid('id').defaultRandom().primaryKey(),
  weekKey: text('week_key').notNull().unique(),
  content: text('content').default('').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const currentlyReading = pgTable('currently_reading', {
  id: uuid('id').defaultRandom().primaryKey(),
  olKey: text('ol_key').notNull(),
  title: text('title').notNull(),
  author: text('author').default('').notNull(),
  coverUrl: text('cover_url').default('').notNull(),
  status: text('status').default('reading').notNull(),
  quarterKey: text('quarter_key').notNull(),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  finishedAt: timestamp('finished_at'),
});

export const habits = pgTable('habits', {
  id: uuid('id').defaultRandom().primaryKey(),
  label: text('label').notNull(),
  sublabel: text('sublabel').default(''),
  icon: text('icon').notNull(),
  color: text('color').notNull(),
  bg: text('bg').notNull(),
  borderColor: text('border_color').notNull(),
  goal: integer('goal').default(7).notNull(),
  section: text('section').default('daily').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const habitLogs = pgTable('habit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  habitId: uuid('habit_id').notNull().references(() => habits.id, { onDelete: 'cascade' }),
  date: date('date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  uniq: unique().on(t.habitId, t.date),
}));

export const creditCards = pgTable('credit_cards', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  balance: numeric('balance', { precision: 10, scale: 2 }).default('0').notNull(),
  originalBalance: numeric('original_balance', { precision: 10, scale: 2 }).default('0').notNull(),
  creditLimit: numeric('credit_limit', { precision: 10, scale: 2 }).default('0').notNull(),
  color: text('color').default('#ffb830').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
});

export const savingsGoals = pgTable('savings_goals', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  currentAmount: numeric('current_amount', { precision: 10, scale: 2 }).default('0').notNull(),
  goalAmount: numeric('goal_amount', { precision: 10, scale: 2 }).default('0').notNull(),
  color: text('color').default('#ffb830').notNull(),
});

export const quarterlyGoals = pgTable('quarterly_goals', {
  id: uuid('id').defaultRandom().primaryKey(),
  quarterKey: text('quarter_key').notNull(),
  category: text('category').notNull(),
  text: text('text').notNull(),
  completed: boolean('completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const achievements = pgTable('achievements', {
  id: uuid('id').defaultRandom().primaryKey(),
  quarterKey: text('quarter_key').notNull(),
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const parkingLot = pgTable('parking_lot', {
  id: uuid('id').defaultRandom().primaryKey(),
  quarterKey: text('quarter_key').notNull(),
  text: text('text').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bucketList = pgTable('bucket_list', {
  id: uuid('id').defaultRandom().primaryKey(),
  text: text('text').notNull(),
  completed: boolean('completed').default(false).notNull(),
  completedAt: timestamp('completed_at'),
  category: text('category').default('Personal').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const yearlyReflections = pgTable('yearly_reflections', {
  id: uuid('id').defaultRandom().primaryKey(),
  year: integer('year').notNull().unique(),
  vision: text('vision').default('').notNull(),
  nonNegotiables: text('non_negotiables').default('').notNull(),
  focus: text('focus').default('').notNull(),
  changes: text('changes').default('').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const yearlyGoals = pgTable('yearly_goals', {
  id: uuid('id').defaultRandom().primaryKey(),
  year: integer('year').notNull(),
  category: text('category').notNull(),
  text: text('text').notNull(),
  completed: boolean('completed').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const calendarEvents = pgTable('calendar_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  date: date('date').notNull(),
  title: text('title').notNull(),
  startTime: text('start_time').default('').notNull(),
  endTime: text('end_time').default('').notNull(),
  calendarName: text('calendar_name').default('').notNull(),
  externalId: text('external_id').notNull().unique(),
});
