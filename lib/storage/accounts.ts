// ============================================
// INDEXEDDB STORAGE LAYER FOR ACCOUNTS
// ============================================

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { TradingAccount, AccountFormData, AccountStatus, ChallengeAccount, FundedAccount, PersonalAccount, BacktestAccount } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { getLastDailyResetTime } from '@/lib/accountMetrics';

// Database schema
interface AccountsDB extends DBSchema {
  accounts: {
    key: string;
    value: TradingAccount;
    indexes: {
      'by-userId': string;
      'by-type': string;
      'by-userId-type': [string, string];
    };
  };
}

const DB_NAME = 'trading-journal-accounts';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<AccountsDB> | null = null;

// Initialize and get database instance
async function getDB(): Promise<IDBPDatabase<AccountsDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<AccountsDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create accounts object store
      const accountStore = db.createObjectStore('accounts', { keyPath: 'id' });
      
      // Create indexes for efficient queries
      accountStore.createIndex('by-userId', 'userId');
      accountStore.createIndex('by-type', 'accountType');
      accountStore.createIndex('by-userId-type', ['userId', 'accountType']);
    },
  });

  return dbInstance;
}

// ============================================
// ACCOUNT CRUD OPERATIONS
// ============================================

/**
 * Save a new account to IndexedDB
 */
export async function saveAccount(
  userId: string,
  accountData: AccountFormData
): Promise<TradingAccount> {
  const db = await getDB();
  const now = new Date().toISOString();
  const lastResetTime = getLastDailyResetTime().toISOString();
  const baseAccount = {
    id: uuidv4(),
    userId,
    name: accountData.name,
    balance: accountData.balance,
    status: 'active' as const,
    createdAt: now,
    updatedAt: now,
  };

  let account: TradingAccount;

  if (accountData.accountType === 'challenge') {
    account = {
      ...baseAccount,
      accountType: 'challenge',
      propFirmName: accountData.propFirmName || '',
      maxDailyDrawdown: accountData.maxDailyDrawdown || 0,
      maxDrawdown: accountData.maxDrawdown || 0,
      profitTarget: accountData.profitTarget || 0,
      consistency: accountData.consistency,
      initialBalance: accountData.balance,
      currentBalance: accountData.balance,
      dailyLoss: 0,
      dailyLossResetDate: lastResetTime,
    } as ChallengeAccount;
  } else if (accountData.accountType === 'funded') {
    account = {
      ...baseAccount,
      accountType: 'funded',
      propFirmName: accountData.propFirmName || '',
      maxDailyDrawdown: accountData.maxDailyDrawdown || 0,
      maxDrawdown: accountData.maxDrawdown || 0,
      consistency: accountData.consistency,
      initialBalance: accountData.balance,
      currentBalance: accountData.balance,
      dailyLoss: 0,
      dailyLossResetDate: lastResetTime,
    } as FundedAccount;
  } else if (accountData.accountType === 'backtest') {
    account = {
      ...baseAccount,
      accountType: 'backtest',
      currentBalance: accountData.balance,
    } as BacktestAccount;
  } else {
    account = {
      ...baseAccount,
      accountType: 'personal',
      currentBalance: accountData.balance,
    } as PersonalAccount;
  }

  await db.put('accounts', account);
  return account;
}

/**
 * Update an existing account
 */
export async function updateAccount(
  accountId: string,
  userId: string,
  accountData: Partial<AccountFormData>
): Promise<TradingAccount | null> {
  const db = await getDB();
  const existingAccount = await db.get('accounts', accountId);

  if (!existingAccount || existingAccount.userId !== userId) {
    return null;
  }

  const updatedAccount: TradingAccount = {
    ...existingAccount,
    ...accountData,
    updatedAt: new Date().toISOString(),
  } as TradingAccount;

  await db.put('accounts', updatedAccount);
  return updatedAccount;
}

/**
 * Delete an account
 */
export async function deleteAccount(
  accountId: string,
  userId: string
): Promise<boolean> {
  const db = await getDB();
  const existingAccount = await db.get('accounts', accountId);

  if (!existingAccount || existingAccount.userId !== userId) {
    return false;
  }

  await db.delete('accounts', accountId);
  return true;
}

/**
 * Get a single account by ID
 */
export async function getAccount(
  accountId: string,
  userId: string
): Promise<TradingAccount | null> {
  const db = await getDB();
  const account = await db.get('accounts', accountId);

  if (!account || account.userId !== userId) {
    return null;
  }

  return account;
}

/**
 * Get all accounts for a user
 */
