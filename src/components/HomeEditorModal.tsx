import { useEffect, useState } from 'react';
import { RotateCcw, Save, X } from 'lucide-react';
import {
  DEFAULT_HOME_CONFIG,
  HomeConfigData,
  validateHomeConfigDraft,
} from '../lib/siteValidation';
import { resetHomeConfig, saveHomeConfig } from '../lib/siteStore';

interface HomeEditorModalProps {
  currentConfig: HomeConfigData;
  onClose: () => void;
  onSaved: (next: HomeConfigData) => void;
  onReset: () => void;
}

export function HomeEditorModal({
  currentConfig,
  onClose,
  onSaved,
  onReset,
}: HomeEditorModalProps) {
  const [draft, setDraft] = useState<HomeConfigData>({ ...currentConfig });
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !resetting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving, resetting]);

  const updateField = <K extends keyof HomeConfigData>(key: K, value: HomeConfigData[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setError(null);
  };

  const handleSave = async () => {
    const validationError = validateHomeConfigDraft(draft);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveHomeConfig(draft);
      onSaved({ ...draft, isOverridden: true });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? 'Не удалось сохранить изменения. Проверьте права доступа.' : 'Ошибка сохранения.'
      );
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    setError(null);
    try {
      await resetHomeConfig();
      onReset();
      onClose();
    } catch (err) {
      setError('Не удалось сбросить настройки главной страницы.');
      console.error(err);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Редактирование главной страницы"
      onClick={() => !saving && !resetting && onClose()}
    >
      <div
        className="bg-[#F7F4EE] border border-[#1C1917]/15 max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#1C1917]/12 flex items-center justify-between gap-4 bg-white">
          <div>
            <p className="text-[11px] font-mono text-[#57534E]">
              Режим редактора · Главная страница
            </p>
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              Обложка и заголовки
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="p-1.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-sm">
          {error && (
            <div className="bg-white border border-red-700/30 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#57534E]">Подпись над названием</span>
            <input
              type="text"
              value={draft.eyebrow}
              onChange={(e) => updateField('eyebrow', e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#57534E]">Главный заголовок</span>
              <input
                type="text"
                value={draft.heroTitle}
                onChange={(e) => updateField('heroTitle', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#57534E]">Текст кнопки на обложке</span>
              <input
                type="text"
                value={draft.ctaLabel}
                onChange={(e) => updateField('ctaLabel', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#57534E]">Краткое описание под заголовком</span>
            <textarea
              rows={3}
              value={draft.heroDescription}
              onChange={(e) => updateField('heroDescription', e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#57534E]">
              Фоновое фото (путь /assets/... или https://...)
            </span>
            <input
              type="text"
              value={draft.heroImageUrl}
              onChange={(e) => updateField('heroImageUrl', e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] font-mono text-xs focus:outline-none focus:border-[#1E3A8A]"
            />
          </label>

          {draft.heroImageUrl.trim() && (
            <div className="aspect-[21/9] w-full overflow-hidden bg-[#EFEAE1] border border-[#1C1917]/12">
              <img
                src={draft.heroImageUrl}
                alt="Предпросмотр обложки"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#1C1917]/10">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#57534E]">Подпись над разделами</span>
              <input
                type="text"
                value={draft.sectionsEyebrow}
                onChange={(e) => updateField('sectionsEyebrow', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#57534E]">Заголовок раздела плиток</span>
              <input
                type="text"
                value={draft.sectionsHeading}
                onChange={(e) => updateField('sectionsHeading', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#57534E]">Подпись над очерком истории</span>
              <input
                type="text"
                value={draft.historySectionEyebrow}
                onChange={(e) => updateField('historySectionEyebrow', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#57534E]">Подпись внизу сайта</span>
              <input
                type="text"
                value={draft.footerLabel}
                onChange={(e) => updateField('footerLabel', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#1C1917]/15 text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
              />
            </label>
          </div>

          <p className="text-[11px] text-[#57534E]">
            Чтобы отредактировать сам текст исторического очерка и даты, нажмите «Редактировать очерк»
            в блоке истории на главной странице.
          </p>
        </div>

        <div className="px-6 py-4 border-t border-[#1C1917]/12 bg-white flex flex-wrap items-center justify-between gap-3">
          <div>
            {currentConfig.isOverridden ? (
              confirmReset ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#57534E]">Сбросить к исходному виду?</span>
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={handleReset}
                    className="px-2.5 py-1 bg-red-700 text-white cursor-pointer disabled:opacity-50"
                  >
                    {resetting ? 'Сброс...' : 'Да, сбросить'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                  >
                    Отмена
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Вернуть исходную обложку</span>
                </button>
              )
            ) : (
              <span className="text-xs text-[#57534E]">
                Сейчас показан базовый вариант из PDF
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving || resetting}
              className="px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || resetting}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{saving ? 'Сохранение...' : 'Сохранить'}</span>
            </button>
          </div>
        </div>

        {/* Keep default config referenced for clarity */}
        <span className="sr-only">{DEFAULT_HOME_CONFIG.heroTitle}</span>
      </div>
    </div>
  );
}
