import { useEffect, useState } from 'react';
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

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[var(--surface-muted)] text-[var(--ink-muted)] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 mb-2 opacity-50" strokeWidth={1.5} />
        <span className="text-xs font-display italic max-w-[220px] leading-snug">{alt}</span>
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
      className={`${objectFit === 'contain' ? 'object-contain bg-[var(--surface-muted)]' : 'object-cover'} ${filterClassName} ${className}`}
    />
  );
}