export async function getAccounts(userId: string): Promise<TradingAccount[]> {
  const db = await getDB();
  const allAccounts = await db.getAllFromIndex('accounts', 'by-userId', userId);
  
  // Sort by creation date descending (newest first)
  return allAccounts.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Get accounts by type for a user
 */
export async function getAccountsByType(
  userId: string,
  accountType: string
): Promise<TradingAccount[]> {
  const db = await getDB();
  const accounts = await db.getAllFromIndex(
    'accounts',
    'by-userId-type',
    [userId, accountType]
  );
  
  return accounts.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Update account status (active, passed, breached)
 */
export async function updateAccountStatus(
  accountId: string,
  userId: string,
  status: AccountStatus,
  closureReason?: string
): Promise<TradingAccount | null> {
  const db = await getDB();
  const account = await db.get('accounts', accountId);

  if (!account || account.userId !== userId) {
    return null;
  }

  const now = new Date().toISOString();
  const updatedAccount: TradingAccount = {
    ...account,
    status,
    closedAt: status !== 'active' ? now : undefined,
    closureReason: closureReason || undefined,
    updatedAt: now,
  } as TradingAccount;

  await db.put('accounts', updatedAccount);
  return updatedAccount;
}

/**
 * Update lessons learned for a closed account
 */
export async function updateAccountLessons(
  accountId: string,
  userId: string,
  lessonsLearned: string
): Promise<TradingAccount | null> {
  const db = await getDB();
  const account = await db.get('accounts', accountId);

  if (!account || account.userId !== userId) {
    return null;
  }

  const updatedAccount: TradingAccount = {
    ...account,
    lessonsLearned,
    updatedAt: new Date().toISOString(),
  } as TradingAccount;

  await db.put('accounts', updatedAccount);
  return updatedAccount;
}

/**
 * Update account balance
 */
export async function updateAccountBalance(
  accountId: string,
  userId: string,
  newBalance: number
): Promise<TradingAccount | null> {
  return updateAccount(accountId, userId, { balance: newBalance });
}

/**
 * Update daily loss reset date for funded/challenge accounts
 */
export async function updateDailyLossResetDate(
  accountId: string,
  userId: string
): Promise<TradingAccount | null> {
  const db = await getDB();
  const account = await db.get('accounts', accountId);

  if (!account || account.userId !== userId) {
    return null;
  }

  if (account.accountType === 'funded' || account.accountType === 'challenge') {
    const lastResetTime = getLastDailyResetTime().toISOString();
    const updatedAccount = {
      ...account,
      dailyLossResetDate: lastResetTime,
      updatedAt: new Date().toISOString(),
    } as FundedAccount | ChallengeAccount;

    await db.put('accounts', updatedAccount);
    return updatedAccount;
  }

  return account;
}

/**
 * Clear all accounts for a user (for data management)
 */
export async function clearUserAccounts(userId: string): Promise<void> {
  const db = await getDB();
  const accounts = await db.getAllFromIndex('accounts', 'by-userId', userId);
  
  const tx = db.transaction('accounts', 'readwrite');
  await Promise.all([
    ...accounts.map((account) => tx.store.delete(account.id)),
    tx.done,
  ]);
}

/**
 * Export all accounts for a user (for backup)
 */
export async function exportAccounts(userId: string): Promise<string> {
  const accounts = await getAccounts(userId);
  return JSON.stringify(accounts, null, 2);
}

/**
 * Import accounts from JSON (for restore)
 */
export async function importAccounts(
  userId: string,
  jsonData: string
): Promise<number> {
  const db = await getDB();
  const accounts: TradingAccount[] = JSON.parse(jsonData);
  const now = new Date().toISOString();
  
  let importedCount = 0;
  
  for (const account of accounts) {
    // Create new account with current user's ID
    const newAccount: TradingAccount = {
      ...account,
      id: uuidv4(), // Generate new ID to avoid conflicts
      userId,
      createdAt: now,
      updatedAt: now,
    };
    
    await db.put('accounts', newAccount);
    importedCount++;
  }
  
  return importedCount;
}

/**
 * Fix all funded/challenge accounts to have the correct daily loss reset date
 * This is a utility function to update existing accounts that may have incorrect reset dates
 */
export async function fixAllAccountResetDates(userId: string): Promise<number> {
  const db = await getDB();
  const accounts = await getAccounts(userId);
  const lastResetTime = getLastDailyResetTime().toISOString();
  let updatedCount = 0;
  
  for (const account of accounts) {
    if (account.accountType === 'funded' || account.accountType === 'challenge') {
      const updatedAccount = {
        ...account,
        dailyLossResetDate: lastResetTime,
        updatedAt: new Date().toISOString(),
      } as FundedAccount | ChallengeAccount;
      
      await db.put('accounts', updatedAccount);
      updatedCount++;
    }
  }
  
  return updatedCount;
}
