import {
  EncyclopediaEntry,
  EncyclopediaHighlightGroup,
  EncyclopediaImage,
  EncyclopediaSectionKey,
  EncyclopediaTable,
  HOME_HERO_IMAGE,
  SITE_SECTIONS,
} from '../data/siteEncyclopediaData';
import { SourceLink } from '../data/monographsData';

export type ExtendedSectionKey =
  | EncyclopediaSectionKey
  | 'old-photos'
  | 'streets';

export interface EditableSiteEntry extends Omit<EncyclopediaEntry, 'section'> {
  section: ExtendedSectionKey;
  heroCompareImageUrl?: string;
  heroBeforeLabel?: string;
  heroAfterLabel?: string;
  driveFolderUrl?: string;
  isCustom?: boolean;
  isOverridden?: boolean;
  authorUid?: string;
}

export interface HomeConfigData {
  eyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroImageUrl: string;
  ctaLabel: string;
  sectionsEyebrow: string;
  sectionsHeading: string;
  historySectionEyebrow: string;
  footerLabel: string;
  isOverridden?: boolean;
}

export const DEFAULT_HOME_CONFIG: HomeConfigData = {
  eyebrow: 'Ушачи и Ушачский район · Витебская область',
  heroTitle: 'Память',
  heroDescription:
    'Исторический архив г.п. Ушачи и Ушачского района: храмы, архитектура, каменные кресты, документы и страницы памяти.',
  heroImageUrl: HOME_HERO_IMAGE,
  ctaLabel: 'Перейти к разделам',
  sectionsEyebrow: '01. Разделы сайта',
  sectionsHeading: 'Материалы архива',
  historySectionEyebrow: '02. История края',
  footerLabel: 'Память · Исторический архив Ушачей',
  isOverridden: false,
};

export interface ExtendedSectionMeta {
  key: ExtendedSectionKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const EXTENDED_SECTION_METAS: ExtendedSectionMeta[] = [
  ...SITE_SECTIONS.map((s) => ({
    key: s.key as ExtendedSectionKey,
    label: s.label,
    shortLabel: s.shortLabel,
    description: s.description,
  })),
  {
    key: 'old-photos',
    label: 'Старые фото',
    shortLabel: 'Старые фото',
    description:
      'Архивные фотографии Ушачей и окрестностей. Вы можете добавлять сюда снимки и описания в режиме редактора.',
  },
  {
    key: 'streets',
    label: 'Имена в памяти улиц',
    shortLabel: 'Улицы',
    description:
      'Истории людей, в честь которых названы улицы Ушачей и Ушачского района. Добавляйте статьи прямо в режиме редактора.',
  },
];

// Validation limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  id: 128,
  eyebrow: 200,
  heroTitle: 120,
  heroDescription: 600,
  assetUrl: 1000,
  ctaLabel: 80,
  sectionsEyebrow: 120,
  sectionsHeading: 120,
  historySectionEyebrow: 120,
  footerLabel: 160,
  pageCode: 40,
  shortTitle: 160,
  title: 300,
  subtitle: 500,
  period: 160,
  location: 300,
  coordinates: 120,
  feastDay: 200,
  clergy: 400,
  style: 240,
  statusNote: 500,
  provenanceNote: 1000,
  heroCaption: 500,
  heroCompareLabel: 60,
  paragraph: 8000,
  maxParagraphs: 80,
  maxGallery: 100,
  maxHighlights: 12,
  maxSchedule: 20,
  maxTimeline: 40,
  maxSources: 40,
  maxTables: 10,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const RELATIVE_URL_PATTERN = /^\/[a-zA-Z0-9_\-./%]+$/;
const HTTPS_URL_PATTERN = /^https:\/\/[^\s]+$/;

export function isValidAssetUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.length > FIELD_LIMITS.assetUrl) return false;
  return RELATIVE_URL_PATTERN.test(trimmed) || HTTPS_URL_PATTERN.test(trimmed);
}

const CYRILLIC_MAP: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'yo',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
};

