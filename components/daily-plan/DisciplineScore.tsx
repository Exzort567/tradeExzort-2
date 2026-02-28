// ============================================
// DISCIPLINE SCORE COMPONENT
// Calculates and displays a discipline score for any given day
// based on plan adherence, trade count, emotional state, etc.
// ============================================

'use client';

import { useMemo } from 'react';
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Flame,
  Brain,
  XCircle,
} from 'lucide-react';
import { Trade, DailyPlan } from '@/types';

interface DisciplineScoreProps {
  trades: Trade[];
  plan?: DailyPlan | null;
  maxDailyTrades?: number;
}

interface ScoreBreakdown {
  label: string;
  score: number;
  maxScore: number;
  description: string;
  status: 'good' | 'warning' | 'bad';
}

export function DisciplineScore({ trades, plan, maxDailyTrades = 3 }: DisciplineScoreProps) {
  const { totalScore, maxPossible, grade, breakdown, color, bgColor } = useMemo(() => {
    const items: ScoreBreakdown[] = [];

    // 1. Plan adherence (30 points)
    if (plan) {
      const completedCount = plan.items.filter((i) => i.completed).length;
      const adherenceRatio = plan.items.length > 0 ? completedCount / plan.items.length : 0;
      const planScore = Math.round(adherenceRatio * 30);
      items.push({
        label: 'Plan Adherence',
        score: planScore,
        maxScore: 30,
        description: plan.allCompleted
          ? 'All plan items completed!'
          : `${completedCount}/${plan.items.length} items completed`,
        status: plan.allCompleted ? 'good' : adherenceRatio >= 0.5 ? 'warning' : 'bad',
      });
    } else {
      items.push({
        label: 'Plan Adherence',
        score: 0,
        maxScore: 30,
        description: 'No plan set for this day',
        status: 'bad',
      });
    }

    // 2. Trade count discipline (25 points)
    const tradeCount = trades.length;
    let tradeScore = 25;
    let tradeStatus: 'good' | 'warning' | 'bad' = 'good';
    let tradeDesc = '';

    if (tradeCount === 0) {
      tradeScore = 25; // No trades = disciplined (chose not to trade)
      tradeDesc = 'No trades — patience is discipline';
      tradeStatus = 'good';
    } else if (tradeCount <= maxDailyTrades) {
      tradeScore = 25;
      tradeDesc = `${tradeCount} trades (within ${maxDailyTrades} limit)`;
      tradeStatus = 'good';
    } else if (tradeCount <= maxDailyTrades + 1) {
      tradeScore = 15;
      tradeDesc = `${tradeCount} trades (1 over limit)`;
      tradeStatus = 'warning';
    } else {
      tradeScore = Math.max(0, 25 - (tradeCount - maxDailyTrades) * 8);
      tradeDesc = `${tradeCount} trades (${tradeCount - maxDailyTrades} over limit!)`;
      tradeStatus = 'bad';
    }
    items.push({
      label: 'Trade Count',
      score: tradeScore,
      maxScore: 25,
      description: tradeDesc,
      status: tradeStatus,
    });

    // 3. Emotional discipline (25 points)
    const badEmotions = ['Greedy', 'Impulsive', 'Revenge-seeking', 'Angry', 'Overconfident', 'Frustrated'];
    const goodEmotions = ['Disciplined', 'Patient', 'Calm', 'Focused', 'Confident'];
    
    let emotionScore = 25; // Default if no emotions logged
    let emotionDesc = 'No emotions logged';
    let emotionStatus: 'good' | 'warning' | 'bad' = 'good';

    if (trades.length > 0) {
      const allEmotions = trades.flatMap((t) => t.emotions || []);
      if (allEmotions.length > 0) {
        const badCount = allEmotions.filter((e) => badEmotions.includes(e)).length;
        const goodCount = allEmotions.filter((e) => goodEmotions.includes(e)).length;
        const totalEmotions = allEmotions.length;

        if (badCount === 0 && goodCount > 0) {
          emotionScore = 25;
          emotionDesc = 'All positive emotional states';
          emotionStatus = 'good';
        } else if (badCount === 0) {
          emotionScore = 20;
          emotionDesc = 'Neutral emotional state';
          emotionStatus = 'good';
        } else {
          const badRatio = badCount / totalEmotions;
          emotionScore = Math.max(0, Math.round(25 * (1 - badRatio * 1.5)));
          emotionDesc = `${badCount} negative emotions detected`;
          emotionStatus = badRatio > 0.5 ? 'bad' : 'warning';
        }
      }
    }
    items.push({
      label: 'Emotional State',
      score: emotionScore,
      maxScore: 25,
      description: emotionDesc,
      status: emotionStatus,
    });

    // 4. Risk management (20 points) — based on individual trade sizes vs average
    let riskScore = 20;
    let riskDesc = '';
    let riskStatus: 'good' | 'warning' | 'bad' = 'good';

    if (trades.length > 0) {
      const pnls = trades.map((t) => Math.abs(t.pnl));
      const avgPnl = pnls.reduce((a, b) => a + b, 0) / pnls.length;
      const maxPnl = Math.max(...pnls);

      // If any single trade has more than 3x the average, it might be overleveraged
      if (maxPnl > avgPnl * 3 && trades.length > 1) {
        riskScore = 10;
        riskDesc = 'Inconsistent position sizing detected';
        riskStatus = 'warning';
      } else {
        riskScore = 20;
        riskDesc = 'Consistent position sizing';
        riskStatus = 'good';
      }

      // Check for trades that lost more than average (potential moved stop loss)
      const bigLosses = trades.filter((t) => t.pnl < 0 && Math.abs(t.pnl) > avgPnl * 2);
      if (bigLosses.length > 0) {
        riskScore = Math.max(0, riskScore - bigLosses.length * 5);
        riskDesc = `${bigLosses.length} unusually large losses`;
        riskStatus = 'bad';
      }
    } else {
      riskDesc = 'No trades to evaluate';
    }
    items.push({
      label: 'Risk Management',
      score: riskScore,
      maxScore: 20,
      description: riskDesc,
      status: riskStatus,
    });

    // Calculate total
    const total = items.reduce((sum, i) => sum + i.score, 0);
    const max = items.reduce((sum, i) => sum + i.maxScore, 0);
    const percentage = max > 0 ? (total / max) * 100 : 0;

    let grade = '';
    let color = '';
    let bgColor = '';
    if (percentage >= 90) {
      grade = 'A+';
      color = 'text-emerald-400';
      bgColor = 'bg-emerald-500/10 border-emerald-500/20';
    } else if (percentage >= 80) {
      grade = 'A';
      color = 'text-emerald-400';
      bgColor = 'bg-emerald-500/10 border-emerald-500/20';
    } else if (percentage >= 70) {
      grade = 'B';
      color = 'text-blue-400';
      bgColor = 'bg-blue-500/10 border-blue-500/20';
    } else if (percentage >= 60) {
      grade = 'C';
      color = 'text-amber-400';
      bgColor = 'bg-amber-500/10 border-amber-500/20';
    } else if (percentage >= 40) {
      grade = 'D';
      color = 'text-orange-400';
      bgColor = 'bg-orange-500/10 border-orange-500/20';
    } else {
      grade = 'F';
      color = 'text-red-400';
      bgColor = 'bg-red-500/10 border-red-500/20';
    }

    return { totalScore: total, maxPossible: max, grade, breakdown: items, color, bgColor };
  }, [trades, plan, maxDailyTrades]);

  if (trades.length === 0 && !plan) return null;

  return (
    <div className={`rounded-xl border p-4 space-y-3 ${bgColor}`}>
      {/* Score Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield size={18} className={color} />
          <span className="text-sm font-medium text-white">Discipline Score</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-2xl font-black ${color}`}>{grade}</span>
          <span className="text-xs text-slate-400">{totalScore}/{maxPossible}</span>
        </div>
      </div>

      {/* Score Bar */}
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            grade.startsWith('A') ? 'bg-emerald-500' :
            grade === 'B' ? 'bg-blue-500' :
            grade === 'C' ? 'bg-amber-500' :
            grade === 'D' ? 'bg-orange-500' : 'bg-red-500'
          }`}
          style={{ width: `${(totalScore / maxPossible) * 100}%` }}
        />
      </div>

      {/* Breakdown */}
      <div className="space-y-2">
        {breakdown.map((item) => (
          <div key={item.label} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              {item.status === 'good' ? (
                <CheckCircle2 size={12} className="text-emerald-400" />
              ) : item.status === 'warning' ? (
                <AlertTriangle size={12} className="text-amber-400" />
              ) : (
                <XCircle size={12} className="text-red-400" />
              )}
              <span className="text-slate-300">{item.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">{item.description}</span>
              <span className={`font-medium ${
                item.status === 'good' ? 'text-emerald-400' :
                item.status === 'warning' ? 'text-amber-400' : 'text-red-400'
              }`}>
                {item.score}/{item.maxScore}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
