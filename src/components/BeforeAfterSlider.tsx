import { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { ArchivalImage } from './ArchivalImage';

interface BeforeAfterSliderProps {
  originalUrl: string;
  restoredUrl: string;
  originalLabel: string;
  restoredLabel?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  initialPosition?: number;
  originalObjectFit?: 'cover' | 'contain';
  loading?: 'eager' | 'lazy';
}

export function BeforeAfterSlider({
  originalUrl,
  restoredUrl,
  originalLabel,
  restoredLabel = 'Реконструкция',
  alt,
  aspectClass = 'aspect-[3/4]',
  className = '',
  initialPosition = 52,
  originalObjectFit = 'cover',
  loading = 'eager',
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, raw));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative select-none overflow-hidden bg-[var(--surface-muted)] touch-none group cursor-ew-resize ${aspectClass} ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Right / current layer */}
      <ArchivalImage
        src={restoredUrl}
        alt={`${alt} — ${restoredLabel}`}
        className="absolute inset-0 w-full h-full pointer-events-none"
        objectFit="cover"
        loading={loading}
      />

      {/* Left / older layer clipped from the right */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <ArchivalImage
          src={originalUrl}
          alt={`${alt} — ${originalLabel}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
          objectFit={originalObjectFit}
          loading={loading}
        />
      </div>

      {/* Measured contrast bottom scrim for labels */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
        aria-hidden="true"
      />

      {/* Quiet bottom corner captions */}
      <div
        className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium tracking-wide text-white/95 drop-shadow-sm whitespace-nowrap transition-opacity duration-150"
        style={{ opacity: position < 14 ? 0.35 : 1 }}
      >
        {originalLabel}
      </div>
      <div
        className="pointer-events-none absolute bottom-3 right-3.5 text-[11px] font-medium tracking-wide text-white/95 drop-shadow-sm whitespace-nowrap transition-opacity duration-150"
        style={{ opacity: position > 86 ? 0.35 : 1 }}
      >
        {restoredLabel}
      </div>

      {/* Vertical hairline divider & handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-px bg-white/95 shadow-[0_0_8px_rgba(0,0,0,0.45)]"
        style={{ left: `${position}%` }}
        aria-hidden="true"
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[var(--surface)]/95 text-[var(--ink)] shadow-lg flex items-center justify-center transition-transform duration-150 group-hover:scale-105 border border-[var(--rule-strong)]">
          <MoveHorizontal className="w-4 h-4" strokeWidth={1.75} />
        </div>
      </div>

      {/* Accessible range input for keyboard navigation */}
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(position)}
        aria-label={`Сравнить «${originalLabel}» и «${restoredLabel}»: ${alt}`}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="curtain-range absolute inset-0 w-full h-full opacity-0 z-10"
      />
    </div>
  );
}
