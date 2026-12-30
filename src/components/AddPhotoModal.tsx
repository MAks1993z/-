import { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { ArchiveCategory, ArchivePhoto, TonePreset } from '../types/archive';

interface AddPhotoModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (photo: ArchivePhoto) => string | null;
  nextIndex: number;
}

const CATEGORY_OPTIONS: { value: ArchiveCategory; label: string }[] = [
  { value: 'church', label: 'Доминиканский костёл' },
  { value: 'streets', label: 'Улицы и застройка' },
  { value: 'events', label: 'События и жители' },
  { value: 'modern', label: 'Современный ориентир' },
];

export function AddPhotoModal({ open, onClose, onAdd, nextIndex }: AddPhotoModalProps) {
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ArchiveCategory>('streets');
  const [description, setDescription] = useState('');
  const [tonePreset, setTonePreset] = useState<TonePreset>('none');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [fileError, setFileError] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const resetAndClose = () => {
    setTitle('');
    setYear('');
    setLocation('');
    setCategory('streets');
    setDescription('');
    setTonePreset('none');
    setPreviewUrl('');
    setFileError('');
    onClose();
  };

  const processFile = (file: File) => {
    setFileError('');
    if (!file.type.startsWith('image/')) {
      setFileError('Пожалуйста, выберите файл изображения (JPG, PNG или WebP).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFileError('Файл больше 4 МБ. Сожмите снимок перед загрузкой в локальный каталог.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setFileError('Не удалось прочитать файл. Попробуйте другой снимок.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setFileError('Загрузите старую фотографию перед сохранением.');
      return;
    }
    if (!title.trim()) {
      setFileError('Укажите название снимка.');
      return;
    }

    const categoryMeta =
      CATEGORY_OPTIONS.find((item) => item.value === category) ?? CATEGORY_OPTIONS[1];
    const parsedYear = parseInt(year.replace(/\D/g, '').slice(0, 4), 10);
    const paddedIndex = String(nextIndex).padStart(2, '0');

    const newPhoto: ArchivePhoto = {
      id: `user-${Date.now()}`,
      accession: `USH-NEW-${paddedIndex}`,
      title: title.trim(),
      shortTitle: title.trim().length > 26 ? `${title.trim().slice(0, 24)}…` : title.trim(),
      year: year.trim() || 'Дата уточняется',
      sortYear: Number.isFinite(parsedYear) ? parsedYear : 1950,
      location: location.trim() || 'г.п. Ушачи',
      category,
      categoryLabel: categoryMeta.label,
      status: 'pending',
      originalUrl: previewUrl,
      aspectClass: 'aspect-[3/2]',
      sourceType: 'Добавлено пользователем в архив',
      restorationNote: 'Готово к следующей партии реконструкции.',
      description:
        description.trim() || 'Архивный снимок г.п. Ушачи, добавленный в личный каталог коллекции.',
      userAdded: true,
      tonePreset,
    };

    const saveError = onAdd(newPhoto);
    if (saveError) {
      setFileError(saveError);
      return;
    }
    resetAndClose();
  };

  const toneClass =
    tonePreset === 'sepia'
      ? 'sepia-[0.72] contrast-[1.08]'
      : tonePreset === 'mono'
        ? 'grayscale contrast-[1.12]'
        : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-photo-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="bg-[#F7F4EE] text-[#1C1917] w-full max-w-xl max-h-[92vh] overflow-y-auto border border-[#1C1917]/15 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1C1917]/10">
          <div>
            <p className="text-xs font-mono text-[#57534E] tabular-nums">
              Карточка № USH-NEW-{String(nextIndex).padStart(2, '0')}
            </p>
            <h2 id="add-photo-title" className="font-serif text-2xl font-semibold leading-tight">
              Добавить снимок в архив
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-2 text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer"
            aria-label="Закрыть форму"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative border border-dashed transition-colors cursor-pointer flex flex-col items-center justify-center p-6 text-center ${
              isDragOver
                ? 'border-[#1E3A8A] bg-[#1E3A8A]/5'
                : 'border-[#1C1917]/25 bg-[#EFEAE1]/70 hover:bg-[#EFEAE1]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
              }}
            />

            {previewUrl ? (
              <div className="w-full space-y-3">
                <img
                  src={previewUrl}
                  alt="Предпросмотр загруженного снимка"
                  className={`max-h-52 mx-auto object-contain shadow-sm ${toneClass}`}
                />
                <p className="text-xs text-[#57534E]">
                  Нажмите, чтобы заменить изображение
                </p>
              </div>
            ) : (
              <>
                <Upload className="w-6 h-6 text-[#57534E] mb-2" strokeWidth={1.5} />
                <p className="text-sm font-medium text-[#1C1917]">
                  Перетащите фото сюда или выберите файл
                </p>
                <p className="text-xs text-[#57534E] mt-1">
                  JPG, PNG или WebP до 4 МБ · сохраняется локально в браузере
                </p>
              </>
            )}
          </div>

          {previewUrl && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#57534E]">Тонировка предпросмотра</span>
              <div className="flex items-center gap-1 p-1 bg-[#EFEAE1] rounded-md">
                {(
                  [
                    { id: 'none', label: 'Оригинал' },
                    { id: 'sepia', label: 'Сепия' },
                    { id: 'mono', label: 'Ч/б' },
                  ] as { id: TonePreset; label: string }[]
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTonePreset(preset.id)}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      tonePreset === preset.id
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="block text-xs font-medium text-[#57534E] mb-1.5">
                Название снимка *
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Например: Мост через реку Ушача"
                className="w-full px-3.5 py-2.5 bg-white border border-[#1C1917]/20 text-sm text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#57534E] mb-1.5">Год или период</span>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="1938 или 1950-е"
                className="w-full px-3.5 py-2.5 bg-white border border-[#1C1917]/20 text-sm text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#57534E] mb-1.5">Раздел</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ArchiveCategory)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#1C1917]/20 text-sm text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="block text-xs font-medium text-[#57534E] mb-1.5">
                Улица или место съёмки
              </span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Улица Ленинская, Рыночная площадь..."
                className="w-full px-3.5 py-2.5 bg-white border border-[#1C1917]/20 text-sm text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="block text-xs font-medium text-[#57534E] mb-1.5">
                Примечания и источник
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Откуда найден снимок, что на нём изображено..."
                className="w-full px-3.5 py-2.5 bg-white border border-[#1C1917]/20 text-sm text-[#1C1917] focus:outline-none focus:border-[#1E3A8A] resize-none"
              />
            </label>
          </div>

          {fileError && (
            <p className="text-xs font-medium text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5">
              {fileError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#1C1917]/10">
            <button
              type="button"
              onClick={resetAndClose}
              className="px-4 py-2.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
            >
              Сохранить карточку
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
