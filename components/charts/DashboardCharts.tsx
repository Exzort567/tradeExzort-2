// ============================================
// DASHBOARD CHARTS COMPONENTS
// ============================================

'use client';

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  EquityCurvePoint,
  WinLossData,
  SessionPnLData,
  AssetTypePnLData,
  MonthlyPerformanceData,
} from '@/types';

// Helper functions to avoid template literals
const formatCurrency = (value: number | string) => {
  return '$' + String(value);
};

const formatCurrencyFixed = (value: number) => {
  const fixed = value?.toFixed(2) ?? '0.00';
  return '$' + fixed;
};

const formatPnLArray = (value: unknown) => {
  const num = value as number;
  return [formatCurrencyFixed(num), 'PnL'];
};

const formatPnLCumulative = (value: unknown) => {
  const num = value as number;
  return [formatCurrencyFixed(num), 'Cumulative PnL'];
};

const formatPercentage = (value: unknown, total: number) => {
  const num = value as number;
  const percent = (((num / total) * 100).toFixed(1));
  return String(num) + ' (' + percent + '%)';;
};

// ============================================
// EQUITY CURVE CHART
// ============================================

interface EquityCurveChartProps {
  data: EquityCurvePoint[];
}

export function EquityCurveChart({ data }: EquityCurveChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  const isPositive = data[data.length - 1]?.cumulativePnL >= 0;
  const gradientColor = isPositive ? '#22c55e' : '#ef4444';
  const lineColor = isPositive ? '#22c55e' : '#ef4444';

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={gradientColor} stopOpacity={0.3} />
              <stop offset="95%" stopColor={gradientColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
              color: '#f8fafc'
            }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={formatPnLCumulative}
          />
          <Area
            type="monotone"
            dataKey="cumulativePnL"
            stroke={lineColor}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorPnL)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// WIN/LOSS DISTRIBUTION PIE CHART
// ============================================

interface WinLossChartProps {
  data: WinLossData[];
}

export function WinLossChart({ data }: WinLossChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return <Cell key={cellKey} fill={entry.color} />;
            })}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
              color: '#f8fafc'
            }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={(value, name) => {
              const total = data.reduce((sum, item) => sum + item.value, 0);
              return [formatPercentage(value, total), name];
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => (
              <span className="text-sm text-slate-300">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// SESSION PNL BAR CHART
// ============================================

interface SessionPnLChartProps {
  data: SessionPnLData[];
}

export function SessionPnLChart({ data }: SessionPnLChartProps) {
  const hasData = data.some((d) => d.pnl !== 0);

  if (!hasData) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="session"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
              color: '#f8fafc'
            }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? '#22c55e' : '#ef4444'}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// ASSET TYPE PNL BAR CHART
// ============================================

interface AssetTypePnLChartProps {
  data: AssetTypePnLData[];
}

export function AssetTypePnLChart({ data }: AssetTypePnLChartProps) {
  const hasData = data.some((d) => d.pnl !== 0);

  if (!hasData) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 20, right: 30, left: 60, bottom: 5 }}
        >
          <XAxis
            type="number"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
            tickFormatter={formatCurrency}
          />
          <YAxis
            type="category"
            dataKey="assetType"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
              color: '#f8fafc'
            }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" radius={[0, 8, 8, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? '#22c55e' : '#ef4444'}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// MONTHLY PERFORMANCE BAR CHART
// ============================================

interface MonthlyPerformanceChartProps {
  data: MonthlyPerformanceData[];
}

export function MonthlyPerformanceChart({ data }: MonthlyPerformanceChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            tickLine={false}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '12px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
              color: '#f8fafc'
            }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={formatPnLCumulative}
          />
          <Bar dataKey="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? '#4B8FD7' : '#ef4444'}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
