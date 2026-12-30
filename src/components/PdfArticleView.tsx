import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize2,
  Pencil,
  X,
} from 'lucide-react';
import { EditableSiteEntry } from '../lib/siteValidation';

interface PdfArticleViewProps {
  entry: EditableSiteEntry;
  sectionLabel: string;
  prevEntry?: EditableSiteEntry;
  nextEntry?: EditableSiteEntry;
  canEdit?: boolean;
  onEdit?: () => void;
  onBackToSection: () => void;
  onSelectEntry: (id: string) => void;
}

export function PdfArticleView({
  entry,
  sectionLabel,
  prevEntry,
  nextEntry,
  canEdit = false,
  onEdit,
  onBackToSection,
  onSelectEntry,
}: PdfArticleViewProps) {
  const allImages: { url: string; caption: string }[] = [
    ...(entry.heroImageUrl
      ? [{ url: entry.heroImageUrl, caption: entry.heroCaption ?? entry.title }]
      : []),
    ...(entry.galleryImages ?? []).map((g) => ({
      url: g.url,
      caption: g.caption,
    })),
  ];

  const gallery = entry.galleryImages ?? [];
  const [zoomIndex, setZoomIndex] = useState<number | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const safeCarouselIndex =
    gallery.length > 0 ? Math.min(carouselIndex, gallery.length - 1) : 0;

  useEffect(() => {
    setZoomIndex(null);
    setCarouselIndex(0);
    if (thumbStripRef.current) {
      thumbStripRef.current.scrollLeft = 0;
    }
  }, [entry.id]);

  useEffect(() => {
    const strip = thumbStripRef.current;
    const activeThumb = thumbRefs.current[safeCarouselIndex];
    if (!strip || !activeThumb) return;
    const targetLeft =
      activeThumb.offsetLeft - strip.clientWidth / 2 + activeThumb.clientWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [safeCarouselIndex]);

  const goPrevSlide = () => {
    if (gallery.length < 2) return;
    setCarouselIndex((prev) => (Math.min(prev, gallery.length - 1) - 1 + gallery.length) % gallery.length);
  };

  const goNextSlide = () => {
    if (gallery.length < 2) return;
    setCarouselIndex((prev) => (Math.min(prev, gallery.length - 1) + 1) % gallery.length);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoomIndex === null) return;
      if (e.key === 'Escape') {
        setZoomIndex(null);
      } else if (e.key === 'ArrowRight' && allImages.length > 1) {
        setZoomIndex((prev) => (prev === null ? null : (prev + 1) % allImages.length));
      } else if (e.key === 'ArrowLeft' && allImages.length > 1) {
        setZoomIndex((prev) =>
          prev === null ? null : (prev - 1 + allImages.length) % allImages.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomIndex, allImages.length]);

  const activeZoom = zoomIndex !== null ? allImages[zoomIndex] : null;

  const hasFacts = Boolean(
    entry.period ||
      entry.location ||
      entry.style ||
      entry.feastDay ||
      entry.clergy ||
      entry.coordinates ||
      entry.statusNote
  );

  return (
    <article className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
      {/* Breadcrumb & PDF shortcut */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1C1917]/12">
        <button
          type="button"
          onClick={onBackToSection}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          <span>{sectionLabel}</span>
        </button>

        {canEdit && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Редактировать статью</span>
          </button>
        )}
      </div>

      {/* Title Block */}
      <header className="mt-8 max-w-4xl">
        <p className="text-xs font-mono text-[#57534E] tabular-nums mb-2.5">
          {entry.period}
        </p>
        <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#1C1917]">
          {entry.title}
        </h1>
        {entry.subtitle && (
          <p className="mt-3 text-base sm:text-lg text-[#57534E] leading-relaxed">
            {entry.subtitle}
          </p>
        )}
      </header>

      {/* Main Asymmetric Editorial Layout (7 / 5) */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Reading Column */}
        <div className="lg:col-span-7 space-y-8">
          {entry.heroImageUrl && (
            <figure>
              <button
                type="button"
                onClick={() => setZoomIndex(0)}
                className="block w-full bg-white border border-[#1C1917]/12 p-2 shadow-sm cursor-pointer group overflow-hidden"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEAE1]">
                  <img
                    src={entry.heroImageUrl}
                    alt={entry.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
              </button>
              {entry.heroCaption && (
                <figcaption className="mt-2.5 text-xs font-serif italic text-[#57534E]">
                  {entry.heroCaption}
                </figcaption>
              )}
            </figure>
          )}

          {entry.provenanceNote && (
            <div className="bg-[#EFEAE1] border border-[#1C1917]/12 px-4 py-3 text-xs sm:text-sm text-[#1C1917]/90 leading-relaxed">
              <span className="font-medium text-[#1C1917]">Примечание по источнику: </span>
              {entry.provenanceNote}
            </div>
          )}

          <div className="max-w-2xl space-y-4">
            {entry.paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'drop-cap text-base sm:text-lg text-[#1C1917] leading-relaxed'
                    : 'text-sm sm:text-base text-[#1C1917]/90 leading-relaxed'
                }
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* Carousel Gallery (including photos imported from Google Drive folder) */}
          {gallery.length > 0 && (() => {
            const activePhoto = gallery[safeCarouselIndex];
            const lightboxIdx = entry.heroImageUrl
              ? safeCarouselIndex + 1
              : safeCarouselIndex;
            return (
              <section
                aria-label="Фотогалерея"
                className="pt-6 border-t border-[#1C1917]/12 focus:outline-none"
                tabIndex={gallery.length > 1 ? 0 : undefined}
                onKeyDown={(e) => {
                  if (zoomIndex !== null || gallery.length < 2) return;
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    goNextSlide();
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    goPrevSlide();
                  }
                }}
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-xs font-medium tracking-wider text-[#57534E]">
                    Фотогалерея
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#57534E] tabular-nums">
                      {safeCarouselIndex + 1} / {gallery.length}
                    </span>
                    {gallery.length > 1 && (
                      <div className="flex items-center gap-1 ml-1">
                        <button
                          type="button"
                          onClick={goPrevSlide}
                          aria-label="Предыдущее фото"
                          className="p-1.5 border border-[#1C1917]/15 bg-white hover:border-[#1C1917] text-[#1C1917] transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={goNextSlide}
                          aria-label="Следующее фото"
                          className="p-1.5 border border-[#1C1917]/15 bg-white hover:border-[#1C1917] text-[#1C1917] transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Main Carousel Slide */}
                <figure>
                  <div
                    className="relative bg-white border border-[#1C1917]/12 p-2 shadow-sm select-none"
                    onTouchStart={(e) => {
                      touchStartX.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                      if (touchStartX.current === null || gallery.length < 2) return;
                      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                      const deltaX = endX - touchStartX.current;
                      touchStartX.current = null;
                      if (deltaX > 45) {
                        goPrevSlide();
                      } else if (deltaX < -45) {
                        goNextSlide();
                      }
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setZoomIndex(lightboxIdx)}
                      aria-label="Открыть фото на весь экран"
                      className="relative block w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-[#EFEAE1] cursor-pointer group"
                    >
                      <img
                        key={`${activePhoto.url}-${safeCarouselIndex}`}
                        src={activePhoto.url}
                        alt={activePhoto.caption || `${entry.title} — фото ${safeCarouselIndex + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 right-2.5 inline-flex items-center justify-center w-8 h-8 bg-[#1C1917]/55 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Maximize2 className="w-4 h-4" strokeWidth={1.75} />
                      </span>
                    </button>

                    {gallery.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={goPrevSlide}
                          aria-label="Предыдущее фото"
                          className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#1C1917]/55 hover:bg-[#1C1917]/80 text-white transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={goNextSlide}
                          aria-label="Следующее фото"
                          className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#1C1917]/55 hover:bg-[#1C1917]/80 text-white transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                        </button>
                      </>
                    )}
                  </div>

                  {activePhoto.caption && (
                    <figcaption className="mt-2.5 text-xs sm:text-sm font-serif italic text-[#57534E] leading-snug">
                      {activePhoto.caption}
                    </figcaption>
                  )}
                </figure>

                {/* Scrollable Thumbnail Strip */}
                {gallery.length > 1 && (
                  <div
                    ref={thumbStripRef}
                    className="relative mt-3 flex gap-2 overflow-x-auto pb-2 snap-x"
                    aria-label="Миниатюры фотографий"
                  >
                    {gallery.map((img, gIdx) => {
                      const isActive = gIdx === safeCarouselIndex;
                      return (
                        <button
                          key={`${img.url}-${gIdx}`}
                          ref={(el) => {
                            thumbRefs.current[gIdx] = el;
                          }}
                          type="button"
                          onClick={() => setCarouselIndex(gIdx)}
                          aria-label={`Показать фото ${gIdx + 1}`}
                          aria-current={isActive ? 'true' : undefined}
                          className={`shrink-0 snap-center w-16 h-12 sm:w-20 sm:h-14 overflow-hidden bg-[#EFEAE1] border-2 transition-all cursor-pointer ${
                            isActive
                              ? 'border-[#1E3A8A] opacity-100'
                              : 'border-transparent opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt={img.caption || `Фото ${gIdx + 1}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })()}

          {/* Archival Tables (documents 032–034) */}
          {entry.tables && entry.tables.length > 0 && (
            <div className="space-y-6 pt-4">
              {entry.tables.map((table) => (
                <div key={table.heading} className="space-y-3">
                  <p className="text-xs font-medium tracking-wider text-[#57534E]">
                    {table.heading}
                  </p>
                  <div className="overflow-x-auto bg-white border border-[#1C1917]/12">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#1C1917]/12 bg-[#F7F4EE]">
                          {table.columns.map((col) => (
                            <th
                              key={col}
                              className="py-2.5 px-3.5 font-medium text-[#57534E] whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1C1917]/10">
                        {table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="align-top">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2.5 px-3.5 leading-snug tabular-nums ${
                                  cIdx === 0
                                    ? 'font-medium text-[#1C1917]'
                                    : 'text-[#1C1917]/85'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Highlight Boxes */}
          {entry.highlights && entry.highlights.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
              {entry.highlights.map((group) => (
                <div
                  key={group.heading}
                  className="bg-white border border-[#1C1917]/12 p-5"
                >
                  <p className="text-xs font-medium tracking-wider text-[#57534E] mb-3">
                    {group.heading}
                  </p>
                  <ul className="space-y-2 text-sm text-[#1C1917]/90 leading-snug list-disc pl-4">
                    {group.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Margin Rail */}
        <aside className="lg:col-span-5 space-y-8 lg:sticky lg:top-24">
          {hasFacts && (
            <dl className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/12 text-sm">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#57534E]">Датировка</dt>
                <dd className="font-medium text-[#1C1917] text-right tabular-nums">
                  {entry.period}
                </dd>
              </div>
              {entry.style && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57534E] shrink-0">Стиль</dt>
                  <dd className="font-medium text-[#1C1917] text-right leading-snug">
                    {entry.style}
                  </dd>
                </div>
              )}
              {entry.location && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57534E] shrink-0">Место</dt>
                  <dd className="font-medium text-[#1C1917] text-right leading-snug">
                    {entry.location}
                  </dd>
                </div>
              )}
              {entry.feastDay && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57534E] shrink-0">Престольный праздник</dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    {entry.feastDay}
                  </dd>
                </div>
              )}
              {entry.clergy && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57534E] shrink-0">Священнослужитель</dt>
                  <dd className="font-medium text-[#1C1917] text-right leading-snug">
                    {entry.clergy}
                  </dd>
                </div>
              )}
              {entry.coordinates && (
                <div className="py-3 flex justify-between items-center gap-4">
                  <dt className="text-[#57534E]">Координаты</dt>
                  <dd>
                    {entry.coordinatesUrl ? (
                      <a
                        href={entry.coordinatesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1E3A8A] hover:underline tabular-nums"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{entry.coordinates}</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1E3A8A] tabular-nums">
                        <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{entry.coordinates}</span>
                      </span>
                    )}
                  </dd>
                </div>
              )}
              {entry.statusNote && (
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#57534E] shrink-0">Статус</dt>
                  <dd className="text-[#1C1917] text-right text-[13px] leading-snug max-w-xs">
                    {entry.statusNote}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {entry.serviceSchedule && entry.serviceSchedule.length > 0 && (
            <div className="bg-white border border-[#1C1917]/12 p-5">
              <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                Расписание богослужений
              </p>
              <dl className="border-t border-[#1C1917]/10 divide-y divide-[#1C1917]/10 text-sm">
                {entry.serviceSchedule.map((row) => (
                  <div key={row.label} className="py-2 flex justify-between gap-4">
                    <dt className="text-[#57534E]">{row.label}</dt>
                    <dd className="font-mono text-xs font-medium text-[#1C1917] tabular-nums">
                      {row.time}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {entry.timeline && entry.timeline.length > 0 && (
            <div>
              <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                Хронология
              </p>
              <ol className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-sm">
                {entry.timeline.map((step) => (
                  <li key={step.year} className="py-2.5 flex gap-4">
                    <span className="font-mono text-xs text-[#1E3A8A] tabular-nums shrink-0 pt-0.5 w-20">
                      {step.year}
                    </span>
                    <span className="text-[#1C1917] leading-snug">{step.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {entry.sources.length > 0 && (
            <div>
              <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                Источники со страницы ({entry.sources.length})
              </p>
              <ul className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-xs sm:text-sm">
                {entry.sources.map((src) => (
                  <li key={src.url} className="py-2.5">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 text-[#1C1917] hover:text-[#1E3A8A] transition-colors group"
                    >
                      <span className="leading-snug">{src.label}</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 shrink-0 text-[#57534E] group-hover:text-[#1E3A8A]"
                        strokeWidth={1.75}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Previous / Next page navigation inside section */}
      {(prevEntry || nextEntry) && (
        <nav
          aria-label="Соседние страницы раздела"
          className="mt-16 pt-8 border-t border-[#1C1917]/12 grid grid-cols-1 sm:grid-cols-2 gap-6"
        >
          <div>
            {prevEntry && (
              <button
                type="button"
                onClick={() => onSelectEntry(prevEntry.id)}
                className="group text-left cursor-pointer"
              >
                <p className="inline-flex items-center gap-1.5 text-xs text-[#57534E] group-hover:text-[#1E3A8A]">
                  <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Предыдущая</span>
                </p>
                <p className="mt-1 font-serif text-xl font-semibold text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
                  {prevEntry.shortTitle}
                </p>
              </button>
            )}
          </div>
          <div className="sm:text-right">
            {nextEntry && (
              <button
                type="button"
                onClick={() => onSelectEntry(nextEntry.id)}
                className="group text-left sm:text-right cursor-pointer"
              >
                <p className="inline-flex items-center gap-1.5 text-xs text-[#57534E] group-hover:text-[#1E3A8A]">
                  <span>Следующая</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </p>
                <p className="mt-1 font-serif text-xl font-semibold text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors">
                  {nextEntry.shortTitle}
                </p>
              </button>
            )}
          </div>
        </nav>
      )}

      {/* Quiet Zoom Lightbox with Keyboard / Button Navigation */}
      {activeZoom && zoomIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/94 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomIndex(null)}
        >
          <button
            type="button"
            onClick={() => setZoomIndex(null)}
            aria-label="Закрыть просмотр"
            className="absolute top-5 right-5 p-2 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-6 h-6" strokeWidth={1.75} />
          </button>

          {allImages.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setZoomIndex((zoomIndex - 1 + allImages.length) % allImages.length);
              }}
              aria-label="Предыдущее фото"
              className="absolute left-3 sm:left-6 p-3 text-white/80 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6" strokeWidth={1.75} />
            </button>
          )}

          <figure
            className="max-w-5xl w-full flex flex-col items-center gap-3 px-10"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeZoom.url}
              alt={activeZoom.caption || entry.title}
              referrerPolicy="no-referrer"
              className="max-h-[80vh] w-auto object-contain bg-[#1C1917]"
            />
            <figcaption className="text-xs sm:text-sm font-serif italic text-white/80 text-center max-w-2xl flex flex-col items-center gap-1">
              {activeZoom.caption && <span>{activeZoom.caption}</span>}
              {allImages.length > 1 && (
                <span className="font-mono text-[11px] not-italic text-white/55 tabular-nums">
                  {zoomIndex + 1} / {allImages.length}
                </span>
              )}
            </figcaption>
          </figure>

          {allImages.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setZoomIndex((zoomIndex + 1) % allImages.length);
              }}
              aria-label="Следующее фото"
              className="absolute right-3 sm:right-6 p-3 text-white/80 hover:text-white cursor-pointer"
            >
              <ArrowRight className="w-6 h-6" strokeWidth={1.75} />
            </button>
          )}
        </div>
      )}
    </article>
  );
}
