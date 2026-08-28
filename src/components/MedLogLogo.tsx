import React from 'react';

interface MedLogLogoProps {
  className?: string;
  size?: number | string;
}

export const MedLogLogo: React.FC<MedLogLogoProps> = ({ 
  className = "w-9 h-9",
  size
}) => {
  return (
    <svg 
      width={size || "100%"} 
      height={size || "100%"} 
      viewBox="0 0 512 512" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="canvasBg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A"/>
          <stop offset="100%" stopColor="#1E293B"/>
        </linearGradient>

        <linearGradient id="ringGrad" x1="120" y1="120" x2="392" y2="392" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8"/>
          <stop offset="50%" stopColor="#10B981"/>
          <stop offset="100%" stopColor="#F43F5E"/>
        </linearGradient>

        <linearGradient id="shieldGrad" x1="150" y1="120" x2="362" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" stopOpacity="0.8"/>
          <stop offset="100%" stopColor="#1E293B" stopOpacity="0.95"/>
        </linearGradient>

        <linearGradient id="pillTop" x1="210" y1="180" x2="302" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185"/>
          <stop offset="100%" stopColor="#E11D48"/>
        </linearGradient>

        <linearGradient id="pillBottom" x1="210" y1="270" x2="302" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981"/>
          <stop offset="100%" stopColor="#059669"/>
        </linearGradient>

        <filter id="glow" x="70" y="70" width="372" height="372" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="16" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
        
        <filter id="boxShadow" x="120" y="110" width="272" height="300" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#000000" floodOpacity="0.45"/>
        </filter>
      </defs>

      {/* Base App Squircle */}
      <rect width="512" height="512" rx="115" fill="url(#canvasBg)"/>

      {/* Subtle UI Grid Pattern */}
      <path 
        d="M128 64V448M256 64V448M384 64V448M64 128H448M64 256H448M64 384H448" 
        stroke="#334155" 
        strokeOpacity="0.25" 
        strokeWidth="2" 
        strokeDasharray="4 6"
      />

      {/* Schedule / Clock Progress Dial */}
      <circle 
        cx="256" 
        cy="256" 
        r="160" 
        stroke="url(#ringGrad)" 
        strokeWidth="10" 
        strokeLinecap="round" 
        strokeDasharray="720 280" 
        transform="rotate(-45 256 256)" 
        opacity="0.85" 
        filter="url(#glow)"
      />

      {/* Dial Time Dots */}
      <circle cx="256" cy="96" r="6" fill="#38BDF8"/>
      <circle cx="416" cy="256" r="6" fill="#10B981"/>
      <circle cx="256" cy="416" r="6" fill="#F43F5E"/>
      <circle cx="96" cy="256" r="6" fill="#64748B"/>

      {/* Protective House / Shield Container */}
      <g filter="url(#boxShadow)">
        <path 
          d="M256 124L358 196V312C358 368 256 408 256 408C256 408 154 368 154 312V196L256 124Z" 
          fill="url(#shieldGrad)" 
          stroke="#475569" 
          strokeWidth="3"
        />
      </g>

      {/* Stock Gauge Level Bar */}
      <g opacity="0.9">
        <rect x="180" y="220" width="6" height="80" rx="3" fill="#334155"/>
        <rect x="180" y="250" width="6" height="50" rx="3" fill="#38BDF8"/>
        <circle cx="183" cy="250" r="4" fill="#38BDF8"/>
      </g>

      {/* 3D Layered Pill Capsule */}
      <g filter="url(#boxShadow)">
        <path 
          d="M216 232C216 210 234 192 256 192C278 192 296 210 296 232V265H216V232Z" 
          fill="url(#pillTop)"
        />
        <ellipse cx="256" cy="230" rx="28" ry="10" fill="#FFFFFF" fillOpacity="0.18"/>

        <rect x="212" y="263" width="88" height="6" rx="3" fill="#FFFFFF" fillOpacity="0.9"/>

        <path 
          d="M216 269H296V302C296 324 278 342 256 342C234 342 216 324 216 302V269Z" 
          fill="url(#pillBottom)"
        />
        
        <circle cx="242" cy="295" r="5" fill="#FFFFFF" fillOpacity="0.35"/>
        <circle cx="270" cy="295" r="5" fill="#FFFFFF" fillOpacity="0.35"/>
        <circle cx="256" cy="315" r="5" fill="#FFFFFF" fillOpacity="0.35"/>

        <path 
          d="M245 235L253 243L269 227" 
          stroke="#FFFFFF" 
          strokeWidth="5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};
