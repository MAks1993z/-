import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_HOME_CONFIG,
  EditableSiteEntry,
  EntryDraftInput,
  ExtendedSectionKey,
  HomeConfigData,
} from './siteValidation';

export interface PublicSiteOverlay {
  homeConfig: HomeConfigData | null;
  entryOverrides: Record<string, EditableSiteEntry>;
}

function stripLegacyPdfPhrase(text: string): string {
  let cleaned = text.trim();
  const leadMatch = cleaned.match(
    /^(?:главное фото|фото|снимок|иллюстрация|изображение)\s+со\s+страницы\s+pdf\s*[\d–-]+[:\s—–-]+(.+)$/i
  );
  if (leadMatch && leadMatch[1]) {
    const rest = leadMatch[1].trim();
    cleaned = rest.charAt(0).toUpperCase() + rest.slice(1);
  }
  cleaned = cleaned
    .replace(/\s*\((?:pdf|PDF)\s*[\d–-]*\)/g, '')
    .replace(/\s*(?:со\s+страницы|из\s+файла|из)\s+pdf\s*[\d–-]+/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned;
}

export async function loadPublicSiteOverlay(): Promise<PublicSiteOverlay> {
  let homeConfig: HomeConfigData | null = null;
  const entryOverrides: Record<string, EditableSiteEntry> = {};

  try {
    const homeSnap = await getDoc(doc(db, 'siteConfig', 'home'));
    if (homeSnap.exists()) {
      const data = homeSnap.data();
      const rawDescription =
        typeof data.heroDescription === 'string'
          ? data.heroDescription
          : DEFAULT_HOME_CONFIG.heroDescription;
      const rawFooter =
        typeof data.footerLabel === 'string'
          ? data.footerLabel
          : DEFAULT_HOME_CONFIG.footerLabel;
      homeConfig = {
        eyebrow: typeof data.eyebrow === 'string' ? data.eyebrow : DEFAULT_HOME_CONFIG.eyebrow,
        heroTitle:
          typeof data.heroTitle === 'string' ? data.heroTitle : DEFAULT_HOME_CONFIG.heroTitle,
        heroDescription: /pdf|резервн/i.test(rawDescription)
          ? DEFAULT_HOME_CONFIG.heroDescription
          : rawDescription,
        heroImageUrl:
          typeof data.heroImageUrl === 'string'
            ? data.heroImageUrl
            : DEFAULT_HOME_CONFIG.heroImageUrl,
        ctaLabel: typeof data.ctaLabel === 'string' ? data.ctaLabel : DEFAULT_HOME_CONFIG.ctaLabel,
        sectionsEyebrow:
          typeof data.sectionsEyebrow === 'string'
            ? data.sectionsEyebrow
            : DEFAULT_HOME_CONFIG.sectionsEyebrow,
        sectionsHeading:
          typeof data.sectionsHeading === 'string'
            ? data.sectionsHeading
            : DEFAULT_HOME_CONFIG.sectionsHeading,
        historySectionEyebrow:
          typeof data.historySectionEyebrow === 'string'
            ? data.historySectionEyebrow
            : DEFAULT_HOME_CONFIG.historySectionEyebrow,
        footerLabel: /pdf|резервн/i.test(rawFooter)
          ? DEFAULT_HOME_CONFIG.footerLabel
          : rawFooter,
        isOverridden: true,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteConfig/home');
  }

  try {
    const q = query(
      collection(db, 'siteEntries'),
      where('isPublic', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const cleanedCaption =
        typeof data.heroCaption === 'string' && data.heroCaption
          ? stripLegacyPdfPhrase(data.heroCaption)
          : undefined;
      const cleanedGallery = Array.isArray(data.galleryImages)
        ? data.galleryImages.map((item) => ({
            url: typeof item?.url === 'string' ? item.url : '',
            caption:
              typeof item?.caption === 'string'
                ? stripLegacyPdfPhrase(item.caption)
                : '',
          }))
        : [];
      entryOverrides[docSnap.id] = {
        id: docSnap.id,
        section: data.section as ExtendedSectionKey,
        pageCode: String(data.pageCode ?? ''),
        shortTitle: String(data.shortTitle ?? ''),
        title: String(data.title ?? ''),
        subtitle: typeof data.subtitle === 'string' && data.subtitle ? data.subtitle : undefined,
        period: String(data.period ?? ''),
        location: typeof data.location === 'string' && data.location ? data.location : undefined,
        coordinates:
          typeof data.coordinates === 'string' && data.coordinates ? data.coordinates : undefined,
        coordinatesUrl:
          typeof data.coordinatesUrl === 'string' && data.coordinatesUrl
            ? data.coordinatesUrl
            : undefined,
        feastDay: typeof data.feastDay === 'string' && data.feastDay ? data.feastDay : undefined,
        clergy: typeof data.clergy === 'string' && data.clergy ? data.clergy : undefined,
        style: typeof data.style === 'string' && data.style ? data.style : undefined,
        statusNote:
          typeof data.statusNote === 'string' && data.statusNote ? data.statusNote : undefined,
        provenanceNote:
          typeof data.provenanceNote === 'string' &&
          data.provenanceNote &&
          !/pdf|резервн/i.test(data.provenanceNote)
            ? data.provenanceNote
            : undefined,
        heroImageUrl:
          typeof data.heroImageUrl === 'string' && data.heroImageUrl
            ? data.heroImageUrl
            : undefined,
        heroCaption: cleanedCaption || undefined,
        heroCompareImageUrl:
          typeof data.heroCompareImageUrl === 'string'
            ? data.heroCompareImageUrl
            : undefined,
        heroBeforeLabel:
          typeof data.heroBeforeLabel === 'string'
            ? data.heroBeforeLabel
            : undefined,
        heroAfterLabel:
          typeof data.heroAfterLabel === 'string'
            ? data.heroAfterLabel
            : undefined,
        backupPdfUrl: typeof data.backupPdfUrl === 'string' ? data.backupPdfUrl : '',
        driveFolderUrl:
          typeof data.driveFolderUrl === 'string' && data.driveFolderUrl
            ? data.driveFolderUrl
            : undefined,
        paragraphs: Array.isArray(data.paragraphs) ? data.paragraphs : [],
        galleryImages: cleanedGallery,
        highlights: Array.isArray(data.highlights) ? data.highlights : [],
        serviceSchedule: Array.isArray(data.serviceSchedule) ? data.serviceSchedule : [],
        timeline: Array.isArray(data.timeline) ? data.timeline : [],
        sources: Array.isArray(data.sources) ? data.sources : [],
        tables: Array.isArray(data.tables) ? data.tables : [],
        isCustom: Boolean(data.isCustom),
        isOverridden: true,
        authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'siteEntries');
  }

  return { homeConfig, entryOverrides };
}

export async function saveHomeConfig(config: HomeConfigData): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Требуется вход в аккаунт владельца.');
  }
  const ref = doc(db, 'siteConfig', 'home');
  const path = 'siteConfig/home';

  const basePayload = {
    eyebrow: config.eyebrow.trim(),
    heroTitle: config.heroTitle.trim(),
    heroDescription: config.heroDescription.trim(),
    heroImageUrl: config.heroImageUrl.trim(),
    ctaLabel: config.ctaLabel.trim(),
    sectionsEyebrow: config.sectionsEyebrow.trim(),
    sectionsHeading: config.sectionsHeading.trim(),
    historySectionEyebrow: config.historySectionEyebrow.trim(),
    footerLabel: config.footerLabel.trim(),
    updatedByUid: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, basePayload);
    } else {
      await setDoc(ref, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetHomeConfig(): Promise<void> {
  const path = 'siteConfig/home';
  try {
    await deleteDoc(doc(db, 'siteConfig', 'home'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteEntry(draft: EntryDraftInput): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Требуется вход в аккаунт владельца.');
  }
  const ref = doc(db, 'siteEntries', draft.id);
  const path = `siteEntries/${draft.id}`;

  const cleanContent = {
    section: draft.section,
    pageCode: draft.pageCode.trim(),
    shortTitle: draft.shortTitle.trim(),
    title: draft.title.trim(),
    subtitle: draft.subtitle.trim(),
    period: draft.period.trim(),
    location: draft.location.trim(),
    coordinates: draft.coordinates.trim(),
    coordinatesUrl: draft.coordinatesUrl.trim(),
    feastDay: draft.feastDay.trim(),
    clergy: draft.clergy.trim(),
    style: draft.style.trim(),
    statusNote: draft.statusNote.trim(),
    provenanceNote: draft.provenanceNote.trim(),
    heroImageUrl: draft.heroImageUrl.trim(),
    heroCaption: draft.heroCaption.trim(),
    heroCompareImageUrl: draft.heroCompareImageUrl.trim(),
    heroBeforeLabel: draft.heroBeforeLabel.trim(),
    heroAfterLabel: draft.heroAfterLabel.trim(),
    backupPdfUrl: draft.backupPdfUrl.trim(),
    driveFolderUrl: draft.driveFolderUrl.trim(),
    paragraphs: draft.paragraphs.map((p) => p.trim()).filter(Boolean),
    galleryImages: draft.galleryImages
      .map((img) => ({
        url: img.url.trim(),
        caption: img.caption.trim(),
      }))
      .filter((img) => img.url),
    highlights: draft.highlights
      .map((g) => ({
        heading: g.heading.trim(),
        items: g.items.map((item) => item.trim()).filter(Boolean),
      }))
      .filter((g) => g.heading && g.items.length > 0),
    serviceSchedule: draft.serviceSchedule
      .map((row) => ({ label: row.label.trim(), time: row.time.trim() }))
      .filter((row) => row.label && row.time),
    timeline: draft.timeline
      .map((row) => ({ year: row.year.trim(), text: row.text.trim() }))
      .filter((row) => row.year && row.text),
    sources: draft.sources
      .map((src) => ({ label: src.label.trim(), url: src.url.trim() }))
      .filter((src) => src.label && src.url),
    tables: draft.tables,
    updatedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, cleanContent);
    } else {
      await setDoc(ref, {
        id: draft.id,
        isCustom: draft.isCustom,
        isPublic: true,
        ...cleanContent,
        authorUid: uid,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSiteEntry(entryId: string): Promise<void> {
  const path = `siteEntries/${entryId}`;
  try {
    await deleteDoc(doc(db, 'siteEntries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