export function slugifyEntryId(title: string, section: ExtendedSectionKey): string {
  const translit = title
    .toLowerCase()
    .split('')
    .map((ch) => CYRILLIC_MAP[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const stamp = Date.now().toString(36).slice(-5);
  const base = `${section}-${translit || 'page'}-${stamp}`;
  return base.slice(0, FIELD_LIMITS.id);
}

export function validateHomeConfigDraft(draft: HomeConfigData): string | null {
  if (!draft.eyebrow.trim() || draft.eyebrow.trim().length > FIELD_LIMITS.eyebrow) {
    return `Подзаголовок над названием должен быть от 1 до ${FIELD_LIMITS.eyebrow} символов.`;
  }
  if (!draft.heroTitle.trim() || draft.heroTitle.trim().length > FIELD_LIMITS.heroTitle) {
    return `Главный заголовок должен быть от 1 до ${FIELD_LIMITS.heroTitle} символов.`;
  }
  if (draft.heroDescription.trim().length > FIELD_LIMITS.heroDescription) {
    return `Описание на обложке должно быть не длиннее ${FIELD_LIMITS.heroDescription} символов.`;
  }
  if (!draft.heroImageUrl.trim() || !isValidAssetUrl(draft.heroImageUrl)) {
    return 'Ссылка на фоновое фото должна начинаться с / или https://.';
  }
  if (!draft.ctaLabel.trim() || draft.ctaLabel.trim().length > FIELD_LIMITS.ctaLabel) {
    return `Текст кнопки должен быть от 1 до ${FIELD_LIMITS.ctaLabel} символов.`;
  }
  if (draft.sectionsEyebrow.trim().length > FIELD_LIMITS.sectionsEyebrow) {
    return `Надпись над разделом слишком длинная (макс. ${FIELD_LIMITS.sectionsEyebrow}).`;
  }
  if (
    !draft.sectionsHeading.trim() ||
    draft.sectionsHeading.trim().length > FIELD_LIMITS.sectionsHeading
  ) {
    return `Заголовок разделов должен быть от 1 до ${FIELD_LIMITS.sectionsHeading} символов.`;
  }
  if (draft.historySectionEyebrow.trim().length > FIELD_LIMITS.historySectionEyebrow) {
    return `Надпись над историей слишком длинная (макс. ${FIELD_LIMITS.historySectionEyebrow}).`;
  }
  if (!draft.footerLabel.trim() || draft.footerLabel.trim().length > FIELD_LIMITS.footerLabel) {
    return `Подпись внизу сайта должна быть от 1 до ${FIELD_LIMITS.footerLabel} символов.`;
  }
  return null;
}

export interface EntryDraftInput {
  id: string;
  isCustom: boolean;
  section: ExtendedSectionKey;
  pageCode: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  period: string;
  location: string;
  coordinates: string;
  coordinatesUrl: string;
  feastDay: string;
  clergy: string;
  style: string;
  statusNote: string;
  provenanceNote: string;
  heroImageUrl: string;
  heroCaption: string;
  heroCompareImageUrl: string;
  heroBeforeLabel: string;
  heroAfterLabel: string;
  backupPdfUrl: string;
  driveFolderUrl: string;
  paragraphs: string[];
  galleryImages: EncyclopediaImage[];
  highlights: EncyclopediaHighlightGroup[];
  serviceSchedule: { label: string; time: string }[];
  timeline: { year: string; text: string }[];
  sources: SourceLink[];
  tables: EncyclopediaTable[];
}

export function validateEntryDraft(draft: EntryDraftInput): string | null {
  if (!ID_PATTERN.test(draft.id) || draft.id.length > FIELD_LIMITS.id) {
    return 'Некорректный идентификатор статьи (разрешены латиница, цифры, дефис и _).';
  }
  if (!draft.title.trim() || draft.title.trim().length > FIELD_LIMITS.title) {
    return `Заголовок статьи обязателен (до ${FIELD_LIMITS.title} символов).`;
  }
  if (
    !draft.shortTitle.trim() ||
    draft.shortTitle.trim().length > FIELD_LIMITS.shortTitle
  ) {
    return `Краткое название обязательно (до ${FIELD_LIMITS.shortTitle} символов).`;
  }
  if (!draft.pageCode.trim() || draft.pageCode.trim().length > FIELD_LIMITS.pageCode) {
    return `Код страницы обязателен (до ${FIELD_LIMITS.pageCode} символов).`;
  }
  if (!draft.period.trim() || draft.period.trim().length > FIELD_LIMITS.period) {
    return `Датировка обязательна (до ${FIELD_LIMITS.period} символов).`;
  }
  if (draft.subtitle.length > FIELD_LIMITS.subtitle) {
    return `Подзаголовок слишком длинный (макс. ${FIELD_LIMITS.subtitle} символов).`;
  }
  if (draft.heroImageUrl.trim() && !isValidAssetUrl(draft.heroImageUrl)) {
    return 'Ссылка на главное фото должна начинаться с / или https://.';
  }
  if (draft.heroCompareImageUrl.trim() && !isValidAssetUrl(draft.heroCompareImageUrl)) {
    return 'Ссылка на фото для сравнения должна начинаться с / или https://.';
  }
  if (draft.heroBeforeLabel.length > FIELD_LIMITS.heroCompareLabel) {
    return `Подпись «Было» слишком длинная (макс. ${FIELD_LIMITS.heroCompareLabel} символов).`;
  }
  if (draft.heroAfterLabel.length > FIELD_LIMITS.heroCompareLabel) {
    return `Подпись «Стало» слишком длинная (макс. ${FIELD_LIMITS.heroCompareLabel} символов).`;
  }
  if (draft.coordinatesUrl.trim() && !isValidAssetUrl(draft.coordinatesUrl)) {
    return 'Ссылка на карту должна начинаться с / или https://.';
  }
  if (draft.backupPdfUrl.trim() && !isValidAssetUrl(draft.backupPdfUrl)) {
    return 'Ссылка на документ должна начинаться с / или https://.';
  }
  if (draft.driveFolderUrl.trim() && !isValidAssetUrl(draft.driveFolderUrl)) {
    return 'Ссылка на папку Google Диска должна начинаться с https://.';
  }
  if (draft.paragraphs.length > FIELD_LIMITS.maxParagraphs) {
    return `Максимум ${FIELD_LIMITS.maxParagraphs} абзацев в одной статье.`;
  }
  if (draft.paragraphs.some((p) => p.length > FIELD_LIMITS.paragraph)) {
    return `Один из абзацев превышает ${FIELD_LIMITS.paragraph} символов.`;
  }
  if (draft.galleryImages.length > FIELD_LIMITS.maxGallery) {
    return `Максимум ${FIELD_LIMITS.maxGallery} дополнительных фото.`;
  }
  if (draft.galleryImages.some((g) => g.url.trim() && !isValidAssetUrl(g.url))) {
    return 'Все ссылки в галерее должны начинаться с / или https://.';
  }
  if (draft.sources.some((s) => s.url.trim() && !isValidAssetUrl(s.url))) {
    return 'Все ссылки на источники должны начинаться с / или https://.';
  }
  if (draft.highlights.length > FIELD_LIMITS.maxHighlights) {
    return `Максимум ${FIELD_LIMITS.maxHighlights} блоков фактов.`;
  }
  if (draft.timeline.length > FIELD_LIMITS.maxTimeline) {
    return `Максимум ${FIELD_LIMITS.maxTimeline} дат в хронологии.`;
  }
  if (draft.sources.length > FIELD_LIMITS.maxSources) {
    return `Максимум ${FIELD_LIMITS.maxSources} источников.`;
  }
  if (draft.serviceSchedule.length > FIELD_LIMITS.maxSchedule) {
    return `Максимум ${FIELD_LIMITS.maxSchedule} строк расписания.`;
  }
  if (draft.tables.length > FIELD_LIMITS.maxTables) {
    return `Максимум ${FIELD_LIMITS.maxTables} таблиц.`;
  }
  return null;
}
