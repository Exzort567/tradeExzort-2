// ============================================
// TRADES HOOK - CRUD OPERATIONS
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { Trade, TradeFormData } from '@/types';
import {
  getTrades as fetchTrades,
  saveTrade as storeTrade,
  updateTrade as modifyTrade,
  deleteTrade as removeTrade,
  getTradesByDate as fetchTradesByDate,
} from '@/lib/storage/trades';

export function useTrades(userId: string | null) {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all trades on mount and when userId changes
  useEffect(() => {
    if (!userId) {
      setTrades([]);
      setLoading(false);
      return;
    }

    const loadTrades = async () => {
      try {
        setLoading(true);
        const data = await fetchTrades(userId);
        setTrades(data);
        setError(null);
      } catch (err) {
        console.error('Error loading trades:', err);
        setError('Failed to load trades');
      } finally {
        setLoading(false);
      }
    };

    loadTrades();
  }, [userId]);

  // Add a new trade
  const addTrade = useCallback(
    async (tradeData: TradeFormData): Promise<Trade | null> => {
      if (!userId) return null;

      try {
        const newTrade = await storeTrade(userId, tradeData);
        setTrades((prev) => [newTrade, ...prev]);
        return newTrade;
      } catch (err) {
        console.error('Error saving trade:', err);
        setError('Failed to save trade');
        return null;
      }
    },
    [userId]
  );

  // Update an existing trade
  const editTrade = useCallback(
    async (
      tradeId: string,
      tradeData: Partial<TradeFormData>
    ): Promise<Trade | null> => {
      if (!userId) return null;

      try {
        const updatedTrade = await modifyTrade(tradeId, userId, tradeData);
        if (updatedTrade) {
          setTrades((prev) =>
            prev.map((t) => (t.id === tradeId ? updatedTrade : t))
          );
        }
        return updatedTrade;
      } catch (err) {
        console.error('Error updating trade:', err);
        setError('Failed to update trade');
        return null;
      }
    },
    [userId]
  );

  // Delete a trade
  const deleteTrade = useCallback(
    async (tradeId: string): Promise<boolean> => {
      if (!userId) return false;

      try {
        const success = await removeTrade(tradeId, userId);
        if (success) {
          setTrades((prev) => prev.filter((t) => t.id !== tradeId));
        }
        return success;
      } catch (err) {
        console.error('Error deleting trade:', err);
        setError('Failed to delete trade');
        return false;
      }
    },
    [userId]
  );

  // Get trades by date
  const getTradesByDate = useCallback(
    async (date: string): Promise<Trade[]> => {
      if (!userId) return [];

      try {
        return await fetchTradesByDate(userId, date);
      } catch (err) {
        console.error('Error fetching trades by date:', err);
        return [];
      }
    },
    [userId]
  );

  // Refresh trades
  const refreshTrades = useCallback(async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const data = await fetchTrades(userId);
      setTrades(data);
      setError(null);
    } catch (err) {
      console.error('Error refreshing trades:', err);
      setError('Failed to refresh trades');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return {
    trades,
    loading,
    error,
    addTrade,
    editTrade,
    deleteTrade,
    getTradesByDate,
    refreshTrades,
  };
}
