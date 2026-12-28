import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../db';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Assignment } from '../models/Assignment';
import { insertSampleData } from './seedData';

/**
 * npm run seed             fills an empty database
 * npm run seed -- --reset  DELETES everything first, then fills it
 * Set ADMIN_EMAIL and ADMIN_PASSWORD to also create a manager who can make changes.
 */
async function seed() {
  await connectDb();

  if (process.argv.includes('--reset')) {
    await Promise.all([User.deleteMany({}), Project.deleteMany({}), Assignment.deleteMany({})]);
  } else if (await User.exists({})) {
    throw new Error('The database already has users. To delete everything and start again, run: npm run seed -- --reset');
  }

  await insertSampleData();

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    await User.create({
      email: ADMIN_EMAIL, name: 'Admin', role: 'manager', password: await bcrypt.hash(ADMIN_PASSWORD, 10),
    });
  }
  console.log('Sample data added');
}

seed()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
