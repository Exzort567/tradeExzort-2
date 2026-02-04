// ============================================
// IMPORT BLUEGUARDIAN TRADES
// Paste this into browser console (F12) while on localhost:3000
// ============================================

(async function() {
  // Get user ID from window (exposed by dashboard layout)
  const userId = (window).__USER_ID__;
  const userEmail = (window).__USER_EMAIL__;
  
  if (!userId) {
    console.error('❌ No user ID found!');
    console.error('Make sure you are on a dashboard page (not /login or /register)');
    console.error('The dashboard layout exposes window.__USER_ID__');
    return;
  }
  
  console.log('👤 User:', userEmail);
  console.log('🆔 User ID:', userId);
  console.log('🔵 Starting BlueGuardian import...');
  
  // Open IndexedDB
  const accountsDB = await new Promise((resolve) => {
    const request = indexedDB.open('trading-journal-accounts', 1);
    request.onsuccess = () => resolve(request.result);
  });
  
  const tradesDB = await new Promise((resolve) => {
    const request = indexedDB.open('trading-journal', 1);
    request.onsuccess = () => resolve(request.result);
  });
  
  // Create account
  const accountId = crypto.randomUUID();
  const now = new Date().toISOString();
  
  const account = {
    id: accountId,
    userId: userId,
    name: 'BlueGuardian',
    accountType: 'funded',
    balance: 10000,
    propFirmName: 'BlueGuardian',
    maxDailyDrawdown: 5,
    maxDrawdown: 10,
    consistency: 20,
    createdAt: now,
    updatedAt: now,
  };
  
  const accountTx = accountsDB.transaction(['accounts'], 'readwrite');
  await accountTx.objectStore('accounts').add(account);
  await accountTx.complete;
  
  console.log('✅ Account created:', account.name);
  
  // Create trades
  const trades = [
    { symbol: 'XAUUSD', pnl: -4.67, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -6.11, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -21.18, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -10.47, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -6.40, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -5.48, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -4.95, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
    { symbol: 'GBPUSD', pnl: -23.00, date: '2026-02-04', session: 'London', assetType: 'Forex' },
    { symbol: 'US30', pnl: 10.95, date: '2026-02-04', session: 'London', assetType: 'Indices' },
    { symbol: 'XAUUSD', pnl: -26.19, date: '2026-02-03', session: 'Asia', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -7.71, date: '2026-02-03', session: 'Asia', assetType: 'Commodities' },
    { symbol: 'NAS100', pnl: -13.47, date: '2026-02-03', session: 'Asia', assetType: 'Indices' },
    { symbol: 'NAS100', pnl: -23.68, date: '2026-02-03', session: 'Asia', assetType: 'Indices' },
    { symbol: 'US30', pnl: -0.53, date: '2026-02-03', session: 'Asia', assetType: 'Indices' },
    { symbol: 'EURUSD', pnl: 34.00, date: '2026-02-03', session: 'Asia', assetType: 'Forex' },
    { symbol: 'EURUSD', pnl: -13.60, date: '2026-02-03', session: 'Asia', assetType: 'Forex' },
    { symbol: 'EURUSD', pnl: -14.40, date: '2026-02-03', session: 'Asia', assetType: 'Forex' },
    { symbol: 'NAS100', pnl: -21.59, date: '2026-02-02', session: 'London', assetType: 'Indices' },
    { symbol: 'NAS100', pnl: -19.25, date: '2026-02-02', session: 'London', assetType: 'Indices' },
    { symbol: 'NAS100', pnl: -45.78, date: '2026-02-02', session: 'London', assetType: 'Indices' },
    { symbol: 'XAUUSD', pnl: -15.99, date: '2026-02-02', session: 'London', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -20.61, date: '2026-02-02', session: 'London', assetType: 'Commodities' },
    { symbol: 'NAS100', pnl: -45.78, date: '2026-02-02', session: 'London', assetType: 'Indices' },
    { symbol: 'USDJPY', pnl: 26.46, date: '2026-02-02', session: 'London', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: -4.13, date: '2026-02-02', session: 'London', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: 55.24, date: '2026-02-02', session: 'London', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: -24.80, date: '2026-02-02', session: 'London', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: -36.68, date: '2026-02-02', session: 'London', assetType: 'Forex' },
    { symbol: 'XAUUSD', pnl: 49.50, date: '2026-02-02', session: 'Asia', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -0.92, date: '2026-02-02', session: 'Asia', assetType: 'Commodities' },
    { symbol: 'XAUUSD', pnl: -0.16, date: '2026-02-02', session: 'Asia', assetType: 'Commodities' },
    { symbol: 'USDJPY', pnl: -29.05, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: -32.28, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: -13.94, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: -18.98, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: -54.22, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: 45.64, date: '2026-01-30', session: 'London', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: 17.14, date: '2026-01-30', session: 'London', assetType: 'Forex' },
    { symbol: 'NAS100', pnl: -23.90, date: '2026-01-30', session: 'London', assetType: 'Indices' },
    { symbol: 'USDJPY', pnl: 26.28, date: '2026-01-30', session: 'London', assetType: 'Forex' },
    { symbol: 'USDJPY', pnl: 0.91, date: '2026-01-30', session: 'London', assetType: 'Forex' },
  ];
  
  let count = 0;
  for (const t of trades) {
    const trade = {
      id: crypto.randomUUID(),
      userId: userId,
      accountId: accountId,
      symbol: t.symbol,
      assetType: t.assetType,
      session: t.session,
      pnl: t.pnl,
      screenshots: [],
      confluences: [],
      comment: '',
      tradeDate: t.date,
      createdAt: now,
      updatedAt: now,
    };
    
    const tradeTx = tradesDB.transaction(['trades'], 'readwrite');
    await tradeTx.objectStore('trades').add(trade);
    await tradeTx.complete;
    count++;
  }
  
  console.log(`✅ Added ${count} trades to BlueGuardian account`);
  console.log('🎉 Done! Refresh the page to see your trades.');
  
  alert(`Successfully imported ${count} trades to BlueGuardian account! Refresh the page.`);
})();
