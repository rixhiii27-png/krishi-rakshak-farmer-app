import React from 'react';

interface KrishiLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  variant?: 'full' | 'icon-only';
}

export const KrishiLogo: React.FC<KrishiLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
  variant = 'full',
}) => {
  const sizeMap = {
    sm: { box: 'w-8 h-8', text: 'text-xs' },
    md: { box: 'w-11 h-11', text: 'text-base' },
    lg: { box: 'w-20 h-20', text: 'text-xl' },
    xl: { box: 'w-28 h-28', text: 'text-2xl' },
    '2xl': { box: 'w-36 h-36 sm:w-44 sm:h-44', text: 'text-3xl' },
  };

  const dim = sizeMap[size];

  if (variant === 'icon-only') {
    return (
      <div className={`relative flex items-center justify-center rounded-2xl bg-[#063b2c] p-1.5 shadow-lg border border-emerald-500/30 ${dim.box} ${className}`}>
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <g transform="translate(100, 100) scale(0.85)">
            <path d="M 0 -85 C 40 -40, 40 30, 0 65 C -40 30, -40 -40, 0 -85 Z" fill="#34d399"/>
            <path d="M 0 -75 Q 0 0 0 60" stroke="#86efac" strokeWidth="4" strokeLinecap="round" fill="none"/>
            <circle cx="0" cy="-35" r="3.5" fill="#86efac"/>
            <circle cx="0" cy="15" r="3.5" fill="#86efac"/>
            <path d="M -8 -10 C -55 -30, -85 20, -45 42 C -22 53, -4 40, 0 20 Z" fill="#10b981"/>
            <path d="M -45 42 C -22 28, -4 10, -2 0" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9"/>
            <path d="M 8 -10 C 55 -30, 85 20, 45 42 C 22 53, 4 40, 0 20 Z" fill="#059669"/>
            <path d="M 45 42 C 22 28, 4 10, 2 0" stroke="#a7f3d0" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.85"/>
            <path d="M -4 60 Q 0 75 0 85 Q 0 75 4 60 Z" fill="#059669"/>
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`relative flex items-center justify-center rounded-3xl bg-[#063b2c] p-4 shadow-2xl border border-emerald-500/30 overflow-hidden ${dim.box}`}>
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-600/10 via-transparent to-teal-400/20 pointer-events-none" />
        <svg viewBox="0 0 200 200" className="w-full h-full relative z-10">
          <g transform="translate(100, 95) scale(0.9)">
            <path d="M 0 -85 C 40 -40, 40 30, 0 65 C -40 30, -40 -40, 0 -85 Z" fill="#34d399"/>
            <path d="M 0 -75 Q 0 0 0 60" stroke="#86efac" strokeWidth="4" strokeLinecap="round" fill="none"/>
            <circle cx="0" cy="-35" r="3.5" fill="#86efac"/>
            <circle cx="0" cy="15" r="3.5" fill="#86efac"/>
            <path d="M -8 -10 C -55 -30, -85 20, -45 42 C -22 53, -4 40, 0 20 Z" fill="#10b981"/>
            <path d="M -45 42 C -22 28, -4 10, -2 0" stroke="#86efac" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9"/>
            <path d="M 8 -10 C 55 -30, 85 20, 45 42 C 22 53, 4 40, 0 20 Z" fill="#059669"/>
            <path d="M 45 42 C 22 28, 4 10, 2 0" stroke="#a7f3d0" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.85"/>
            <path d="M -4 60 Q 0 75 0 85 Q 0 75 4 60 Z" fill="#059669"/>
          </g>
        </svg>
      </div>

      {showText && (
        <div className="mt-3 text-center">
          <h1 className={`font-black tracking-widest text-slate-900 dark:text-white uppercase ${dim.text}`}>
            KRISHI RAKSHAK
          </h1>
        </div>
      )}
    </div>
  );
};
