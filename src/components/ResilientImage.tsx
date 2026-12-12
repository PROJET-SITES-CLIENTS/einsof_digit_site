import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
  width?: number;
  height?: number;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F5F6F8] border border-[#E5E7EB] text-[#0B0D12] p-6 text-center ${className}`}
      >
        <div className="w-10 h-px bg-[#C89B2B] mb-3" aria-hidden="true" />
        <span className="font-serif text-lg tracking-tight">{fallbackLabel || 'EINSOF DIGIT'}</span>
        <span className="text-xs text-[#5B616E] mt-1">Conakry · Guinée</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
