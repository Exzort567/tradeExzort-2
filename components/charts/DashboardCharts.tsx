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

// Shared tooltip style - vibrant blue glow
const tooltipStyle = {
  backgroundColor: 'rgba(14, 28, 52, 0.96)',
  border: '1px solid rgba(70, 150, 240, 0.35)',
  borderRadius: '12px',
  boxShadow: '0 8px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(58, 130, 240, 0.15), 0 0 40px rgba(58, 130, 240, 0.05)',
  color: '#e8f0fc',
  backdropFilter: 'blur(16px)',
};

const gridStroke = 'rgba(70, 150, 240, 0.08)';
const axisStroke = 'rgba(70, 150, 240, 0.12)';
const tickFill = '#7ba8d4';

// Vibrant color palette
const COLORS = {
  green: '#10b981',
  greenBright: '#34d399',
  red: '#ef4444',
  redBright: '#f87171',
  blue: '#3b82f6',
  blueBright: '#60a5fa',
  purple: '#8b5cf6',
  purpleBright: '#a78bfa',
  amber: '#f59e0b',
  cyan: '#06b6d4',
  pink: '#ec4899',
  teal: '#14b8a6',
  indigo: '#6366f1',
  orange: '#f97316',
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
  const lineColor = isPositive ? COLORS.green : COLORS.red;
  const gradientColor = isPositive ? COLORS.greenBright : COLORS.redBright;

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={gradientColor} stopOpacity={0.35} />
              <stop offset="50%" stopColor={gradientColor} stopOpacity={0.12} />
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
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
            formatter={formatPnLCumulative}
          />
          <Area
            type="monotone"
            dataKey="cumulativePnL"
            stroke={lineColor}
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#colorPnL)"
            activeDot={{ r: 5, fill: lineColor, stroke: 'rgba(255,255,255,0.3)', strokeWidth: 2 }}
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

  const colors = [COLORS.green, COLORS.red, COLORS.blueBright];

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
            paddingAngle={4}
            dataKey="value"
            stroke="rgba(10, 20, 40, 0.5)"
            strokeWidth={2}
          >
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return <Cell key={cellKey} fill={colors[index] || entry.color} />;
            })}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
            formatter={(value, name) => {
              const total = data.reduce((sum, item) => sum + item.value, 0);
              return [formatPercentage(value, total), name];
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => (
              <span className="text-sm text-blue-200/80">{value}</span>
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
          <defs>
            <linearGradient id="barGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity={1} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0.8} />
            </linearGradient>
            <linearGradient id="barRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f87171" stopOpacity={1} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.8} />
            </linearGradient>
          </defs>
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
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? 'url(#barGreen)' : 'url(#barRed)'}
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
          <defs>
            <linearGradient id="barGreenH" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#34d399" stopOpacity={1} />
            </linearGradient>
            <linearGradient id="barRedH" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#f87171" stopOpacity={1} />
            </linearGradient>
          </defs>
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
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" radius={[0, 8, 8, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? 'url(#barGreenH)' : 'url(#barRedH)'}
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
          <defs>
            <linearGradient id="barBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity={1} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.8} />
            </linearGradient>
            <linearGradient id="barRedMonth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f87171" stopOpacity={1} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.8} />
            </linearGradient>
          </defs>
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
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
            formatter={formatPnLCumulative}
          />
          <Bar dataKey="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? 'url(#barBlue)' : 'url(#barRedMonth)'}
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

// Vibrant multi-color palette for day of week bars
const dayColors = [COLORS.blue, COLORS.cyan, COLORS.purple, COLORS.amber, COLORS.pink, COLORS.teal, COLORS.indigo];
const dayColorsNeg = [COLORS.red, '#e05252', '#d94848', '#e03e3e', '#d43535', '#cc2e2e', '#c42727'];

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
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
            formatter={formatPnLArray}
          />
          <Bar dataKey="pnl" name="pnl" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'cell-' + index;
              return (
                <Cell
                  key={cellKey}
                  fill={entry.pnl >= 0 ? dayColors[index % dayColors.length] : dayColorsNeg[index % dayColorsNeg.length]}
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
          <defs>
            <linearGradient id="distGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity={1} />
              <stop offset="100%" stopColor="#059669" stopOpacity={0.7} />
            </linearGradient>
            <linearGradient id="distRed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f87171" stopOpacity={1} />
              <stop offset="100%" stopColor="#dc2626" stopOpacity={0.7} />
            </linearGradient>
          </defs>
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
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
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
                  fill={entry.isPositive ? 'url(#distGreen)' : 'url(#distRed)'}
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
              <stop offset="5%" stopColor={COLORS.cyan} stopOpacity={0.35} />
              <stop offset="50%" stopColor={COLORS.blue} stopOpacity={0.12} />
              <stop offset="95%" stopColor={COLORS.blue} stopOpacity={0} />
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
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
            formatter={(value: unknown) => {
              const num = value as number;
              return [num.toFixed(1) + '%', 'Win Rate'];
            }}
          />
          <Line
            type="monotone"
            dataKey="winRate"
            stroke={COLORS.cyan}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: COLORS.cyan, stroke: 'rgba(255,255,255,0.3)', strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="winRate"
            stroke="transparent"
            fillOpacity={1}
            fill="url(#colorWinRate)"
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
    Confident: COLORS.green,
    Disciplined: COLORS.greenBright,
    Calm: COLORS.blue,
    'Revenge-seeking': COLORS.red,
    Angry: COLORS.redBright,
    Focused: COLORS.purple,
    Anxious: COLORS.amber,
    Fearful: COLORS.orange,
    Greedy: '#e11d48',
    Impatient: COLORS.orange,
    Frustrated: COLORS.red,
    Neutral: COLORS.blueBright,
    Excited: COLORS.cyan,
    Hopeful: COLORS.teal,
    Revenge: '#be123c',
    Stressed: '#fb7185',
    Overconfident: COLORS.pink,
  };

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 80, bottom: 5 }}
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
            tick={{ fontSize: 12, fill: '#c4d5ec', fontWeight: 500 }}
            tickLine={false}
            axisLine={{ stroke: axisStroke }}
            width={75}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ fill: 'rgba(56, 140, 240, 0.08)' }}
            labelStyle={{ color: '#c4d8f0' }}
            itemStyle={{ color: '#e8f0fc' }}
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
          <Bar dataKey="pnl" radius={[0, 8, 8, 0]}>
            {data.map((entry, index) => {
              const cellKey = 'emo-' + index;
              const color = emotionColors[entry.emotion] || (entry.pnl >= 0 ? COLORS.green : COLORS.red);
              return (
                <Cell
                  key={cellKey}
                  fill={color}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
