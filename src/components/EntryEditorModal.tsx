import { useEffect, useState } from 'react';
import { Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import {
  EditableSiteEntry,
  EntryDraftInput,
  EXTENDED_SECTION_METAS,
  ExtendedSectionKey,
  slugifyEntryId,
  validateEntryDraft,
} from '../lib/siteValidation';
import { deleteSiteEntry, saveSiteEntry } from '../lib/siteStore';

type EditorTab = 'main' | 'text' | 'facts' | 'media';

interface EntryEditorModalProps {
  mode: 'create' | 'edit';
  initialEntry?: EditableSiteEntry;
  defaultSection?: ExtendedSectionKey;
  hasBuiltInOriginal?: boolean;
  onClose: () => void;
  onSaved: (entry: EditableSiteEntry) => void;
  onDeletedOrReset: (entryId: string, wasCustom: boolean) => void;
}

function buildInitialDraft(
  mode: 'create' | 'edit',
  initialEntry?: EditableSiteEntry,
  defaultSection: ExtendedSectionKey = 'churches'
): EntryDraftInput {
  if (mode === 'edit' && initialEntry) {
    return {
      id: initialEntry.id,
      isCustom: Boolean(initialEntry.isCustom),
      section: initialEntry.section,
      pageCode: initialEntry.pageCode,
      shortTitle: initialEntry.shortTitle,
      title: initialEntry.title,
      subtitle: initialEntry.subtitle ?? '',
      period: initialEntry.period,
      location: initialEntry.location ?? '',
      coordinates: initialEntry.coordinates ?? '',
      coordinatesUrl: initialEntry.coordinatesUrl ?? '',
      feastDay: initialEntry.feastDay ?? '',
      clergy: initialEntry.clergy ?? '',
      style: initialEntry.style ?? '',
      statusNote: initialEntry.statusNote ?? '',
      provenanceNote: initialEntry.provenanceNote ?? '',
      heroImageUrl: initialEntry.heroImageUrl ?? '',
      heroCaption: initialEntry.heroCaption ?? '',
      backupPdfUrl: initialEntry.backupPdfUrl ?? '',
      paragraphs: [...initialEntry.paragraphs],
      galleryImages: (initialEntry.galleryImages ?? []).map((g) => ({
        url: g.url,
        caption: g.caption,
      })),
      highlights: (initialEntry.highlights ?? []).map((h) => ({
        heading: h.heading,
        items: [...h.items],
      })),
      serviceSchedule: (initialEntry.serviceSchedule ?? []).map((r) => ({ ...r })),
      timeline: (initialEntry.timeline ?? []).map((t) => ({ ...t })),
      sources: (initialEntry.sources ?? []).map((s) => ({ ...s })),
      tables: (initialEntry.tables ?? []).map((t) => ({
        heading: t.heading,
        columns: [...t.columns],
        rows: t.rows.map((r) => [...r]),
      })),
    };
  }

  return {
    id: '',
    isCustom: true,
    section: defaultSection,
    pageCode: 'NEW',
    shortTitle: '',
    title: '',
    subtitle: '',
    period: '',
    location: 'Ушачский район, Витебская область',
    coordinates: '',
    coordinatesUrl: '',
    feastDay: '',
    clergy: '',
    style: '',
    statusNote: '',
    provenanceNote: '',
    heroImageUrl: '',
    heroCaption: '',
    backupPdfUrl: '',
    paragraphs: [],
    galleryImages: [],
    highlights: [],
    serviceSchedule: [],
    timeline: [],
    sources: [],
    tables: [],
  };
}

export function EntryEditorModal({
  mode,
  initialEntry,
  defaultSection = 'churches',
  hasBuiltInOriginal = false,
  onClose,
  onSaved,
  onDeletedOrReset,
}: EntryEditorModalProps) {
  const [tab, setTab] = useState<EditorTab>('main');
  const [draft, setDraft] = useState<EntryDraftInput>(() =>
    buildInitialDraft(mode, initialEntry, defaultSection)
  );
  const [paragraphsText, setParagraphsText] = useState(() =>
    mode === 'edit' && initialEntry ? initialEntry.paragraphs.join('\n\n') : ''
  );
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !removing) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving, removing]);

  const update = <K extends keyof EntryDraftInput>(key: K, value: EntryDraftInput[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const handleSave = async () => {
    const splitParagraphs = paragraphsText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const finalId =
      mode === 'create'
        ? draft.id.trim() || slugifyEntryId(draft.title || draft.shortTitle, draft.section)
        : draft.id;

    const prepared: EntryDraftInput = {
      ...draft,
      id: finalId,
      shortTitle: draft.shortTitle.trim() || draft.title.trim().slice(0, 80),
      paragraphs: splitParagraphs,
    };

    const validationError = validateEntryDraft(prepared);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await saveSiteEntry(prepared);
      onSaved({
        id: prepared.id,
        isCustom: prepared.isCustom,
        isOverridden: true,
        section: prepared.section,
        pageCode: prepared.pageCode.trim(),
        shortTitle: prepared.shortTitle.trim(),
        title: prepared.title.trim(),
        subtitle: prepared.subtitle.trim() || undefined,
        period: prepared.period.trim(),
        location: prepared.location.trim() || undefined,
        coordinates: prepared.coordinates.trim() || undefined,
        coordinatesUrl: prepared.coordinatesUrl.trim() || undefined,
        feastDay: prepared.feastDay.trim() || undefined,
        clergy: prepared.clergy.trim() || undefined,
        style: prepared.style.trim() || undefined,
        statusNote: prepared.statusNote.trim() || undefined,
        provenanceNote: prepared.provenanceNote.trim() || undefined,
        heroImageUrl: prepared.heroImageUrl.trim() || undefined,
        heroCaption: prepared.heroCaption.trim() || undefined,
        backupPdfUrl: prepared.backupPdfUrl.trim(),
        paragraphs: prepared.paragraphs,
        galleryImages: prepared.galleryImages.filter((g) => g.url.trim()),
        highlights: prepared.highlights
          .map((h) => ({
            heading: h.heading.trim(),
            items: h.items.map((i) => i.trim()).filter(Boolean),
          }))
          .filter((h) => h.heading && h.items.length > 0),
        serviceSchedule: prepared.serviceSchedule.filter(
          (r) => r.label.trim() && r.time.trim()
        ),
        timeline: prepared.timeline.filter((t) => t.year.trim() && t.text.trim()),
        sources: prepared.sources.filter((s) => s.label.trim() && s.url.trim()),
        tables: prepared.tables,
      });
      onClose();
    } catch (err) {
      setError('Не удалось сохранить статью. Проверьте подключение и права доступа.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveOrReset = async () => {
    if (!initialEntry) return;
    setRemoving(true);
    setError(null);
    try {
      await deleteSiteEntry(initialEntry.id);
      onDeletedOrReset(initialEntry.id, Boolean(initialEntry.isCustom));
      onClose();
    } catch (err) {
      setError('Не удалось выполнить удаление/сброс.');
      console.error(err);
    } finally {
      setRemoving(false);
    }
  };

  const tabs: { key: EditorTab; label: string }[] = [
    { key: 'main', label: 'Основное' },
    { key: 'text', label: 'Текст' },
    { key: 'facts', label: 'Факты и даты' },
    { key: 'media', label: 'Галерея и блоки' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'create' ? 'Создание статьи' : 'Редактирование статьи'}
      onClick={() => !saving && !removing && onClose()}
    >
      <div
        className="bg-[#F7F4EE] border-l border-[#1C1917]/15 w-full max-w-3xl h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1C1917]/12 bg-white flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-[#57534E]">
              {mode === 'create'
                ? 'Режим редактора · Новая статья'
                : `Режим редактора · ${draft.id}`}
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917] truncate">
              {mode === 'create'
                ? 'Добавить страницу в архив'
                : draft.title || 'Без названия'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть редактор"
            className="p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 bg-white border-b border-[#1C1917]/12 flex items-center gap-6 overflow-x-auto">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`py-3 text-xs font-medium whitespace-nowrap cursor-pointer border-b-2 transition-colors ${
                tab === item.key
                  ? 'border-[#1E3A8A] text-[#1E3A8A]'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
          {error && (
            <div className="bg-white border border-red-700/30 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {tab === 'main' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-[#57534E]">Раздел сайта</span>
                  <select
                    value={draft.section}
                    onChange={(e) =>
                      update('section', e.target.value as ExtendedSectionKey)
                    }
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  >
                    {EXTENDED_SECTION_METAS.map((sec) => (
                      <option key={sec.key} value={sec.key}>
                        {sec.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Код / номер</span>
                  <input
                    type="text"
                    value={draft.pageCode}
                    onChange={(e) => update('pageCode', e.target.value)}
                    placeholder="003 или NEW"
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 font-mono text-xs text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#57534E]">Полный заголовок *</span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => update('title', e.target.value)}
                  placeholder="Например: Костёл Святого Лаврентия в Ушачах"
                  className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">
                    Краткое название (для навигации) *
                  </span>
                  <input
                    type="text"
                    value={draft.shortTitle}
                    onChange={(e) => update('shortTitle', e.target.value)}
                    placeholder="Костёл Св. Лаврентия"
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Датировка / период *</span>
                  <input
                    type="text"
                    value={draft.period}
                    onChange={(e) => update('period', e.target.value)}
                    placeholder="1905–1913"
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#57534E]">Подзаголовок</span>
                <textarea
                  rows={2}
                  value={draft.subtitle}
                  onChange={(e) => update('subtitle', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                />
              </label>

              <div className="pt-3 border-t border-[#1C1917]/10 space-y-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">
                    Главное фото (путь /assets/... или ссылка https://...)
                  </span>
                  <input
                    type="text"
                    value={draft.heroImageUrl}
                    onChange={(e) => update('heroImageUrl', e.target.value)}
                    placeholder="/assets/pdf-images/003_0.jpg"
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 font-mono text-xs text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                {draft.heroImageUrl.trim() && (
                  <div className="aspect-[16/9] max-w-md w-full overflow-hidden bg-[#EFEAE1] border border-[#1C1917]/12">
                    <img
                      src={draft.heroImageUrl}
                      alt="Предпросмотр фото"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Подпись к главному фото</span>
                  <input
                    type="text"
                    value={draft.heroCaption}
                    onChange={(e) => update('heroCaption', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
              </div>

              <label className="block space-y-1.5 pt-2 border-t border-[#1C1917]/10">
                <span className="text-xs font-medium text-[#57534E]">
                  Ссылка на архивный документ (необязательно)
                </span>
                <input
                  type="text"
                  value={draft.backupPdfUrl}
                  onChange={(e) => update('backupPdfUrl', e.target.value)}
                  placeholder="https://... или /assets/..."
                  className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 font-mono text-xs text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                />
              </label>
            </div>
          )}

          {tab === 'text' && (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#57534E]">
                  Основной текст статьи (разделяйте абзацы пустой строкой)
                </span>
                <textarea
                  rows={16}
                  value={paragraphsText}
                  onChange={(e) => {
                    setParagraphsText(e.target.value);
                    setError(null);
                  }}
                  placeholder={'Первый абзац...\n\nВторой абзац...'}
                  className="w-full px-3.5 py-3 bg-white border border-[#1C1917]/15 text-[#1C1917] leading-relaxed focus:outline-none focus:border-[#1E3A8A]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#57534E]">
                  Примечание по источнику / разночтениям
                </span>
                <textarea
                  rows={3}
                  value={draft.provenanceNote}
                  onChange={(e) => update('provenanceNote', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                />
              </label>
            </div>
          )}

          {tab === 'facts' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Место / адрес</span>
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => update('location', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Архитектурный стиль</span>
                  <input
                    type="text"
                    value={draft.style}
                    onChange={(e) => update('style', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Престольный праздник</span>
                  <input
                    type="text"
                    value={draft.feastDay}
                    onChange={(e) => update('feastDay', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Священнослужитель</span>
                  <input
                    type="text"
                    value={draft.clergy}
                    onChange={(e) => update('clergy', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Координаты</span>
                  <input
                    type="text"
                    value={draft.coordinates}
                    onChange={(e) => update('coordinates', e.target.value)}
                    placeholder="55.1820, 28.6130"
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 font-mono text-xs text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#57534E]">Ссылка на карту (https://)</span>
                  <input
                    type="text"
                    value={draft.coordinatesUrl}
                    onChange={(e) => update('coordinatesUrl', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 font-mono text-xs text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#57534E]">Современный статус</span>
                <input
                  type="text"
                  value={draft.statusNote}
                  onChange={(e) => update('statusNote', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                />
              </label>

              {/* Timeline */}
              <div className="pt-4 border-t border-[#1C1917]/12 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#57534E]">
                    Хронология ({draft.timeline.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update('timeline', [...draft.timeline, { year: '', text: '' }])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить дату</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {draft.timeline.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.year}
                        onChange={(e) => {
                          const next = [...draft.timeline];
                          next[idx] = { ...next[idx], year: e.target.value };
                          update('timeline', next);
                        }}
                        placeholder="Год"
                        className="w-24 px-2.5 py-1.5 bg-white border border-[#1C1917]/15 font-mono text-xs"
                      />
                      <input
                        type="text"
                        value={row.text}
                        onChange={(e) => {
                          const next = [...draft.timeline];
                          next[idx] = { ...next[idx], text: e.target.value };
                          update('timeline', next);
                        }}
                        placeholder="Событие"
                        className="flex-1 px-2.5 py-1.5 bg-white border border-[#1C1917]/15 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'timeline',
                            draft.timeline.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Удалить дату"
                        className="p-1.5 text-[#57534E] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sources */}
              <div className="pt-4 border-t border-[#1C1917]/12 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#57534E]">
                    Источники ({draft.sources.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update('sources', [...draft.sources, { label: '', url: '' }])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить ссылку</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {draft.sources.map((src, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={src.label}
                        onChange={(e) => {
                          const next = [...draft.sources];
                          next[idx] = { ...next[idx], label: e.target.value };
                          update('sources', next);
                        }}
                        placeholder="Название источника"
                        className="w-1/2 px-2.5 py-1.5 bg-white border border-[#1C1917]/15 text-xs"
                      />
                      <input
                        type="text"
                        value={src.url}
                        onChange={(e) => {
                          const next = [...draft.sources];
                          next[idx] = { ...next[idx], url: e.target.value };
                          update('sources', next);
                        }}
                        placeholder="https://..."
                        className="flex-1 px-2.5 py-1.5 bg-white border border-[#1C1917]/15 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'sources',
                            draft.sources.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Удалить источник"
                        className="p-1.5 text-[#57534E] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'media' && (
            <div className="space-y-6">
              {/* Gallery */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#57534E]">
                    Дополнительные фотографии ({draft.galleryImages.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update('galleryImages', [
                        ...draft.galleryImages,
                        { url: '', caption: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить фото</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {draft.galleryImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#1C1917]/12 p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={img.url}
                          onChange={(e) => {
                            const next = [...draft.galleryImages];
                            next[idx] = { ...next[idx], url: e.target.value };
                            update('galleryImages', next);
                          }}
                          placeholder="/assets/... или https://..."
                          className="flex-1 px-2.5 py-1.5 border border-[#1C1917]/15 font-mono text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              'galleryImages',
                              draft.galleryImages.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label="Удалить фото"
                          className="p-1.5 text-[#57534E] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={img.caption}
                        onChange={(e) => {
                          const next = [...draft.galleryImages];
                          next[idx] = { ...next[idx], caption: e.target.value };
                          update('galleryImages', next);
                        }}
                        placeholder="Подпись к фотографии"
                        className="w-full px-2.5 py-1.5 border border-[#1C1917]/15 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Service Schedule */}
              <div className="pt-4 border-t border-[#1C1917]/12 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#57534E]">
                    Расписание богослужений ({draft.serviceSchedule.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update('serviceSchedule', [
                        ...draft.serviceSchedule,
                        { label: '', time: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить строку</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {draft.serviceSchedule.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) => {
                          const next = [...draft.serviceSchedule];
                          next[idx] = { ...next[idx], label: e.target.value };
                          update('serviceSchedule', next);
                        }}
                        placeholder="День недели"
                        className="flex-1 px-2.5 py-1.5 bg-white border border-[#1C1917]/15 text-xs"
                      />
                      <input
                        type="text"
                        value={row.time}
                        onChange={(e) => {
                          const next = [...draft.serviceSchedule];
                          next[idx] = { ...next[idx], time: e.target.value };
                          update('serviceSchedule', next);
                        }}
                        placeholder="18:00"
                        className="w-28 px-2.5 py-1.5 bg-white border border-[#1C1917]/15 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'serviceSchedule',
                            draft.serviceSchedule.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Удалить строку"
                        className="p-1.5 text-[#57534E] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Highlights */}
              <div className="pt-4 border-t border-[#1C1917]/12 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#57534E]">
                    Блоки списков ({draft.highlights.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      update('highlights', [
                        ...draft.highlights,
                        { heading: '', items: [''] },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить блок</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {draft.highlights.map((group, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#1C1917]/12 p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={group.heading}
                          onChange={(e) => {
                            const next = [...draft.highlights];
                            next[idx] = { ...next[idx], heading: e.target.value };
                            update('highlights', next);
                          }}
                          placeholder="Заголовок блока"
                          className="flex-1 px-2.5 py-1.5 border border-[#1C1917]/15 text-xs font-medium"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              'highlights',
                              draft.highlights.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label="Удалить блок"
                          className="p-1.5 text-[#57534E] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={group.items.join('\n')}
                        onChange={(e) => {
                          const next = [...draft.highlights];
                          next[idx] = {
                            ...next[idx],
                            items: e.target.value.split('\n'),
                          };
                          update('highlights', next);
                        }}
                        placeholder="Каждый пункт с новой строки"
                        className="w-full px-2.5 py-1.5 border border-[#1C1917]/15 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#1C1917]/12 bg-white flex flex-wrap items-center justify-between gap-3">
          <div>
            {mode === 'edit' &&
              initialEntry &&
              (initialEntry.isCustom || (hasBuiltInOriginal && initialEntry.isOverridden)) &&
              (confirmRemove ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#57534E]">
                    {initialEntry.isCustom ? 'Удалить статью?' : 'Вернуть исходную версию?'}
                  </span>
                  <button
                    type="button"
                    disabled={removing}
                    onClick={handleRemoveOrReset}
                    className="px-2.5 py-1 bg-red-700 text-white cursor-pointer disabled:opacity-50"
                  >
                    {removing ? '...' : 'Подтвердить'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(false)}
                    className="px-2 py-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                  >
                    Отмена
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmRemove(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#57534E] hover:text-red-700 cursor-pointer"
                >
                  {initialEntry.isCustom ? (
                    <>
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Удалить статью</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Сбросить к исходной версии</span>
                    </>
                  )}
                </button>
              ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving || removing}
              className="px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || removing}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{saving ? 'Сохранение...' : mode === 'create' ? 'Опубликовать' : 'Сохранить'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
