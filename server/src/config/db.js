import mongoose from 'mongoose';
import { config } from './env.js';
import { createMemoryModel, localStore } from './inMemoryStore.js';
import { seedDatabase } from '../seed/seedDatabase.js';

export let isMemoryMode = false;

export const connectDB = async () => {
  try {
    console.log(`[DB] Attempting connection to MongoDB at: ${config.MONGODB_URI}`);
    await mongoose.connect(config.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`[DB] Connected successfully to MongoDB at ${mongoose.connection.host}`);
    isMemoryMode = false;
  } catch (err) {
    console.warn(`[DB] External/Local MongoDB connection unavailable (${err.message}).`);
    console.log(`[DB] Activating built-in high-performance zero-dependency database engine...`);
    isMemoryMode = true;

    // Check if store is empty; if so, populate initial seed data
    const existingUsers = localStore.getCollection('users');
    if (existingUsers.length === 0) {
      console.log(`[DB] Store empty. Automatically seeding demo departments, officers, complaints & agent logs...`);
      await seedDatabase();
    } else {
      console.log(`[DB] Loaded ${existingUsers.length} existing user records and grievances from persistent local database.`);
    }
  }
};

export const closeDB = async () => {
  if (!isMemoryMode) {
    await mongoose.disconnect();
  }
};
