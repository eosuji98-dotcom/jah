export interface Task {
  id: string;
  weekKey: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export interface GymSession {
  id: string;
  date: string;
  weekKey: string;
  notes: string;
  createdAt: string;
}

export interface WeeklyFocus {
  id: string;
  weekKey: string;
  focus: string;
  goals: string[];
  updatedAt: string;
}

export interface Reflection {
  id: string;
  weekKey: string;
  content: string;
  updatedAt: string;
}

export interface Book {
  id: string;
  olKey: string;
  title: string;
  author: string;
  coverUrl: string;
  status: string;
  quarterKey: string;
  startedAt: string;
  finishedAt: string | null;
}

export interface Habit {
  id: string;
  label: string;
  sublabel: string;
  icon: string;
  color: string;
  bg: string;
  borderColor: string;
  goal: number;
  section: string;
  sortOrder: number;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  createdAt: string;
}

export interface CreditCard {
  id: string;
  name: string;
  balance: string;
  originalBalance: string;
  creditLimit: string;
  color: string;
  sortOrder: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  currentAmount: string;
  goalAmount: string;
  color: string;
}

export interface QuarterlyGoal {
  id: string;
  quarterKey: string;
  category: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export interface Achievement {
  id: string;
  quarterKey: string;
  text: string;
  createdAt: string;
}

export interface ParkingLotItem {
  id: string;
  quarterKey: string;
  text: string;
  createdAt: string;
}

export interface BucketListItem {
  id: string;
  text: string;
  completed: boolean;
  completedAt: string | null;
  category: string;
  createdAt: string;
}

export interface YearlyReflection {
  id: string;
  year: number;
  vision: string;
  nonNegotiables: string;
  focus: string;
  changes: string;
  updatedAt: string;
}

export interface YearlyGoal {
  id: string;
  year: number;
  category: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  startTime: string;
  endTime: string;
  calendarName: string;
  externalId: string;
}
