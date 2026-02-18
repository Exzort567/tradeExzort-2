// ============================================
// DAILY PLANS HOOK - CRUD OPERATIONS
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { DailyPlan, DailyPlanFormData } from '@/types';
import {
  getDailyPlans as fetchDailyPlans,
  getDailyPlanByDate as fetchDailyPlanByDate,
  saveDailyPlan as storeDailyPlan,
  updatePlanItemStatus as modifyPlanItemStatus,
  deleteDailyPlan as removeDailyPlan,
} from '@/lib/storage/dailyPlans';

export function useDailyPlans(userId: string | null) {
  const [plans, setPlans] = useState<DailyPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all plans on mount
  useEffect(() => {
    if (!userId) {
      setPlans([]);
      setLoading(false);
      return;
    }

    const loadPlans = async () => {
      try {
        setLoading(true);
        const data = await fetchDailyPlans(userId);
        setPlans(data);
        setError(null);
      } catch (err) {
        console.error('Error loading daily plans:', err);
        setError('Failed to load daily plans');
      } finally {
        setLoading(false);
      }
    };

    loadPlans();
  }, [userId]);

  // Save or update a daily plan
  const savePlan = useCallback(
    async (planData: DailyPlanFormData): Promise<DailyPlan | null> => {
      if (!userId) return null;

      try {
        const savedPlan = await storeDailyPlan(userId, planData);
        setPlans((prev) => {
          const existing = prev.findIndex((p) => p.date === savedPlan.date);
          if (existing >= 0) {
            const updated = [...prev];
            updated[existing] = savedPlan;
            return updated;
          }
          return [savedPlan, ...prev].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          );
        });
        return savedPlan;
      } catch (err) {
        console.error('Error saving daily plan:', err);
        setError('Failed to save daily plan');
        return null;
      }
    },
    [userId]
  );

  // Toggle a plan item's completion
  const togglePlanItem = useCallback(
    async (planId: string, itemId: string, completed: boolean): Promise<DailyPlan | null> => {
      if (!userId) return null;

      try {
        const updatedPlan = await modifyPlanItemStatus(planId, userId, itemId, completed);
        if (updatedPlan) {
          setPlans((prev) =>
            prev.map((p) => (p.id === updatedPlan.id ? updatedPlan : p))
          );
        }
        return updatedPlan;
      } catch (err) {
        console.error('Error toggling plan item:', err);
        setError('Failed to update plan item');
        return null;
      }
    },
    [userId]
  );

  // Get plan for a specific date
  const getPlanByDate = useCallback(
    (date: string): DailyPlan | undefined => {
      return plans.find((p) => p.date === date);
    },
    [plans]
  );

  // Delete a plan
  const deletePlan = useCallback(
    async (planId: string): Promise<boolean> => {
      if (!userId) return false;

      try {
        const success = await removeDailyPlan(planId, userId);
        if (success) {
          setPlans((prev) => prev.filter((p) => p.id !== planId));
        }
        return success;
      } catch (err) {
        console.error('Error deleting daily plan:', err);
        setError('Failed to delete daily plan');
        return false;
      }
    },
    [userId]
  );

  // Get contribution data (map of date -> allCompleted)
  const getContributionData = useCallback((): Map<string, boolean> => {
    const map = new Map<string, boolean>();
    plans.forEach((plan) => {
      map.set(plan.date, plan.allCompleted);
    });
    return map;
  }, [plans]);

  return {
    plans,
    loading,
    error,
    savePlan,
    togglePlanItem,
    getPlanByDate,
    deletePlan,
    getContributionData,
  };
}
