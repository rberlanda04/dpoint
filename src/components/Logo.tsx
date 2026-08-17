/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import dpointLogo from '../imgs/dpointlogo.png';

interface LogoProps {
  className?: string;
  iconSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export default function Logo({ className = '', iconSize = 'md' }: LogoProps) {
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    '2xl': 'w-32 h-32'
  };

  const currentSize = sizeClasses[iconSize];

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${currentSize} ${className}`} id="custom-brand-logo">
      <img
        src={dpointLogo}
        alt="DPoint"
        className="w-full h-full object-contain drop-shadow-md select-none"
        draggable={false}
      />
    </div>
  );
}
