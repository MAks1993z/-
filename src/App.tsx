import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import {
  EncyclopediaSectionKey,
  HOME_TILES,
  HomeTileItem,
  SITE_ENCYCLOPEDIA_ENTRIES,
} from './data/siteEncyclopediaData';
import { PdfArticleView } from './components/PdfArticleView';
import { HomeEditorModal } from './components/HomeEditorModal';
import { EntryEditorModal } from './components/EntryEditorModal';
import { auth, googleProvider, OWNER_EMAIL, testConnection } from './lib/firebase';
import { loadPublicSiteOverlay } from './lib/siteStore';
import {
  DEFAULT_HOME_CONFIG,
  EditableSiteEntry,
  EXTENDED_SECTION_METAS,
  ExtendedSectionKey,
  HomeConfigData,
} from './lib/siteValidation';

type AppRoute =
  | { view: 'home' }
  | { view: 'section'; section: ExtendedSectionKey }
  | { view: 'entry'; entryId: string };

const NAV_SECTIONS: ExtendedSectionKey[] = [
  'churches',
  'architecture',
  'crosses',
  'documents',
  'ghetto',
];

const ORIGINAL_SITE_URL =
  'https://sites.google.com/view/ushachi/%D0%B3%D0%BB%D0%B0%D0%B2%D0%BD%D0%B0%D1%8F-%D1%81%D1%82%D1%80%D0%B0%D0%BD%D0%B8%D1%86%D0%B0';

const TILE_SECTION_MAP: Record<string, ExtendedSectionKey> = {
  'tile-old-photos': 'old-photos',
  'tile-streets': 'streets',
};

const BUILTIN_ID_SET = new Set(SITE_ENCYCLOPEDIA_ENTRIES.map((e) => e.id));

