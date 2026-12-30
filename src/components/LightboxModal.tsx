import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ArchivePhoto } from '../types/archive';
import { ArchivalImage } from './ArchivalImage';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface LightboxModalProps {
  photo: ArchivePhoto | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDeleteUserPhoto?: (id: string) => void;
}

type ModalMode = 'compare' | 'restored' | 'original';

function toneFilter(tone?: ArchivePhoto['tonePreset']) {
  if (tone === 'sepia') return 'sepia-[0.72] contrast-[1.08] brightness-[0.97]';
  if (tone === 'mono') return 'grayscale contrast-[1.12]';
  return '';
}

export function LightboxModal({
  photo,
  onClose,
  onPrev,
  onNext,
  onDeleteUserPhoto,
}: LightboxModalProps) {
  const [mode, setMode] = useState<ModalMode>('compare');
  const [zoom, setZoom] = useState<1 | 1.8 | 2.6>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!photo) return;
    setMode(photo.restoredUrl ? 'compare' : 'original');
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [photo]);

  useEffect(() => {
    if (!photo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && zoom === 1) onPrev();
      if (e.key === 'ArrowRight' && zoom === 1) onNext();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [photo, onClose, onPrev, onNext, zoom]);

  if (!photo) return null;

  const hasRestored = Boolean(photo.restoredUrl);
  const effectiveUrl =
    mode === 'restored' && photo.restoredUrl ? photo.restoredUrl : photo.originalUrl;

  const cycleZoomIn = () => {
    setZoom((z) => {
      const next = z === 1 ? 1.8 : z === 1.8 ? 2.6 : 1;
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoom === 1 || mode === 'compare') return;
    setIsPanning(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPanning || zoom === 1) return;
    setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141210]/94 text-[#F7F4EE] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
    >
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <p className="text-xs font-mono tabular-nums text-white/60 whitespace-nowrap">
            {photo.accession} · {photo.year} · {photo.location}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium truncate text-white">
            {photo.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasRestored && (
            <div className="hidden sm:flex items-center gap-1 p-1 bg-white/10 rounded-lg">
              {(
                [
                  { id: 'compare', label: 'Шторка' },
                  { id: 'restored', label: 'Реконструкция' },
                  { id: 'original', label: 'Оригинал' },
                ] as { id: ModalMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    resetZoom();
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === tab.id
                      ? 'bg-[#F7F4EE] text-[#1C1917]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {mode !== 'compare' && (
            <button
              type="button"
              onClick={zoom === 1 ? cycleZoomIn : resetZoom}
              className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              aria-label={zoom === 1 ? 'Увеличить снимок' : 'Сбросить масштаб'}
              title={zoom === 1 ? 'Увеличить' : 'Сбросить масштаб'}
            >
              {zoom === 1 ? (
                <ZoomIn className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <ZoomOut className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          )}

          <a
            href={photo.restoredUrl ?? photo.originalUrl}
            download={`${photo.accession.toLowerCase()}.jpg`}
            className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Скачать изображение"
            title="Скачать изображение"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} />
          </a>

          {photo.userAdded && onDeleteUserPhoto && (
            <button
              type="button"
              onClick={() => {
                onDeleteUserPhoto(photo.id);
                onClose();
              }}
              className="p-2.5 rounded-lg bg-red-900/50 hover:bg-red-800/70 text-red-100 transition-colors cursor-pointer"
              aria-label="Удалить снимок из архива"
              title="Удалить снимок"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Закрыть просмотр"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Main viewport */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
        <button
          type="button"
          onClick={onPrev}
          className="absolute left-3 sm:left-6 z-20 p-3 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/15 transition-colors cursor-pointer"
          aria-label="Предыдущий снимок"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="w-full h-full flex items-center justify-center">
          {mode === 'compare' && photo.restoredUrl ? (
            <div className="w-full max-w-4xl max-h-full flex items-center justify-center">
              <BeforeAfterSlider
                originalUrl={photo.originalUrl}
                restoredUrl={photo.restoredUrl}
                originalLabel={`Оригинал · ${photo.year}`}
                restoredLabel="Реконструкция"
                alt={photo.title}
                aspectClass={photo.aspectClass}
                originalObjectFit={photo.originalObjectFit}
                className="max-h-[70vh] w-auto max-w-full shadow-2xl"
              />
            </div>
          ) : (
            <div
              className={`relative max-w-full max-h-[72vh] overflow-hidden flex items-center justify-center ${
                zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
              }`}
              onClick={() => {
                if (zoom === 1) cycleZoomIn();
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <div
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: isPanning ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <ArchivalImage
                  src={effectiveUrl}
                  alt={photo.title}
                  objectFit="contain"
                  filterClassName={mode === 'original' ? toneFilter(photo.tonePreset) : ''}
                  className="max-h-[72vh] max-w-[88vw] w-auto h-auto shadow-2xl"
                  loading="eager"
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onNext}
          className="absolute right-3 sm:right-6 z-20 p-3 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/15 transition-colors cursor-pointer"
          aria-label="Следующий снимок"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile mode tabs + archival description footer */}
      <div className="border-t border-white/10 px-5 py-4 bg-[#141210] shrink-0">
        {hasRestored && (
          <div className="flex sm:hidden items-center justify-center gap-1 p-1 bg-white/10 rounded-lg mb-3">
            {(
              [
                { id: 'compare', label: 'Шторка' },
                { id: 'restored', label: 'Реконструкция' },
                { id: 'original', label: 'Оригинал' },
              ] as { id: ModalMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  resetZoom();
                }}
                className={`flex-1 px-2.5 py-2 text-xs font-medium rounded-md whitespace-nowrap ${
                  mode === tab.id ? 'bg-[#F7F4EE] text-[#1C1917]' : 'text-white/75'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-baseline justify-between gap-2 text-xs sm:text-sm">
          <p className="text-white/80 max-w-3xl leading-relaxed">{photo.description}</p>
          <p className="text-white/50 font-mono shrink-0">{photo.sourceType}</p>
        </div>
      </div>
    </div>
  );
}
