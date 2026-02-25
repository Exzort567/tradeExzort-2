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
  DayOfWeekData,
  PnLDistributionData,
  CumulativeWinRateData,
  EmotionPerformanceData,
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

// Shared tooltip style
const tooltipStyle = {
  backgroundColor: 'rgba(16, 28, 48, 0.95)',
  border: '1px solid rgba(56, 116, 210, 0.2)',
  borderRadius: '12px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 16px rgba(58, 115, 210, 0.08)',
  color: '#e2e8f0',
};

const gridStroke = 'rgba(56, 116, 210, 0.06)';
const axisStroke = 'rgba(56, 116, 210, 0.08)';
const tickFill = '#6b8ab8';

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
  const gradientColor = isPositive ? '#34d399' : '#f87171';
  const lineColor = isPositive ? '#34d399' : '#f87171';

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={gradientColor} stopOpacity={0.25} />
              <stop offset="95%" stopColor={gradientColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={formatPnLCumulative}
          />
          <Area
            type="monotone"
            dataKey="cumulativePnL"
            stroke={lineColor}
            strokeWidth={2.5}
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

  const colors = ['#34d399', '#f87171', '#6b8ab8'];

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
              return <Cell key={cellKey} fill={colors[index] || entry.color} />;
            })}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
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
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            dataKey="session"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? '#34d399' : '#f87171'}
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
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            tickFormatter={formatCurrency}
          />
          <YAxis
            type="category"
            dataKey="assetType"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" radius={[0, 8, 8, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? '#34d399' : '#f87171'}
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
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={formatPnLCumulative}
          />
          <Bar dataKey="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? '#60a5fa' : '#f87171'}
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
// DAY OF WEEK PERFORMANCE CHART
// ============================================

interface DayOfWeekChartProps {
  data: DayOfWeekData[];
}

export function DayOfWeekChart({ data }: DayOfWeekChartProps) {
  const hasData = data.some((d) => d.trades > 0);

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
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            tickFormatter={formatCurrency}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" name="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? '#a78bfa' : '#f87171'}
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
// P&L DISTRIBUTION HISTOGRAM
// ============================================

interface PnLDistributionChartProps {
  data: PnLDistributionData[];
}

export function PnLDistributionChart({ data }: PnLDistributionChartProps) {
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
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            dataKey="range"
            tick={{ fontSize: 10, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            interval={0}
            angle={-35}
            textAnchor="end"
            height={50}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={(value: unknown) => {
              const num = value as number;
              const label = num === 1 ? '1 trade' : num + ' trades';
              return [label, 'Count'];
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'dist-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.isPositive ? '#34d399' : '#f87171'}
                  fillOpacity={0.85}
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
// CUMULATIVE WIN RATE CHART
// ============================================

interface CumulativeWinRateChartProps {
  data: CumulativeWinRateData[];
}

export function CumulativeWinRateChart({ data }: CumulativeWinRateChartProps) {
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
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorWinRate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
          <XAxis
            dataKey="trade"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            label={{ value: 'Trade #', position: 'insideBottom', offset: -2, fill: tickFill, fontSize: 11 }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            domain={[0, 100]}
            tickFormatter={(v: number) => v + '%'}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={(value: unknown) => {
              const num = value as number;
              return [num.toFixed(1) + '%', 'Win Rate'];
            }}
          />
          <Line
            type="monotone"
            dataKey="winRate"
            stroke="#60a5fa"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: '#60a5fa', stroke: '#1e3a5f' }}
          />
          <Area
            type="monotone"
            dataKey="winRate"
            stroke="transparent"
            fillOpacity={1}
            fill="url(#colorWinRate)"
          />
          {/* 50% reference line */}
          <CartesianGrid
            horizontalPoints={[]}
            verticalPoints={[]}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// EMOTION PERFORMANCE CHART
// ============================================

interface EmotionPerformanceChartProps {
  data: EmotionPerformanceData[];
}

export function EmotionPerformanceChart({ data }: EmotionPerformanceChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  const emotionColors: Record<string, string> = {
    Confident: '#34d399',
    Calm: '#60a5fa',
    Focused: '#a78bfa',
    Anxious: '#fbbf24',
    Fearful: '#f97316',
    Greedy: '#f87171',
    Impatient: '#fb923c',
    Frustrated: '#ef4444',
    Neutral: '#6b8ab8',
    Excited: '#22d3ee',
    Hopeful: '#2dd4bf',
    Revenge: '#dc2626',
  };

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 70, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            tickFormatter={formatCurrency}
          />
          <YAxis
            type="category"
            dataKey="emotion"
            tick={{ fontSize: 11, fill: tickFill }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            width={65}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            itemStyle={{ color: '#e2e8f0' }}
            formatter={(value: unknown, _name: unknown, props: { payload?: EmotionPerformanceData }) => {
              const num = value as number;
              const entry = props.payload;
              if (entry) {
                const info = formatCurrencyFixed(num) + ' | ' + entry.trades + ' trades | WR: ' + entry.winRate.toFixed(0) + '%';
                return [info, 'Performance'];
              }
              return [formatCurrencyFixed(num), 'PnL'];
            }}
          />
          <Bar dataKey="pnl" radius={[0, 6, 6, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'emo-' + index;
              const color = emotionColors[entry.emotion] || (entry.pnl >= 0 ? '#34d399' : '#f87171');
              return (
                <Cell
                  key={cellKey}
                  fill={color}
                  fillOpacity={0.85}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
