// ============================================
// ANIMATED BACKGROUND PATTERNS
// ============================================

'use client';

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* Animated Gradient Orbs */}
      <div className="absolute top-20 left-20 w-96 h-96 rounded-full bg-primary/5 blur-3xl animate-float" />
      <div 
        className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-accent/5 blur-3xl"
        style={{ animation: 'float 4s ease-in-out infinite reverse' }}
      />
      
      {/* Animated Grid Pattern SVG */}
      <svg 
        className="absolute inset-0 w-full h-full opacity-10" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
              className="text-primary/20"
            />
          </pattern>
          
          <linearGradient id="gridFade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="50%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        <rect width="100%" height="100%" fill="url(#grid)" />
        <rect width="100%" height="100%" fill="url(#gridFade)" />
      </svg>

      {/* Animated Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${20 + i * 15}%`,
              top: `${10 + i * 20}%`,
              animation: `float ${3 + i}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// Neon Glow Logo SVG
export function NeonLogo({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="200"
      height="60"
      viewBox="0 0 200 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id="neon-glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        
        <linearGradient id="text-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4EAAD0" />
          <stop offset="50%" stopColor="#BFEAFD" />
          <stop offset="100%" stopColor="#5EA4C7" />
        </linearGradient>
      </defs>
      
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        fontSize="24"
        fontWeight="bold"
        fill="url(#text-gradient)"
        filter="url(#neon-glow)"
        className="neon-text"
      >
        TradeExzort
      </text>
    </svg>
  );
}

// Animated Chart Icon SVG
export function AnimatedChartIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      width="100"
      height="100"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="chart-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4EAAD0" />
          <stop offset="100%" stopColor="#5EA4C7" />
        </linearGradient>
      </defs>
      
      {/* Animated Line Chart */}
      <path
        d="M 10 80 L 25 60 L 40 65 L 55 40 L 70 50 L 85 20"
        stroke="url(#chart-gradient)"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-float"
      />
      
      {/* Animated Points */}
      {[
        { cx: 10, cy: 80 },
        { cx: 25, cy: 60 },
        { cx: 40, cy: 65 },
        { cx: 55, cy: 40 },
        { cx: 70, cy: 50 },
        { cx: 85, cy: 20 },
      ].map((point, i) => (
        <circle
          key={i}
          cx={point.cx}
          cy={point.cy}
          r="4"
          fill="#BFEAFD"
          className="animate-float"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
      
      {/* Glow Effect */}
      <circle cx="85" cy="20" r="8" fill="#4EAAD0" opacity="0.3" className="animate-float" />
    </svg>
  );
}
