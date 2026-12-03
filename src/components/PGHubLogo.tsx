import React from 'react';

interface PGHubLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export const PGHubLogo: React.FC<PGHubLogoProps> = ({ onClick, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-xl' : 'text-[23px]';

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2463F5] rounded-lg cursor-pointer group"
      aria-label="PGHub Home"
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        {/* Roof */}
        <path
          d="M5.5 18.8L20 6.5L34.5 18.8"
          stroke="#1E54E5"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Chimney */}
        <path
          d="M27.5 12.8V8.5H31V15.8"
          stroke="#2463F5"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Walls */}
        <path
          d="M9.5 16.8V32C9.5 32.8284 10.1716 33.5 11 33.5H29C29.8284 33.5 30.5 32.8284 30.5 32V16.8"
          stroke="#2463F5"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner door & window detail */}
        <path
          d="M16.5 33.5V23.5C16.5 22.9477 16.9477 22.5 17.5 22.5H22.5C23.0523 22.5 23.5 22.9477 23.5 23.5V33.5"
          stroke="#141B34"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="17.5" y="15.2" width="5" height="4.2" rx="1" fill="#2463F5" />
      </svg>
      <span className={`font-display font-extrabold tracking-tight leading-none ${textSize}`}>
        <span className="text-[#141B34]">PG</span>
        <span className="text-[#2463F5]">Hub</span>
      </span>
    </button>
  );
};
