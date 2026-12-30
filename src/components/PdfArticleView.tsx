import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileText,
  MapPin,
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
  const [zoomImg, setZoomImg] = useState<{ url: string; caption: string } | null>(
    null
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomImg(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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

        <div className="flex flex-wrap items-center gap-4">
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
          {entry.backupPdfUrl && (
            <a
              href={entry.backupPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Открыть исходный PDF (стр. {entry.pageCode})</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>
          )}
        </div>
      </div>

      {/* Title Block */}
      <header className="mt-8 max-w-4xl">
        <p className="text-xs font-mono text-[#57534E] tabular-nums mb-2.5">
          Страница {entry.pageCode} · {entry.period}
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
                onClick={() =>
                  setZoomImg({
                    url: entry.heroImageUrl!,
                    caption: entry.heroCaption ?? entry.title,
                  })
                }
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

          {/* Secondary extracted PDF gallery */}
          {entry.galleryImages && entry.galleryImages.length > 0 && (
            <div className="pt-6 border-t border-[#1C1917]/12">
              <p className="text-xs font-medium tracking-wider text-[#57534E] mb-4">
                Дополнительные иллюстрации из PDF
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {entry.galleryImages.map((img) => (
                  <figure key={img.url}>
                    <button
                      type="button"
                      onClick={() => setZoomImg(img)}
                      className="block w-full bg-white border border-[#1C1917]/12 p-1.5 shadow-sm cursor-pointer group overflow-hidden"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEAE1]">
                        <img
                          src={img.url}
                          alt={img.caption}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    </button>
                    <figcaption className="mt-2 text-xs font-serif italic text-[#57534E] leading-snug">
                      {img.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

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
                  <span>Предыдущая · стр. {prevEntry.pageCode}</span>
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
                  <span>Следующая · стр. {nextEntry.pageCode}</span>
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

      {/* Quiet Zoom Lightbox */}
      {zoomImg && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/92 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomImg(null)}
        >
          <button
            type="button"
            onClick={() => setZoomImg(null)}
            aria-label="Закрыть просмотр"
            className="absolute top-5 right-5 p-2 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-6 h-6" strokeWidth={1.75} />
          </button>
          <figure
            className="max-w-5xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={zoomImg.url}
              alt={zoomImg.caption}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] w-auto object-contain bg-[#1C1917]"
            />
            <figcaption className="text-xs sm:text-sm font-serif italic text-white/80 text-center max-w-2xl">
              {zoomImg.caption}
            </figcaption>
          </figure>
        </div>
      )}
    </article>
  );
}
