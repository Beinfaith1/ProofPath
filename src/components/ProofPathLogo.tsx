import React from 'react';

export function ProofPathLogo({
  className = 'h-8 w-8',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const bg = inverted ? '#E9F4EC' : '#153C2C';
  const strokeMain = inverted ? '#153C2C' : '#FFFFFF';
  const accent = '#65B87A';

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill={bg} />
      {/* Pathway rising steps */}
      <path
        d="M9 24.5L15.5 18L19.5 21.5L26.5 12.5"
        stroke={strokeMain}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Verified milestone node */}
      <circle cx="26.5" cy="12.5" r="3" fill={accent} />
      <circle cx="9" cy="24.5" r="2" fill={strokeMain} />
    </svg>
  );
}
