// ============================================
// INDEXEDDB STORAGE LAYER FOR DAILY PLANS
// ============================================

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { DailyPlan, DailyPlanFormData, PlanItem } from '@/types';
import { v4 as uuidv4 } from 'uuid';

// Database schema
interface DailyPlansDB extends DBSchema {
  dailyPlans: {
    key: string;
    value: DailyPlan;
    indexes: {
      'by-userId': string;
      'by-date': string;
      'by-userId-date': [string, string];
    };
  };
}

const DB_NAME = 'trading-journal-daily-plans';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<DailyPlansDB> | null = null;

// Initialize and get database instance
async function getDB(): Promise<IDBPDatabase<DailyPlansDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<DailyPlansDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const store = db.createObjectStore('dailyPlans', { keyPath: 'id' });
      store.createIndex('by-userId', 'userId');
      store.createIndex('by-date', 'date');
      store.createIndex('by-userId-date', ['userId', 'date']);
    },
  });

  return dbInstance;
}

// ============================================
// DAILY PLAN CRUD OPERATIONS
// ============================================

/**
 * Save or update a daily plan
 */
export async function saveDailyPlan(
  userId: string,
  planData: DailyPlanFormData
): Promise<DailyPlan> {
  const db = await getDB();
  const now = new Date().toISOString();

  // Check if a plan already exists for this date
  const existing = await getDailyPlanByDate(userId, planData.date);

  if (existing) {
    // Update existing plan
    const updatedPlan: DailyPlan = {
      ...existing,
      items: planData.items,
      notes: planData.notes ?? existing.notes,
      allCompleted: planData.items.length > 0 && planData.items.every((item) => item.completed),
      updatedAt: now,
    };
    await db.put('dailyPlans', updatedPlan);
    return updatedPlan;
  }

  // Create new plan
  const plan: DailyPlan = {
    id: uuidv4(),
    userId,
    date: planData.date,
    items: planData.items,
    notes: planData.notes || '',
    allCompleted: planData.items.length > 0 && planData.items.every((item) => item.completed),
    createdAt: now,
    updatedAt: now,
  };

  await db.put('dailyPlans', plan);
  return plan;
}

/**
 * Update plan item completion status
 */
export async function updatePlanItemStatus(
  planId: string,
  userId: string,
  itemId: string,
  completed: boolean
): Promise<DailyPlan | null> {
  const db = await getDB();
  const plan = await db.get('dailyPlans', planId);

  if (!plan || plan.userId !== userId) return null;

  const updatedItems = plan.items.map((item) =>
    item.id === itemId ? { ...item, completed } : item
  );

  const updatedPlan: DailyPlan = {
    ...plan,
    items: updatedItems,
    allCompleted: updatedItems.length > 0 && updatedItems.every((item) => item.completed),
    updatedAt: new Date().toISOString(),
  };

  await db.put('dailyPlans', updatedPlan);
  return updatedPlan;
}

/**
 * Get daily plan by date for a user
 */
export async function getDailyPlanByDate(
  userId: string,
  date: string
): Promise<DailyPlan | null> {
  const db = await getDB();
  const plans = await db.getAllFromIndex(
    'dailyPlans',
    'by-userId-date',
    [userId, date]
  );
  return plans.length > 0 ? plans[0] : null;
}

/**
 * Get all daily plans for a user
 */
export async function getDailyPlans(userId: string): Promise<DailyPlan[]> {
  const db = await getDB();
  const plans = await db.getAllFromIndex('dailyPlans', 'by-userId', userId);
  return plans.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

/**
 * Get daily plans within a date range
 */
export async function getDailyPlansByDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<DailyPlan[]> {
  const db = await getDB();
  const allPlans = await db.getAllFromIndex('dailyPlans', 'by-userId', userId);

  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();

  return allPlans
    .filter((plan) => {
      const planTime = new Date(plan.date).getTime();
      return planTime >= start && planTime <= end;
    })
    .sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
}

/**
 * Delete a daily plan
 */
export async function deleteDailyPlan(
  planId: string,
  userId: string
): Promise<boolean> {
  const db = await getDB();
  const plan = await db.get('dailyPlans', planId);

  if (!plan || plan.userId !== userId) return false;

  await db.delete('dailyPlans', planId);
  return true;
}

/**
 * Clear all daily plans for a user
 */
export async function clearUserDailyPlans(userId: string): Promise<void> {
  const db = await getDB();
  const plans = await db.getAllFromIndex('dailyPlans', 'by-userId', userId);

  const tx = db.transaction('dailyPlans', 'readwrite');
  await Promise.all([
    ...plans.map((plan) => tx.store.delete(plan.id)),
    tx.done,
  ]);
}
