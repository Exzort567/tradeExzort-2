// ============================================
// STAT CARD COMPONENT
// ============================================

import { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconBg: string;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconBg,
  trend,
  subtitle,
}: StatCardProps) {
  const trendColors = {
    up: 'text-green-500',
    down: 'text-red-500',
    neutral: 'text-gray-500',
  };

  return (
    <div className="stat-card">
      <div className="flex items-center gap-4">
        <div className={`stat-icon ${iconBg}`}>{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="stat-label">{label}</p>
          <p
            className={`stat-value ${
              trend === 'up' ? 'text-green-400' : 
              trend === 'down' ? 'text-red-400' : 
              'text-white'
            }`}
          >
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-slate-300 mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
}
