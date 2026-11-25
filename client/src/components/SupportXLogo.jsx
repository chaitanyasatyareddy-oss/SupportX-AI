import React from 'react';

export const SupportXLogo = ({ className = "w-12 h-12", animated = true, glow = true }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {glow && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600/50 to-purple-600/50 blur-xl scale-125 opacity-70 animate-pulse pointer-events-none" />
      )}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 filter drop-shadow-[0_0_12px_rgba(40,123,255,0.7)]"
      >
        <defs>
          <linearGradient id="logoBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="50%" stopColor="#287BFF" />
            <stop offset="100%" stopColor="#1E40AF" />
          </linearGradient>
          <linearGradient id="logoVioletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id="logoCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <radialGradient id="ringGlow" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#287BFF" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer Orbital Ring */}
        <circle
          cx="60"
          cy="60"
          r="52"
          stroke="url(#ringGlow)"
          strokeWidth="3"
          strokeDasharray="8 6"
          className={animated ? "animate-spin [animation-duration:18s]" : ""}
          style={{ transformOrigin: "60px 60px" }}
        />

        {/* Secondary Counter-rotating Tech Ring */}
        <circle
          cx="60"
          cy="60"
          r="46"
          stroke="rgba(139, 92, 246, 0.35)"
          strokeWidth="1.5"
          strokeDasharray="20 12 6 12"
          className={animated ? "animate-spin [animation-duration:24s] [animation-direction:reverse]" : ""}
          style={{ transformOrigin: "60px 60px" }}
        />

        {/* Hexagonal Shield Structure */}
        <path
          d="M60 18 L94 37.5 V76.5 L60 96 L26 76.5 V37.5 Z"
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="1.5"
          fill="rgba(8, 13, 27, 0.6)"
        />

        {/* Futuristic Interlocking "S" & "X" AI Wings */}
        {/* Left Wing (Electric Blue) */}
        <path
          d="M36 34 C44 26 56 30 60 42 C64 54 74 58 84 52"
          stroke="url(#logoBlueGrad)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Right Wing (Neon Violet) */}
        <path
          d="M84 86 C76 94 64 90 60 78 C56 66 46 62 36 68"
          stroke="url(#logoVioletGrad)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* The Crossing "X" AI Diagonal */}
        <path
          d="M38 82 L82 38"
          stroke="url(#logoCoreGrad)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Central Neural Quantum Core */}
        <circle
          cx="60"
          cy="60"
          r="9"
          fill="url(#logoCoreGrad)"
          className={animated ? "animate-pulse" : ""}
        />
        <circle
          cx="60"
          cy="60"
          r="4"
          fill="#FFFFFF"
        />

        {/* Neural Network Node Satellites */}
        <circle cx="38" cy="82" r="3.5" fill="#60A5FA" />
        <circle cx="82" cy="38" r="3.5" fill="#C084FC" />
        <circle cx="36" cy="34" r="3" fill="#3B82F6" />
        <circle cx="84" cy="86" r="3" fill="#A855F7" />
      </svg>
    </div>
  );
};
