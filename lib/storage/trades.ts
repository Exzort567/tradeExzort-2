// ============================================
// INDEXEDDB STORAGE LAYER FOR TRADES
// ============================================

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Trade, TradeFormData } from '@/types';
import { v4 as uuidv4 } from 'uuid';

// Database schema
interface TradingJournalDB extends DBSchema {
  trades: {
    key: string;
    value: Trade;
    indexes: {
      'by-userId': string;
      'by-date': string;
      'by-userId-date': [string, string];
    };
  };
}

const DB_NAME = 'trading-journal';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<TradingJournalDB> | null = null;

// Initialize and get database instance
async function getDB(): Promise<IDBPDatabase<TradingJournalDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<TradingJournalDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create trades object store
      const tradeStore = db.createObjectStore('trades', { keyPath: 'id' });
      
      // Create indexes for efficient queries
      tradeStore.createIndex('by-userId', 'userId');
      tradeStore.createIndex('by-date', 'tradeDate');
      tradeStore.createIndex('by-userId-date', ['userId', 'tradeDate']);
    },
  });

  return dbInstance;
}

// ============================================
// TRADE CRUD OPERATIONS
// ============================================

/**
 * Save a new trade to IndexedDB
 */
export async function saveTrade(
  userId: string,
  tradeData: TradeFormData
): Promise<Trade> {
  const db = await getDB();
  const now = new Date().toISOString();

  // If tradeDate is date-only (YYYY-MM-DD), append current time to preserve timestamp
  let tradeDate = tradeData.tradeDate;
  if (tradeDate && !tradeDate.includes('T')) {
    // Date-only string, append current time
    const currentTime = now.split('T')[1]; // Get time portion
    tradeDate = `${tradeDate}T${currentTime}`;
  }

  const trade: Trade = {
    id: uuidv4(),
    userId,
    ...tradeData,
    tradeDate, // Use the potentially modified tradeDate
    createdAt: now,
    updatedAt: now,
  };

  await db.put('trades', trade);
  return trade;
}

/**
 * Update an existing trade
 */
export async function updateTrade(
  tradeId: string,
  userId: string,
  tradeData: Partial<TradeFormData>
): Promise<Trade | null> {
  const db = await getDB();
  const existingTrade = await db.get('trades', tradeId);

  if (!existingTrade || existingTrade.userId !== userId) {
    return null;
  }

  // If tradeDate is being updated and is date-only, append current time
  let processedData = { ...tradeData };
  if (processedData.tradeDate && !processedData.tradeDate.includes('T')) {
    const currentTime = new Date().toISOString().split('T')[1];
    processedData.tradeDate = `${processedData.tradeDate}T${currentTime}`;
  }

  const updatedTrade: Trade = {
    ...existingTrade,
    ...processedData,
    updatedAt: new Date().toISOString(),
  };

  await db.put('trades', updatedTrade);
  return updatedTrade;
}

/**
 * Delete a trade
 */
export async function deleteTrade(
  tradeId: string,
  userId: string
): Promise<boolean> {
  const db = await getDB();
  const existingTrade = await db.get('trades', tradeId);

  if (!existingTrade || existingTrade.userId !== userId) {
    return false;
  }

  await db.delete('trades', tradeId);
  return true;
}

/**
 * Get a single trade by ID
 */
export async function getTrade(
  tradeId: string,
  userId: string
): Promise<Trade | null> {
  const db = await getDB();
  const trade = await db.get('trades', tradeId);

  if (!trade || trade.userId !== userId) {
    return null;
  }

  return trade;
}

/**
 * Get all trades for a user
 */
export async function getTrades(userId: string): Promise<Trade[]> {
  const db = await getDB();
  const allTrades = await db.getAllFromIndex('trades', 'by-userId', userId);
  
  // Sort by trade date descending (newest first)
  return allTrades.sort(
    (a, b) => new Date(b.tradeDate).getTime() - new Date(a.tradeDate).getTime()
  );
}

/**
 * Get trades for a specific date
 */
export async function getTradesByDate(
  userId: string,
  date: string
): Promise<Trade[]> {
  const db = await getDB();
  const trades = await db.getAllFromIndex(
    'trades',
    'by-userId-date',
    [userId, date]
  );
  
  return trades.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Get trades within a date range
 */
export async function getTradesByDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<Trade[]> {
  const db = await getDB();
  const allTrades = await db.getAllFromIndex('trades', 'by-userId', userId);
  
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  
  return allTrades
    .filter((trade) => {
      const tradeTime = new Date(trade.tradeDate).getTime();
      return tradeTime >= start && tradeTime <= end;
    })
    .sort(
      (a, b) =>
        new Date(b.tradeDate).getTime() - new Date(a.tradeDate).getTime()
    );
}

/**
 * Clear all trades for a user (for data management)
 */
export async function clearUserTrades(userId: string): Promise<void> {
  const db = await getDB();
  const trades = await db.getAllFromIndex('trades', 'by-userId', userId);
  
  const tx = db.transaction('trades', 'readwrite');
  await Promise.all([
    ...trades.map((trade) => tx.store.delete(trade.id)),
    tx.done,
  ]);
}

/**
 * Export all trades for a user (for backup)
 */
export async function exportTrades(userId: string): Promise<string> {
  const trades = await getTrades(userId);
  return JSON.stringify(trades, null, 2);
}

/**
 * Import trades from JSON (for restore)
 */
export async function importTrades(
  userId: string,
  jsonData: string
): Promise<number> {
  const db = await getDB();
  const trades: Trade[] = JSON.parse(jsonData);
  const now = new Date().toISOString();
  
  let importedCount = 0;
  
  for (const trade of trades) {
    // Create new trade with current user's ID
    const newTrade: Trade = {
      ...trade,
      id: uuidv4(), // Generate new ID to avoid conflicts
      userId,
      createdAt: now,
      updatedAt: now,
    };
    
    await db.put('trades', newTrade);
    importedCount++;
  }
  
  return importedCount;
}