export default function App() {
  const [route, setRoute] = useState<AppRoute>({ view: 'home' });
  const [pendingModal, setPendingModal] = useState<HomeTileItem | null>(null);

  // Public overlay loaded from Firestore (edits + newly added articles)
  const [homeConfig, setHomeConfig] = useState<HomeConfigData>(DEFAULT_HOME_CONFIG);
  const [entryOverrides, setEntryOverrides] = useState<Record<string, EditableSiteEntry>>({});

  // Firebase Auth owner state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Editor modals
  const [homeEditorOpen, setHomeEditorOpen] = useState(false);
  const [entryEditorState, setEntryEditorState] = useState<
    | { mode: 'create'; defaultSection: ExtendedSectionKey }
    | { mode: 'edit'; entry: EditableSiteEntry }
    | null
  >(null);

  const isOwner = Boolean(
    authReady &&
      user &&
      user.emailVerified &&
      user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    void testConnection();
    let cancelled = false;
    loadPublicSiteOverlay()
      .then((overlay) => {
        if (cancelled) return;
        if (overlay.homeConfig) {
          setHomeConfig(overlay.homeConfig);
        }
        setEntryOverrides(overlay.entryOverrides);
      })
      .catch((error) => {
        console.error('Could not load Firestore site overlay:', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allEntries = useMemo<EditableSiteEntry[]>(() => {
    const merged: EditableSiteEntry[] = SITE_ENCYCLOPEDIA_ENTRIES.map((base) => {
      const override = entryOverrides[base.id];
      if (override) {
        return {
          ...override,
          isCustom: false,
          isOverridden: true,
        };
      }
      return {
        ...base,
        isCustom: false,
        isOverridden: false,
      };
    });

    for (const [id, item] of Object.entries(entryOverrides)) {
      if (!BUILTIN_ID_SET.has(id)) {
        merged.push({
          ...item,
          isCustom: true,
          isOverridden: true,
        });
      }
    }

    return merged;
  }, [entryOverrides]);

  const historyEntry = useMemo(
    () =>
      allEntries.find((e) => e.id === 'history-ushachy') ?? allEntries[0],
    [allEntries]
  );

  const sectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of allEntries) {
      counts[e.section] = (counts[e.section] ?? 0) + 1;
    }
    return counts;
  }, [allEntries]);

  const activeSectionsCount = useMemo(() => {
    let total = 0;
    for (const meta of EXTENDED_SECTION_METAS) {
      if ((sectionCounts[meta.key] ?? 0) > 0) total += 1;
    }
    return total;
  }, [sectionCounts]);

  const navigateHome = () => {
    setRoute({ view: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateSection = (section: ExtendedSectionKey) => {
    if (section === 'ghetto' && (sectionCounts.ghetto ?? 0) <= 1) {
      setRoute({ view: 'entry', entryId: 'ghetto-035-ushachy' });
    } else if (section === 'history') {
      setRoute({ view: 'home' });
      window.setTimeout(() => {
        document.getElementById('history')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    } else {
      setRoute({ view: 'section', section });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateEntry = (entryId: string) => {
    setRoute({ view: 'entry', entryId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSectionMeta = useMemo(() => {
    if (route.view === 'section') {
      return EXTENDED_SECTION_METAS.find((s) => s.key === route.section) ?? null;
    }
    if (route.view === 'entry') {
      const e = allEntries.find((item) => item.id === route.entryId);
      if (!e) return null;
      return EXTENDED_SECTION_METAS.find((s) => s.key === e.section) ?? null;
    }
    return null;
  }, [route, allEntries]);

  const activeSectionEntries = useMemo(() => {
    if (!activeSectionMeta) return [];
    return allEntries.filter((item) => item.section === activeSectionMeta.key);
  }, [activeSectionMeta, allEntries]);

  const activeEntry = useMemo(() => {
    if (route.view !== 'entry') return null;
    return allEntries.find((item) => item.id === route.entryId) ?? null;
  }, [route, allEntries]);

  const activeEntryIdx = activeEntry
    ? activeSectionEntries.findIndex((e) => e.id === activeEntry.id)
    : -1;

  const prevEntry =
    activeEntryIdx > 0 ? activeSectionEntries[activeEntryIdx - 1] : undefined;
  const nextEntry =
    activeEntryIdx >= 0 && activeEntryIdx < activeSectionEntries.length - 1
      ? activeSectionEntries[activeEntryIdx + 1]
      : undefined;

  const handleTileClick = (tile: HomeTileItem) => {
    if (tile.directEntryId) {
      navigateEntry(tile.directEntryId);
      return;
    }
    if (tile.sectionKey) {
      navigateSection(tile.sectionKey);
      return;
    }
    const mappedSection = TILE_SECTION_MAP[tile.id];
    if (mappedSection && ((sectionCounts[mappedSection] ?? 0) > 0 || isOwner)) {
      navigateSection(mappedSection);
      return;
    }
    setPendingModal(tile);
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()) {
        showToast('Вы вошли в режим редактора.');
      } else {
        showToast('Этот аккаунт не имеет прав редактора сайта.');
      }
    } catch (error) {
      console.error('Sign-in failed:', error);
      showToast('Не удалось выполнить вход. Попробуйте ещё раз.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      showToast('Вы вышли из режима редактора.');
    } catch (error) {
      console.error('Sign-out failed:', error);
    } finally {
      setAuthBusy(false);
    }
  };

  const defaultCreateSection: ExtendedSectionKey =
    route.view === 'section'
      ? route.section
      : route.view === 'entry' && activeEntry
      ? activeEntry.section
      : 'churches';

  const getTileSubtitle = (tile: HomeTileItem): string => {
    const mappedSection = TILE_SECTION_MAP[tile.id];
    if (mappedSection && (sectionCounts[mappedSection] ?? 0) > 0) {
      return `Материалов: ${sectionCounts[mappedSection]}`;
    }
    if (tile.sectionKey && tile.sectionKey !== 'ghetto') {
      const count = sectionCounts[tile.sectionKey] ?? 0;
      const base = tile.subtitle.split('·')[1]?.trim();
      return base ? `${count} стр. · ${base}` : `${count} стр.`;
    }
    return tile.subtitle;
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1C1917] flex flex-col">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-[#F7F4EE]/95 backdrop-blur-sm border-b border-[#1C1917]/12">
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={navigateHome}
            className="font-serif text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#1C1917] hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {homeConfig.heroTitle}
          </button>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
            aria-label="Разделы сайта"
          >
            {NAV_SECTIONS.map((key) => {
              const meta = EXTENDED_SECTION_METAS.find((s) => s.key === key)!;
              const isCurrent =
                (route.view === 'section' && route.section === key) ||
                (route.view === 'entry' && activeEntry?.section === key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigateSection(key)}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent
                      ? 'text-[#1E3A8A] border-b border-[#1E3A8A] pb-0.5'
                      : 'hover:text-[#1C1917]'
                  }`}
                >
                  {meta.shortLabel}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => navigateSection('history')}
            className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            История Ушачей
          </button>
        </div>
      </header>

      {/* Owner-only quiet Editor Toolbar (hidden from public visitors) */}
      {isOwner && (
        <div className="bg-[#EFEAE1] border-b border-[#1C1917]/12">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-medium text-[#1C1917]">
              Режим редактора · все правки сохраняются для всех посетителей
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setHomeEditorOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#1C1917]/15 text-[#1C1917] hover:border-[#1E3A8A] hover:text-[#1E3A8A] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Главная</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setEntryEditorState({
                    mode: 'create',
                    defaultSection: defaultCreateSection,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Новая статья</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Выйти</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* ======================== HOME VIEW ======================== */}
        {route.view === 'home' && (
          <>
            {/* Editorial Full-Width Hero Banner */}
            <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 sm:pt-8">
              <div className="relative overflow-hidden bg-[#1C1917] border border-[#1C1917]/12 min-h-[300px] sm:min-h-[420px] flex items-end">
                <img
                  src={homeConfig.heroImageUrl}
                  alt="Костёл Святого Лаврентия и река Ушача"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/82 via-[#1C1917]/28 to-transparent" />
                <div className="relative z-10 w-full px-6 sm:px-10 py-8 sm:py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div>
                    <p className="text-xs font-medium tracking-wider text-white/80 mb-2">
                      {homeConfig.eyebrow}
                    </p>
                    <h1 className="font-serif text-[clamp(3rem,7vw,5.75rem)] font-semibold leading-[0.94] tracking-tight text-white">
                      {homeConfig.heroTitle}
                    </h1>
                    {homeConfig.heroDescription && (
                      <p className="mt-3 text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
                        {homeConfig.heroDescription}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => setHomeEditorOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium bg-[#1C1917]/75 hover:bg-[#1E3A8A] text-white border border-white/25 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Редактировать обложку</span>
                      </button>
                    )}
                    <a
                      href="#sections"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#F7F4EE] hover:bg-white text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
                    >
                      {homeConfig.ctaLabel}
                    </a>
                  </div>
                </div>
              </div>

              {/* Quiet 4-Column Metrics Strip */}
              <div className="mt-8 pb-8 border-b border-[#1C1917]/12 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                <div>
                  <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tabular-nums">
                    38
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Исходных PDF-страниц
                  </p>
                </div>
                <div>
                  <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tabular-nums">
                    {allEntries.length}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Статей на сайте
                  </p>
                </div>
                <div>
                  <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tabular-nums">
                    1552
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Год подтверждённого упоминания
                  </p>
                </div>
                <div>
                  <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tabular-nums">
                    {activeSectionsCount}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Заполненных разделов
                  </p>
                </div>
              </div>
            </section>

            {/* 7-Tile Navigation Grid */}
            <section
              id="sections"
              className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 scroll-mt-16"
            >
              <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  {homeConfig.sectionsEyebrow && (
                    <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                      {homeConfig.sectionsEyebrow}
                    </p>
                  )}
                  <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1C1917]">
                    {homeConfig.sectionsHeading}
                  </h2>
                </div>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() =>
                      setEntryEditorState({
                        mode: 'create',
                        defaultSection: 'churches',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить статью</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
                {HOME_TILES.map((tile) => {
                  const mappedSection = TILE_SECTION_MAP[tile.id];
                  const hasCustomContent =
                    Boolean(mappedSection && (sectionCounts[mappedSection] ?? 0) > 0);
                  const isPending = Boolean(tile.pendingNote && !hasCustomContent);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleTileClick(tile)}
                      className="group text-left flex flex-col cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEAE1] border border-[#1C1917]/10">
                        <img
                          src={tile.imageUrl}
                          alt={tile.title}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                            isPending ? 'opacity-80' : ''
                          }`}
                        />
                      </div>
                      <p className="mt-3 text-xs text-[#57534E] tabular-nums">
                        {getTileSubtitle(tile)}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917] group-hover:text-[#1E3A8A] transition-colors leading-snug">
                        {tile.title}
                      </h3>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Full Historical Essay */}
            <section
              id="history"
              className="border-t border-[#1C1917]/12 bg-[#EFEAE1]/55 py-16 sm:py-24 scroll-mt-16"
            >
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#1C1917]/12">
                  <div>
                    {homeConfig.historySectionEyebrow && (
                      <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                        {homeConfig.historySectionEyebrow}
                      </p>
                    )}
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1C1917]">
                      {historyEntry.title}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() =>
                          setEntryEditorState({ mode: 'edit', entry: historyEntry })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Редактировать очерк</span>
                      </button>
                    )}
                    {historyEntry.backupPdfUrl && (
                      <a
                        href={historyEntry.backupPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0"
                      >
                        <FileText className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Открыть PDF 001</span>
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                  <div className="lg:col-span-7 space-y-5">
                    {historyEntry.provenanceNote && (
                      <div className="bg-[#F7F4EE] border border-[#1C1917]/12 px-4 py-3 text-xs sm:text-sm text-[#1C1917]/90 leading-relaxed">
                        <span className="font-medium text-[#1C1917]">
                          Разночтение в источниках:{' '}
                        </span>
                        {historyEntry.provenanceNote}
                      </div>
                    )}

                    <div className="max-w-2xl space-y-4">
                      {historyEntry.paragraphs.map((paragraph, idx) => (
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

                    {historyEntry.highlights && historyEntry.highlights.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
                        {historyEntry.highlights.map((group) => (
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

                  {/* Chronology Margin Rail */}
                  <aside className="lg:col-span-5 lg:sticky lg:top-24">
                    <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                      Основные даты
                    </p>
                    <ol className="border-t border-[#1C1917]/12 divide-y divide-[#1C1917]/10 text-sm">
                      {historyEntry.timeline?.map((step) => (
                        <li key={step.year} className="py-3 flex gap-4">
                          <span className="font-mono text-xs text-[#1E3A8A] tabular-nums shrink-0 pt-0.5 w-20">
                            {step.year}
                          </span>
                          <span className="text-[#1C1917] leading-snug">
                            {step.text}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </aside>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ======================== SECTION GRID VIEW ======================== */}
        {route.view === 'section' && activeSectionMeta && (
          <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
            <button
              type="button"
              onClick={navigateHome}
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer mb-6"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              <span>На главную</span>
            </button>

            <div className="pb-8 border-b border-[#1C1917]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
                  Раздел · {activeSectionEntries.length} материалов
                </p>
                <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#1C1917]">
                  {activeSectionMeta.label}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-[#57534E] max-w-2xl leading-relaxed">
                  {activeSectionMeta.description}
                </p>
              </div>
              {isOwner && (
                <button
                  type="button"
                  onClick={() =>
                    setEntryEditorState({
                      mode: 'create',
                      defaultSection: activeSectionMeta.key,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Добавить в раздел</span>
                </button>
              )}
            </div>

            {activeSectionMeta.key === 'churches' && (
              <p className="mt-6 text-xs text-[#57534E]">
                Все карточки и фотографии приведены строго по индивидуальным PDF
                (003–013). В сводной странице PDF 036 подписи части миниатюр были
                сдвинуты.
              </p>
            )}

            {activeSectionEntries.length === 0 ? (
              <div className="mt-10 bg-white border border-[#1C1917]/12 p-10 text-center max-w-lg">
                <p className="font-serif text-2xl font-semibold text-[#1C1917]">
                  Раздел пока пуст
                </p>
                <p className="mt-2 text-sm text-[#57534E]">
                  {isOwner
                    ? 'Нажмите кнопку ниже, чтобы добавить первую статью или фотографию.'
                    : 'Материалы для этого раздела ещё готовятся к публикации.'}
                </p>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() =>
                      setEntryEditorState({
                        mode: 'create',
                        defaultSection: activeSectionMeta.key,
                      })
                    }
                    className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить первую статью</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {activeSectionEntries.map((entry) => (
                  <article key={entry.id} className="group flex flex-col">
                    <button
                      type="button"
                      onClick={() => navigateEntry(entry.id)}
                      className="block w-full text-left cursor-pointer"
                    >
                      {entry.heroImageUrl ? (
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEAE1] border border-[#1C1917]/10">
                          <img
                            src={entry.heroImageUrl}
                            alt={entry.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                      ) : (
                        <div className="aspect-[4/3] w-full bg-[#EFEAE1] border border-[#1C1917]/12 p-6 flex flex-col justify-between">
                          <span className="font-mono text-xs text-[#57534E] tabular-nums">
                            Архивное дело · {entry.pageCode}
                          </span>
                          <span className="font-serif text-2xl font-semibold text-[#1C1917] leading-snug">
                            {entry.shortTitle}
                          </span>
                        </div>
                      )}
                    </button>

                    <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
                      <span className="font-mono tabular-nums">
                        {entry.isCustom ? entry.pageCode : `PDF ${entry.pageCode}`}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{entry.period}</span>
                    </div>

                    <h2 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] leading-snug">
                      <button
                        type="button"
                        onClick={() => navigateEntry(entry.id)}
                        className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer"
                      >
                        {entry.title}
                      </button>
                    </h2>

                    {entry.subtitle && (
                      <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed line-clamp-2 flex-1">
                        {entry.subtitle}
                      </p>
                    )}

                    <div className="mt-4 pt-3 border-t border-[#1C1917]/10 flex items-center justify-between gap-4 text-xs font-medium">
                      <span className="text-[#57534E] truncate">
                        {entry.location ?? 'Ушачский район'}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() =>
                              setEntryEditorState({ mode: 'edit', entry })
                            }
                            className="text-[#57534E] hover:text-[#1E3A8A] cursor-pointer"
                          >
                            Править
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigateEntry(entry.id)}
                          className="text-[#1E3A8A] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Читать
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ======================== ARTICLE READER VIEW ======================== */}
        {route.view === 'entry' && activeEntry && activeSectionMeta && (
          <PdfArticleView
            entry={activeEntry}
            sectionLabel={
              activeSectionMeta.key === 'ghetto' && (sectionCounts.ghetto ?? 0) <= 1
                ? 'На главную'
                : activeSectionMeta.label
            }
            prevEntry={prevEntry}
            nextEntry={nextEntry}
            canEdit={isOwner}
            onEdit={() =>
              setEntryEditorState({ mode: 'edit', entry: activeEntry })
            }
            onBackToSection={() =>
              activeSectionMeta.key === 'ghetto' && (sectionCounts.ghetto ?? 0) <= 1
                ? navigateHome()
                : navigateSection(activeSectionMeta.key)
            }
            onSelectEntry={navigateEntry}
          />
        )}
      </main>

      {/* Quiet Institutional Footer with Discreet Owner Sign-In */}
      <footer className="border-t border-[#1C1917]/12 bg-[#F7F4EE]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
          <p className="font-serif text-base font-medium text-[#1C1917]">
            {homeConfig.footerLabel}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {NAV_SECTIONS.map((key) => {
              const meta = EXTENDED_SECTION_METAS.find((s) => s.key === key)!;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigateSection(key as EncyclopediaSectionKey)}
                  className="hover:text-[#1C1917] transition-colors cursor-pointer"
                >
                  {meta.shortLabel}
                </button>
              );
            })}
            <a
              href={ORIGINAL_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1C1917] transition-colors"
            >
              Google Sites
            </a>
            {authReady && !user && (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={authBusy}
                className="inline-flex items-center gap-1 hover:text-[#1E3A8A] transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Редактор</span>
              </button>
            )}
            {authReady && user && !isOwner && (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="inline-flex items-center gap-1 hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Выйти</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Pending tile info modal */}
      {pendingModal && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPendingModal(null)}
        >
          <div
            className="bg-[#F7F4EE] border border-[#1C1917]/15 max-w-md w-full p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#57534E] mb-1">
                  Раздел с главной страницы (PDF 001)
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {pendingModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingModal(null)}
                aria-label="Закрыть"
                className="p-1 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>
            <p className="mt-4 text-sm text-[#1C1917]/85 leading-relaxed">
              {pendingModal.pendingNote}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setPendingModal(null)}
                className="px-4 py-2 text-xs font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Owner Home Config Editor */}
      {isOwner && homeEditorOpen && (
        <HomeEditorModal
          currentConfig={homeConfig}
          onClose={() => setHomeEditorOpen(false)}
          onSaved={(next) => {
            setHomeConfig(next);
            showToast('Главная страница сохранена и опубликована.');
          }}
          onReset={() => {
            setHomeConfig(DEFAULT_HOME_CONFIG);
            showToast('Возвращена исходная обложка из PDF.');
          }}
        />
      )}

      {/* Owner Entry Editor (Edit existing PDF page or Create new article) */}
      {isOwner && entryEditorState && (
        <EntryEditorModal
          mode={entryEditorState.mode}
          initialEntry={
            entryEditorState.mode === 'edit' ? entryEditorState.entry : undefined
          }
          defaultSection={
            entryEditorState.mode === 'create'
              ? entryEditorState.defaultSection
              : entryEditorState.entry.section
          }
          hasBuiltInOriginal={
            entryEditorState.mode === 'edit' &&
            BUILTIN_ID_SET.has(entryEditorState.entry.id)
          }
          onClose={() => setEntryEditorState(null)}
          onSaved={(savedEntry) => {
            setEntryOverrides((prev) => ({
              ...prev,
              [savedEntry.id]: savedEntry,
            }));
            if (entryEditorState.mode === 'create') {
              navigateEntry(savedEntry.id);
              showToast('Новая статья опубликована на сайте.');
            } else {
              showToast('Изменения сохранены и видны всем посетителям.');
            }
          }}
          onDeletedOrReset={(entryId, wasCustom) => {
            setEntryOverrides((prev) => {
              const copy = { ...prev };
              delete copy[entryId];
              return copy;
            });
            if (wasCustom) {
              navigateSection(defaultCreateSection);
              showToast('Статья удалена.');
            } else {
              showToast('Статья возвращена к исходному PDF.');
            }
          }}
        />
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#1C1917] text-[#F7F4EE] px-4 py-2.5 text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
