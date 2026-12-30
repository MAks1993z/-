import { useMemo, useState } from 'react';
import { ArrowUpRight, FileText, MapPin } from 'lucide-react';
import { LANDMARK_MONOGRAPHS, LandmarkMonograph } from '../data/monographsData';
import {
  EncyclopediaEntry,
  EncyclopediaSectionKey,
  SITE_ENCYCLOPEDIA_ENTRIES,
  SITE_SECTIONS,
} from '../data/siteEncyclopediaData';
import { ArchivePhoto } from '../types/archive';
import { ArchivalImage } from './ArchivalImage';

interface MonographSectionProps {
  allPhotos: ArchivePhoto[];
  onOpenPhoto: (id: string) => void;
}

function RichMonographView({
  monograph,
  backupPdfUrl,
  allPhotos,
  onOpenPhoto,
}: {
  monograph: LandmarkMonograph;
  backupPdfUrl?: string;
  allPhotos: ArchivePhoto[];
  onOpenPhoto: (id: string) => void;
}) {
  const relatedPhotos = monograph.relatedPhotoIds
    .map((id) => allPhotos.find((p) => p.id === id))
    .filter((p): p is ArchivePhoto => Boolean(p));

  return (
    <div className="space-y-8">
      {/* Header inside canvas */}
      <div className="pb-6 border-b border-[#1C1917]/12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <p className="text-xs font-mono text-[#57534E] tabular-nums">
            {monograph.indexLabel} · {monograph.builtPeriod}
          </p>
          {backupPdfUrl && (
            <a
              href={backupPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1E3A8A] transition-colors"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Исходный PDF</span>
              <ArrowUpRight className="w-3 h-3" strokeWidth={1.75} />
            </a>
          )}
        </div>
        <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917]">
          {monograph.title}
        </h3>
        <p className="mt-1.5 text-sm sm:text-base text-[#57534E]">
          {monograph.subtitle}
        </p>
      </div>

      {/* Hero Photo */}
      <figure>
        <button
          type="button"
          onClick={() => onOpenPhoto(monograph.heroPhotoId)}
          className="block w-full bg-white border border-[#1C1917]/12 p-2 shadow-sm cursor-pointer group overflow-hidden"
        >
          <div className="aspect-[3/2] w-full overflow-hidden bg-[#F7F4EE]">
            <ArchivalImage
              src={monograph.heroImageUrl}
              alt={monograph.title}
              objectFit={
                monograph.heroPhotoId === 'dominican-facade-drawing-1833' ||
                monograph.heroPhotoId === 'lawrence-modern-restored'
                  ? 'contain'
                  : 'cover'
              }
              className="w-full h-full transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </div>
        </button>
        <figcaption className="mt-2.5 text-xs font-serif italic text-[#57534E]">
          {monograph.heroCaption}
        </figcaption>
      </figure>

      {/* Key metadata strip */}
      <dl className="border-t border-b border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-sm">
        <div className="py-2.5 flex justify-between gap-4">
          <dt className="text-[#57534E]">Построен</dt>
          <dd className="font-medium text-[#1C1917] text-right tabular-nums">
            {monograph.builtPeriod}
          </dd>
        </div>
        <div className="py-2.5 flex justify-between gap-4">
          <dt className="text-[#57534E]">Стиль</dt>
          <dd className="font-medium text-[#1C1917] text-right">
            {monograph.style}
          </dd>
        </div>
        {monograph.locationLabel && (
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-[#57534E] shrink-0">Место сегодня</dt>
            <dd className="font-medium text-[#1C1917] text-right leading-snug">
              {monograph.locationLabel}
            </dd>
          </div>
        )}
        {monograph.coordinatesLabel && (
          <div className="py-2.5 flex justify-between items-center gap-4">
            <dt className="text-[#57534E]">Координаты</dt>
            <dd className="inline-flex items-center gap-1.5 font-mono text-xs text-[#1E3A8A] tabular-nums">
              <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span>{monograph.coordinatesLabel}</span>
            </dd>
          </div>
        )}
      </dl>

      {/* Narrative paragraphs */}
      <div className="space-y-4">
        {monograph.paragraphs.map((paragraph, idx) => (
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

      {/* Location Maps */}
      {monograph.locationMaps && monograph.locationMaps.length > 0 && (
        <div className="pt-6 border-t border-[#1C1917]/12">
          <p className="text-xs font-medium tracking-wider text-[#57534E] mb-4">
            Расположение на карте и панораме
          </p>
          <div
            className={
              monograph.locationMaps.length >= 3
                ? 'grid grid-cols-1 sm:grid-cols-3 gap-4'
                : monograph.locationMaps.length === 2
                ? 'grid grid-cols-1 sm:grid-cols-2 gap-5'
                : 'max-w-xl'
            }
          >
            {monograph.locationMaps.map((mapItem) => (
              <figure key={mapItem.photoId}>
                <button
                  type="button"
                  onClick={() => onOpenPhoto(mapItem.photoId)}
                  className="block w-full bg-white border border-[#1C1917]/12 p-1.5 shadow-sm cursor-pointer group overflow-hidden"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <ArchivalImage
                      src={mapItem.imageUrl}
                      alt={mapItem.label}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
                <figcaption className="mt-2 space-y-0.5">
                  <p className="text-xs font-medium text-[#1C1917]">
                    {mapItem.label}
                  </p>
                  <p className="text-[11px] font-serif italic text-[#57534E] leading-snug">
                    {mapItem.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Perspective / Stages strip */}
      {monograph.perspectiveViews && monograph.perspectiveViews.length > 0 && (
        <div className="pt-6 border-t border-[#1C1917]/12">
          <p className="text-xs font-medium tracking-wider text-[#57534E] mb-4">
            {monograph.perspectiveTitle ??
              'Перспектива улицы и сохранившиеся здания (1930-е — сегодня)'}
          </p>
          <div
            className={
              monograph.perspectiveViews.length === 4
                ? 'grid grid-cols-1 sm:grid-cols-2 gap-5'
                : 'grid grid-cols-1 sm:grid-cols-3 gap-4'
            }
          >
            {monograph.perspectiveViews.map((viewItem) => (
              <figure key={viewItem.photoId}>
                <button
                  type="button"
                  onClick={() => onOpenPhoto(viewItem.photoId)}
                  className="block w-full bg-white border border-[#1C1917]/12 p-1.5 shadow-sm cursor-pointer group overflow-hidden"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden">
                    <ArchivalImage
                      src={viewItem.imageUrl}
                      alt={viewItem.label}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
                <figcaption className="mt-2 space-y-0.5">
                  <p className="text-xs font-medium text-[#1C1917]">
                    {viewItem.label}
                  </p>
                  <p className="text-[11px] font-serif italic text-[#57534E] leading-snug">
                    {viewItem.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Service schedule + Timeline side by side */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6 border-t border-[#1C1917]/12">
        <div className={monograph.serviceInfo ? 'md:col-span-7' : 'md:col-span-12'}>
          <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
            Хронология
          </p>
          <ol className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-sm">
            {monograph.timeline.map((step) => (
              <li key={step.year} className="py-2.5 flex gap-4">
                <span className="font-mono text-xs text-[#1E3A8A] tabular-nums shrink-0 pt-0.5 w-20">
                  {step.year}
                </span>
                <span className="text-[#1C1917] leading-snug">{step.text}</span>
              </li>
            ))}
          </ol>
        </div>

        {monograph.serviceInfo && (
          <div className="md:col-span-5">
            <div className="bg-white border border-[#1C1917]/12 p-5">
              <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                Богослужения
              </p>
              <p className="text-sm font-medium text-[#1C1917]">
                {monograph.serviceInfo.clergy}
              </p>
              <dl className="mt-3.5 border-t border-[#1C1917]/10 divide-y divide-[#1C1917]/10 text-sm">
                {monograph.serviceInfo.schedule.map((row) => (
                  <div key={row.label} className="py-2 flex justify-between gap-4">
                    <dt className="text-[#57534E]">{row.label}</dt>
                    <dd className="font-mono text-xs font-medium text-[#1C1917] tabular-nums">
                      {row.time}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </div>

      {/* Related Archive Photos */}
      {relatedPhotos.length > 0 && (
        <div className="pt-6 border-t border-[#1C1917]/12">
          <p className="text-xs font-medium tracking-wider text-[#57534E] mb-4">
            Связанные снимки в каталоге архива ({relatedPhotos.length})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {relatedPhotos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => onOpenPhoto(photo.id)}
                className="group text-left cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4DA] border border-[#1C1917]/10">
                  <ArchivalImage
                    src={photo.restoredUrl ?? photo.originalUrl}
                    alt={photo.shortTitle}
                    className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-1.5 text-[11px] font-mono text-[#57534E] tabular-nums">
                  {photo.year}
                </p>
                <p className="text-xs font-medium text-[#1C1917] group-hover:text-[#1E3A8A] leading-snug line-clamp-1">
                  {photo.shortTitle}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sources */}
      {monograph.sources.length > 0 && (
        <div className="pt-6 border-t border-[#1C1917]/12">
          <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
            Источники и материалы ({monograph.sources.length})
          </p>
          <ul className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-xs sm:text-sm">
            {monograph.sources.map((src) => (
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
    </div>
  );
}

function StandardEntryView({ entry }: { entry: EncyclopediaEntry }) {
  const hasFacts = Boolean(
    entry.location ||
      entry.style ||
      entry.feastDay ||
      entry.clergy ||
      entry.coordinates ||
      entry.statusNote
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-[#1C1917]/12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <p className="text-xs font-mono text-[#57534E] tabular-nums">
            Страница {entry.pageCode} · {entry.period}
          </p>
          {entry.backupPdfUrl && (
            <a
              href={entry.backupPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] hover:underline"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Открыть исходный PDF</span>
              <ArrowUpRight className="w-3 h-3" strokeWidth={1.75} />
            </a>
          )}
        </div>
        <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#1C1917]">
          {entry.title}
        </h3>
        {entry.subtitle && (
          <p className="mt-1.5 text-sm sm:text-base text-[#57534E]">
            {entry.subtitle}
          </p>
        )}
      </div>

      {/* Honest provenance / source notice */}
      {entry.provenanceNote && (
        <div className="bg-[#EFEAE1] border border-[#1C1917]/12 px-4 py-3 text-xs sm:text-sm text-[#1C1917]/85 leading-relaxed">
          <span className="font-medium text-[#1C1917]">Примечание по источнику: </span>
          {entry.provenanceNote}
        </div>
      )}

      {/* Key metadata sheet */}
      {hasFacts && (
        <dl className="border-t border-b border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-sm">
          {entry.location && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#57534E] shrink-0">Расположение</dt>
              <dd className="font-medium text-[#1C1917] text-right leading-snug">
                {entry.location}
              </dd>
            </div>
          )}
          {entry.style && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#57534E] shrink-0">Стиль</dt>
              <dd className="font-medium text-[#1C1917] text-right leading-snug">
                {entry.style}
              </dd>
            </div>
          )}
          {entry.feastDay && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#57534E] shrink-0">Престольный праздник</dt>
              <dd className="font-medium text-[#1C1917] text-right">
                {entry.feastDay}
              </dd>
            </div>
          )}
          {entry.clergy && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#57534E] shrink-0">Священнослужитель</dt>
              <dd className="font-medium text-[#1C1917] text-right leading-snug">
                {entry.clergy}
              </dd>
            </div>
          )}
          {entry.coordinates && (
            <div className="py-2.5 flex justify-between items-center gap-4">
              <dt className="text-[#57534E] shrink-0">Координаты</dt>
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
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#57534E] shrink-0">Статус</dt>
              <dd className="text-[#1C1917] text-right text-[13px] leading-snug max-w-md">
                {entry.statusNote}
              </dd>
            </div>
          )}
        </dl>
      )}

      {/* Main essay text */}
      <div className="space-y-4">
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

      {/* Structured archival tables (e.g., 1791-1802 school, 1864 & 1883 auctions) */}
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
                            className={`py-2.5 px-3.5 leading-snug ${
                              cIdx === 0 ? 'font-medium text-[#1C1917]' : 'text-[#1C1917]/85'
                            } tabular-nums`}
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

      {/* Highlights */}
      {entry.highlights && entry.highlights.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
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

      {/* Timeline */}
      {entry.timeline && entry.timeline.length > 0 && (
        <div className="pt-6 border-t border-[#1C1917]/12">
          <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
            Хронология
          </p>
          <ol className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-sm">
            {entry.timeline.map((step) => (
              <li key={step.year} className="py-2.5 flex gap-4">
                <span className="font-mono text-xs text-[#1E3A8A] tabular-nums shrink-0 pt-0.5 w-24">
                  {step.year}
                </span>
                <span className="text-[#1C1917] leading-snug">{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Sources */}
      {entry.sources.length > 0 && (
        <div className="pt-6 border-t border-[#1C1917]/12">
          <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
            Источники и ссылки ({entry.sources.length})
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

      {/* Photo attachment honesty note */}
      <div className="pt-5 border-t border-[#1C1917]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#57534E]">
        <p>
          Иллюстрации из резервной копии сайта доступны в исходном PDF. Полноразмерные
          снимки для этой страницы можно добавить через «Добавить снимок» или Google Диск.
        </p>
        {entry.backupPdfUrl && (
          <a
            href={entry.backupPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#1C1917] hover:text-[#1E3A8A] whitespace-nowrap shrink-0"
          >
            <span>Смотреть PDF (стр. {entry.pageCode})</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </a>
        )}
      </div>
    </div>
  );
}

export function MonographSection({ allPhotos, onOpenPhoto }: MonographSectionProps) {
  const [activeSection, setActiveSection] = useState<EncyclopediaSectionKey>('churches');
  const [activeEntryId, setActiveEntryId] = useState<string>('church-003-lawrence');

  const sectionEntries = useMemo(
    () => SITE_ENCYCLOPEDIA_ENTRIES.filter((entry) => entry.section === activeSection),
    [activeSection]
  );

  const activeEntry = useMemo(
    () =>
      sectionEntries.find((e) => e.id === activeEntryId) ?? sectionEntries[0],
    [sectionEntries, activeEntryId]
  );

  const activeSectionMeta = useMemo(
    () => SITE_SECTIONS.find((s) => s.key === activeSection) ?? SITE_SECTIONS[0],
    [activeSection]
  );

  const sectionCounts = useMemo(() => {
    const map: Record<EncyclopediaSectionKey, number> = {
      history: 0,
      churches: 0,
      architecture: 0,
      crosses: 0,
      documents: 0,
      ghetto: 0,
    };
    for (const item of SITE_ENCYCLOPEDIA_ENTRIES) {
      map[item.section] += 1;
    }
    return map;
  }, []);

  const linkedMonograph = useMemo(() => {
    const legacyId = (activeEntry as (EncyclopediaEntry & { monographId?: string }) | undefined)
      ?.monographId;
    if (!legacyId) return null;
    return LANDMARK_MONOGRAPHS.find((m) => m.id === legacyId) ?? null;
  }, [activeEntry]);

  const handleSelectSection = (key: EncyclopediaSectionKey) => {
    setActiveSection(key);
    const firstInSection = SITE_ENCYCLOPEDIA_ENTRIES.find((e) => e.section === key);
    if (firstInSection) {
      setActiveEntryId(firstInSection.id);
    }
  };

  return (
    <section
      id="today"
      className="border-t border-[#1C1917]/12 bg-[#EFEAE1]/55 py-16 sm:py-24 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Heading & 6-section Switcher */}
        <div className="flex flex-col gap-6 pb-8 border-b border-[#1C1917]/12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                04. Энциклопедия «Память» · {SITE_ENCYCLOPEDIA_ENTRIES.length} статей из 38 страниц архива
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1C1917]">
                {activeSectionMeta.label}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#57534E] max-w-2xl">
                {activeSectionMeta.description}
              </p>
            </div>
          </div>

          {/* Clean single-row section selector */}
          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-[#E5DFD3] rounded-md self-start"
            role="tablist"
            aria-label="Разделы сайта Память"
          >
            {SITE_SECTIONS.map((sec) => {
              const isSelected = activeSection === sec.key;
              return (
                <button
                  key={sec.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectSection(sec.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  <span>{sec.shortLabel}</span>
                  <span className="ml-1.5 font-mono text-[10px] text-[#57534E]/80 tabular-nums">
                    {sectionCounts[sec.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Index Rail (4 cols) + Reading Canvas (8 cols) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Rail Directory */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <p className="text-[11px] font-medium tracking-wider text-[#57534E] mb-2">
              Страницы раздела ({sectionEntries.length})
            </p>
            <ul className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/10">
              {sectionEntries.map((entry) => {
                const isActive = activeEntry?.id === entry.id;
                const hasGallery = Boolean(
                  (entry as EncyclopediaEntry & { monographId?: string }).monographId,
                );
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => setActiveEntryId(entry.id)}
                      className={`w-full text-left py-3 px-2.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        isActive
                          ? 'bg-white text-[#1E3A8A]'
                          : 'hover:bg-white/60 text-[#1C1917]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] text-[#57534E] tabular-nums">
                          {entry.pageCode} · {entry.period}
                        </p>
                        <p
                          className={`mt-0.5 text-sm font-medium leading-snug ${
                            isActive ? 'text-[#1E3A8A]' : 'text-[#1C1917]'
                          }`}
                        >
                          {entry.shortTitle}
                        </p>
                      </div>
                      {hasGallery && (
                        <span className="text-[10px] font-medium text-[#1E3A8A] shrink-0 pt-1">
                          Фотоархив
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {activeSection === 'history' && (
              <div className="mt-6 pt-4 border-t border-[#1C1917]/12 text-xs text-[#57534E] leading-relaxed">
                <p className="font-medium text-[#1C1917] mb-1">
                  Ожидает загрузки
                </p>
                <p>
                  На главной странице вашего сайта также есть плитка раздела{' '}
                  <span className="font-medium text-[#1C1917]">«Имена в памяти улиц»</span>
                  , но отдельный PDF по нему пока не передан.
                </p>
              </div>
            )}

            {activeSection === 'churches' && (
              <div className="mt-6 pt-4 border-t border-[#1C1917]/12 text-xs text-[#57534E] leading-relaxed">
                <p>
                  Все сведения сверены по индивидуальным страницам (003–013). В
                  общей сводке (PDF 036) подписи части миниатюр были сдвинуты — мы
                  ориентировались строго на отдельные карточки храмов.
                </p>
              </div>
            )}
          </aside>

          {/* Right Reading Canvas */}
          <div className="lg:col-span-8 bg-[#F7F4EE] border border-[#1C1917]/10 p-5 sm:p-8 lg:p-10">
            {linkedMonograph ? (
              <RichMonographView
                monograph={linkedMonograph}
                backupPdfUrl={activeEntry.backupPdfUrl}
                allPhotos={allPhotos}
                onOpenPhoto={onOpenPhoto}
              />
            ) : (
              activeEntry && <StandardEntryView entry={activeEntry} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
