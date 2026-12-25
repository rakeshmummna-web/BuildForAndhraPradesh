'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface RguktEmblemProps {
  size?: number;
  className?: string;
}

/**
 * Official RGUKT-AP logo with crisp white circular framing and typographic fallback.
 */
export function RguktEmblem({ size = 36, className = '' }: RguktEmblemProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-full border border-line bg-brand-soft font-bold text-brand select-none ${className}`}
        style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.34)) }}
        aria-label="RGUKT-AP"
      >
        AP
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-white p-0.5 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/rgukt-logo.png"
        alt="RGUKT-AP Official Logo"
        width={size}
        height={size}
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
        unoptimized
      />
    </div>
  );
}
