import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ArchivalImageProps {
  src: string;
  alt: string;
  className?: string;
  objectFit?: 'cover' | 'contain';
  filterClassName?: string;
  loading?: 'eager' | 'lazy';
  draggable?: boolean;
}

export function ArchivalImage({
  src,
  alt,
  className = '',
  objectFit = 'cover',
  filterClassName = '',
  loading = 'lazy',
  draggable = false,
}: ArchivalImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFEAE1] text-[#57534E] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 mb-2 opacity-50" strokeWidth={1.5} />
        <span className="text-xs font-serif italic max-w-[220px] leading-snug">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${objectFit === 'contain' ? 'object-contain bg-[#EAE4DA]' : 'object-cover'} ${filterClassName} ${className}`}
    />
  );
}
