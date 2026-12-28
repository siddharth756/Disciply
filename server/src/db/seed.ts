import bcrypt from 'bcryptjs';
import { addDays, getTodayInTimezone } from '@proof/shared';
import { env } from '../config/env.js';
import { connectDb, disconnectDb } from './connection.js';
import { UserModel } from '../models/User.js';
import { HabitModel } from '../models/Habit.js';
import { LogModel } from '../models/Log.js';

export async function runSeed(): Promise<void> {
  if (env.NODE_ENV === 'production') {
    throw new Error('Seed script refuses to run in production');
  }

  await connectDb(env.MONGODB_URI);

  const email = 'demo@proof.local';
  let user = await UserModel.findOne({ email });
  if (!user) {
    const passwordHash = await bcrypt.hash('ProofDemo123!', 12);
    user = await UserModel.create({
      email,
      passwordHash,
      name: 'Demo User',
      timezone: 'Asia/Kolkata',
    });
  }

  const today = getTodayInTimezone(user.timezone);
  const startDate = addDays(today, -119); // 120 days inclusive ending today

  const habitNames = ['Morning Run', 'Read 20 Pages', 'Deep Work 60m'];
  await HabitModel.deleteMany({ userId: user._id });
  await LogModel.deleteMany({ userId: user._id });

  const habits = await Promise.all(
    habitNames.map((name, idx) =>
      HabitModel.create({
        userId: user._id,
        name,
        nameKey: name.toLowerCase(),
        startDate,
        order: idx,
      }),
    ),
  );

  const logsToInsert: Array<{
    userId: typeof user._id;
    habitId: (typeof habits)[number]['_id'];
    date: string;
    status: 'done' | 'missed';
    note: string;
  }> = [];

  for (let i = 0; i < 120; i++) {
    const date = addDays(startDate, i);
    // Leave today unmarked so the user can test marking today
    if (date === today) continue;

    habits.forEach((habit, hIdx) => {
      // Deterministic realistic pattern (~75-85% done, occasional missed/unmarked)
      const mod = (i + hIdx * 3) % 11;
      if (mod === 9) {
        logsToInsert.push({
          userId: user._id,
          habitId: habit._id,
          date,
          status: 'missed',
          note: '',
        });
      } else if (mod !== 10) {
        logsToInsert.push({
          userId: user._id,
          habitId: habit._id,
          date,
          status: 'done',
          note: i % 15 === 0 ? 'Felt strong today' : '',
        });
      }
    });
  }

  await LogModel.insertMany(logsToInsert);
  console.log(
    `[seed] Seeded ${habits.length} habits and ${logsToInsert.length} logs for ${email} (${startDate} -> ${today})`,
  );
  await disconnectDb();
}

const isDirectRun = process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js');
if (isDirectRun) {
  runSeed().catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  });
}
