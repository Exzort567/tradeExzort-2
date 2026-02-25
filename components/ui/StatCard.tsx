// ============================================
// STAT CARD COMPONENT - REDESIGNED
// ============================================

import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconBg: string;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
  accentColor?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconBg,
  trend,
  subtitle,
  accentColor,
}: StatCardProps) {
  return (
    <div className="stat-card group">
      {/* Accent top bar */}
      {accentColor && (
        <div
          className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl opacity-60 group-hover:opacity-100 transition-opacity"
          style={{ background: accentColor }}
        />
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="stat-label">{label}</p>
          <p
            className={`stat-value mt-1 ${
              trend === 'up' ? 'text-emerald-400' : 
              trend === 'down' ? 'text-red-400' : 
              'text-white'
            }`}
          >
            {value}
          </p>
          {subtitle && (
            <p className="text-[11px] text-slate-500 mt-1 truncate">{subtitle}</p>
          )}
        </div>
        <div className={`stat-icon ${iconBg} flex-shrink-0`}>{icon}</div>
      </div>
      {trend && trend !== 'neutral' && (
        <div className={`flex items-center gap-1 mt-2 text-[11px] font-medium ${
          trend === 'up' ? 'text-emerald-400/70' : 'text-red-400/70'
        }`}>
          {trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          <span>{trend === 'up' ? 'Positive' : 'Negative'}</span>
        </div>
      )}
    </div>
  );
}

// ============================================
// MINI STAT - For compact inline metrics
// ============================================

interface MiniStatProps {
  label: string;
  value: string | number;
  color?: string;
}

export function MiniStat({ label, value, color = 'text-white' }: MiniStatProps) {
  return (
    <div className="flex flex-col">
      <span className="text-[11px] text-blue-300/60 font-medium uppercase tracking-wider">{label}</span>
      <span className={`text-lg font-bold ${color}`}>{value}</span>
    </div>
  );
}
