import { neon } from '@neondatabase/serverless';

let initialized = false;

export async function initDb() {
  if (initialized) return;
  initialized = true;

  const sql = neon(process.env.DATABASE_URL!);

  await sql`
    CREATE TABLE IF NOT EXISTS tasks (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      week_key TEXT NOT NULL,
      text TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS gym_sessions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      date DATE NOT NULL,
      week_key TEXT NOT NULL,
      notes TEXT DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS weekly_focus (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      week_key TEXT NOT NULL UNIQUE,
      focus TEXT NOT NULL DEFAULT '',
      goals TEXT[] NOT NULL DEFAULT '{}',
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS reflections (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      week_key TEXT NOT NULL UNIQUE,
      content TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS currently_reading (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      ol_key TEXT NOT NULL,
      title TEXT NOT NULL,
      author TEXT NOT NULL DEFAULT '',
      cover_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'reading',
      quarter_key TEXT NOT NULL,
      started_at TIMESTAMP NOT NULL DEFAULT NOW(),
      finished_at TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS habits (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      label TEXT NOT NULL,
      sublabel TEXT DEFAULT '',
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      bg TEXT NOT NULL,
      border_color TEXT NOT NULL,
      goal INTEGER NOT NULL DEFAULT 7,
      section TEXT NOT NULL DEFAULT 'daily',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS habit_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      date DATE NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE(habit_id, date)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS credit_cards (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      balance NUMERIC(10,2) NOT NULL DEFAULT 0,
      original_balance NUMERIC(10,2) NOT NULL DEFAULT 0,
      credit_limit NUMERIC(10,2) NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#ffb830',
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS savings_goals (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      current_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
      goal_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#ffb830'
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS quarterly_goals (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      quarter_key TEXT NOT NULL,
      category TEXT NOT NULL,
      text TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS achievements (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      quarter_key TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS parking_lot (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      quarter_key TEXT NOT NULL,
      text TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS bucket_list (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      text TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT false,
      completed_at TIMESTAMP,
      category TEXT NOT NULL DEFAULT 'Personal',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS yearly_reflections (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      year INTEGER NOT NULL UNIQUE,
      vision TEXT NOT NULL DEFAULT '',
      non_negotiables TEXT NOT NULL DEFAULT '',
      focus TEXT NOT NULL DEFAULT '',
      changes TEXT NOT NULL DEFAULT '',
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS yearly_goals (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      year INTEGER NOT NULL,
      category TEXT NOT NULL,
      text TEXT NOT NULL,
      completed BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS calendar_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      date DATE NOT NULL,
      title TEXT NOT NULL,
      start_time TEXT NOT NULL DEFAULT '',
      end_time TEXT NOT NULL DEFAULT '',
      calendar_name TEXT NOT NULL DEFAULT '',
      external_id TEXT NOT NULL UNIQUE
    )
  `;
}
