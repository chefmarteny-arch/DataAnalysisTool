export function CubitTekLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-baseline gap-1">
        <span className="text-4xl font-display font-bold text-accent">Cubit</span>
        <span className="text-4xl font-display font-bold text-primary">Tek</span>
        <span className="text-2xl font-display text-primary ml-1">scales</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-mono text-accent uppercase tracking-wider">Measure Smarter</span>
        <span className="text-xs font-mono text-primary uppercase tracking-wider">Waste Less</span>
      </div>
      <ScaleIcon />
    </div>
  );
}

function ScaleIcon() {
  return (
    <svg width="120" height="90" viewBox="0 0 120 90" className="ml-4">
      <defs>
        <linearGradient id="scaleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(195 100% 50%)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="hsl(120 100% 50%)" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      
      {/* Base */}
      <rect
        x="10"
        y="10"
        width="100"
        height="70"
        rx="15"
        fill="url(#scaleGradient)"
        stroke="hsl(195 100% 50%)"
        strokeWidth="2"
      />
      
      {/* Glowing indicators */}
      <g>
        <circle cx="30" cy="35" r="6" fill="hsl(195 100% 50%)">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" />
        </circle>
        <text x="30" y="52" fontSize="8" fill="hsl(195 100% 85%)" textAnchor="middle" fontFamily="monospace">
          1cg
        </text>
      </g>
      
      <g>
        <circle cx="60" cy="45" r="6" fill="hsl(120 100% 50%)">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" begin="0.3s" />
        </circle>
        <text x="60" y="62" fontSize="8" fill="hsl(195 100% 85%)" textAnchor="middle" fontFamily="monospace">
          4oz
        </text>
      </g>
      
      <g>
        <circle cx="90" cy="35" r="6" fill="hsl(45 100% 60%)">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2s" repeatCount="indefinite" begin="0.6s" />
        </circle>
        <text x="90" y="52" fontSize="8" fill="hsl(195 100% 85%)" textAnchor="middle" fontFamily="monospace">
          5lb
        </text>
      </g>
      
      {/* ArkNetOS label */}
      <text x="15" y="75" fontSize="9" fill="hsl(195 100% 50%)" fontFamily="Space Grotesk, sans-serif" fontWeight="bold">
        ArkNetOS
      </text>
    </svg>
  );
}
