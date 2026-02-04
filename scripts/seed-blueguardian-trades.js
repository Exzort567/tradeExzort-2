// ============================================
// SEED SCRIPT FOR BLUEGUARDIAN ACCOUNT
// ============================================
// Run this in your browser console (F12) while on localhost:3000
// Make sure you're logged in as quibelkenneth@gmail.com

async function seedBlueGuardianTrades() {
  console.log('🔵 Starting BlueGuardian account seeding...');

  // Import the storage functions
  const { saveAccount } = await import('/lib/storage/accounts.ts');
  const { saveTrade } = await import('/lib/storage/trades.ts');

  // Get user ID from auth (you'll need to be logged in)
  const userId = 'YOUR_USER_ID_HERE'; // Replace with actual user ID from Supabase

  try {
    // 1. Create BlueGuardian Account
    console.log('📊 Creating BlueGuardian account...');
    const account = await saveAccount(userId, {
      name: 'BlueGuardian',
      accountType: 'funded',
      balance: 10000, // Adjust as needed
      propFirmName: 'BlueGuardian',
      maxDailyDrawdown: 5, // 5%
      maxDrawdown: 10, // 10%
      consistency: 20, // 20%
    });
    console.log('✅ Account created:', account);

    const accountId = account.id;

    // 2. Prepare trades data
    const tradesData = [
      { symbol: 'XAUUSD', side: 'SELL', pnl: -4.67, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -6.11, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -21.18, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -10.47, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -6.40, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -5.48, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -4.95, date: '2026-02-04', session: 'London', assetType: 'Commodities' },
      { symbol: 'GBPUSD', side: 'BUY', pnl: -23.00, date: '2026-02-04', session: 'London', assetType: 'Forex' },
      { symbol: 'US30', side: 'SELL', pnl: 10.95, date: '2026-02-04', session: 'London', assetType: 'Indices' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -26.19, date: '2026-02-03', session: 'Asia', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -7.71, date: '2026-02-03', session: 'Asia', assetType: 'Commodities' },
      { symbol: 'NAS100', side: 'SELL', pnl: -13.47, date: '2026-02-03', session: 'Asia', assetType: 'Indices' },
      { symbol: 'NAS100', side: 'SELL', pnl: -23.68, date: '2026-02-03', session: 'Asia', assetType: 'Indices' },
      { symbol: 'US30', side: 'BUY', pnl: -0.53, date: '2026-02-03', session: 'Asia', assetType: 'Indices' },
      { symbol: 'EURUSD', side: 'SELL', pnl: 34.00, date: '2026-02-03', session: 'Asia', assetType: 'Forex' },
      { symbol: 'EURUSD', side: 'BUY', pnl: -13.60, date: '2026-02-03', session: 'Asia', assetType: 'Forex' },
      { symbol: 'EURUSD', side: 'BUY', pnl: -14.40, date: '2026-02-03', session: 'Asia', assetType: 'Forex' },
      { symbol: 'NAS100', side: 'SELL', pnl: -21.59, date: '2026-02-02', session: 'London', assetType: 'Indices' },
      { symbol: 'NAS100', side: 'SELL', pnl: -19.25, date: '2026-02-02', session: 'London', assetType: 'Indices' },
      { symbol: 'NAS100', side: 'SELL', pnl: -45.78, date: '2026-02-02', session: 'London', assetType: 'Indices' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -15.99, date: '2026-02-02', session: 'London', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'SELL', pnl: -20.61, date: '2026-02-02', session: 'London', assetType: 'Commodities' },
      { symbol: 'NAS100', side: 'SELL', pnl: -45.78, date: '2026-02-02', session: 'London', assetType: 'Indices' },
      { symbol: 'USDJPY', side: 'BUY', pnl: 26.46, date: '2026-02-02', session: 'London', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'BUY', pnl: -4.13, date: '2026-02-02', session: 'London', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'BUY', pnl: 55.24, date: '2026-02-02', session: 'London', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: -24.80, date: '2026-02-02', session: 'London', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: -36.68, date: '2026-02-02', session: 'London', assetType: 'Forex' },
      { symbol: 'XAUUSD', side: 'BUY', pnl: 49.50, date: '2026-02-02', session: 'Asia', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'BUY', pnl: -0.92, date: '2026-02-02', session: 'Asia', assetType: 'Commodities' },
      { symbol: 'XAUUSD', side: 'BUY', pnl: -0.16, date: '2026-02-02', session: 'Asia', assetType: 'Commodities' },
      { symbol: 'USDJPY', side: 'SELL', pnl: -29.05, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: -32.28, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: -13.94, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: -18.98, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: -54.22, date: '2026-02-02', session: 'Asia', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: 45.64, date: '2026-01-30', session: 'London', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: 17.14, date: '2026-01-30', session: 'London', assetType: 'Forex' },
      { symbol: 'NAS100', side: 'BUY', pnl: -23.90, date: '2026-01-30', session: 'London', assetType: 'Indices' },
      { symbol: 'USDJPY', side: 'SELL', pnl: 26.28, date: '2026-01-30', session: 'London', assetType: 'Forex' },
      { symbol: 'USDJPY', side: 'SELL', pnl: 0.91, date: '2026-01-30', session: 'London', assetType: 'Forex' },
    ];

    // 3. Add trades
    console.log(`📈 Adding ${tradesData.length} trades...`);
    let successCount = 0;
    let failCount = 0;

    for (const tradeData of tradesData) {
      try {
        const trade = await saveTrade(userId, {
          accountId: accountId,
          symbol: tradeData.symbol,
          assetType: tradeData.assetType,
          session: tradeData.session,
          pnl: tradeData.pnl,
          tradeDate: tradeData.date,
          screenshots: [],
          confluences: [],
          comment: `${tradeData.side} trade imported from MT5`,
        });
        successCount++;
        console.log(`✅ Added ${tradeData.symbol} (${tradeData.pnl})`);
      } catch (error) {
        failCount++;
        console.error(`❌ Failed to add ${tradeData.symbol}:`, error);
      }
    }

    console.log('');
    console.log('🎉 SEEDING COMPLETE!');
    console.log(`✅ Successfully added: ${successCount} trades`);
    console.log(`❌ Failed: ${failCount} trades`);
    console.log(`📊 Account ID: ${accountId}`);
    console.log('');
    console.log('Refresh the page to see your trades!');

  } catch (error) {
    console.error('❌ Error during seeding:', error);
  }
}

// Run the function
seedBlueGuardianTrades();
