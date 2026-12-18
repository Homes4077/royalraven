import React from 'react';
import emblem from '../assets/emblem.webp';

// The crest is decorative when a visible name sits beside it, so alt is empty by default.
export default function Seal({ size = 40, alt = '', className = '' }) {
  return <img className={`seal ${className}`} src={emblem} width={size} height={size} alt={alt} decoding="async" />;
}
