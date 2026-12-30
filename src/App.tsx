import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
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
import { auth, OWNER_EMAIL, signInWithGoogleForOwner, testConnection } from './lib/firebase';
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
      const signedInUser = await signInWithGoogleForOwner();
      if (signedInUser.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()) {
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
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col transition-colors duration-200">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-[var(--bg-translucent)] backdrop-blur-sm border-b border-[var(--rule)]">
        <div className="max-w-7xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={navigateHome}
            className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[var(--ink)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {homeConfig.heroTitle}
          </button>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-muted)]"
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
                      ? 'text-[var(--accent)] border-b border-[var(--accent)] pb-0.5'
                      : 'hover:text-[var(--ink)]'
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
            className="px-4 py-2 text-xs sm:text-sm font-medium bg-[var(--cta-bg)] hover:bg-[var(--cta-hover-bg)] text-[var(--cta-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            История Ушачей
          </button>
        </div>
      </header>

      {/* Owner-only quiet Editor Toolbar (hidden from public visitors) */}
      {isOwner && (
        <div className="bg-[var(--surface-muted)] border-b border-[var(--rule)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-medium text-[var(--ink)]">
              Режим редактора · все правки сохраняются для всех посетителей
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setHomeEditorOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--surface)] border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--cta-bg)] hover:bg-[var(--cta-hover-bg)] text-[var(--cta-text)] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Новая статья</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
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
            {/* GOLDEN OBSIDIAN HERO (Centered Edge-to-Edge Panorama) */}
            <section>
              <div className="relative w-full overflow-hidden bg-[#161412] min-h-[420px] sm:min-h-[540px] flex items-center justify-center border-b border-[var(--rule)]">
                <img
                  src={homeConfig.heroImageUrl}
                  alt="Костёл Святого Лаврентия и река Ушача"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center opacity-78"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181410]/78 via-[#181410]/42 to-[#181410]/48" />
                <div className="relative z-10 max-w-3xl mx-auto px-6 py-16 text-center">
                  <p className="text-xs font-medium tracking-[0.2em] text-[#DFC284] mb-5">
                    {homeConfig.eyebrow}
                  </p>
                  <div className="w-16 h-px bg-[#DFC284]/75 mx-auto mb-6" />
                  <h1 className="font-display text-[clamp(3.5rem,8vw,6.75rem)] font-medium leading-[0.9] tracking-tight text-[#F7F3EB]">
                    {homeConfig.heroTitle}
                  </h1>
                  {homeConfig.heroDescription && (
                    <p className="mt-6 text-sm sm:text-base text-[#EFE9DD]/90 max-w-xl mx-auto leading-relaxed">
                      {homeConfig.heroDescription}
                    </p>
                  )}
                  <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href="#sections"
                      className="inline-flex items-center gap-2 px-7 py-3 text-sm font-medium bg-[#D4B474] hover:bg-[#E3C88E] text-[#1C1A17] transition-colors whitespace-nowrap shrink-0"
                    >
                      {homeConfig.ctaLabel}
                    </a>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => setHomeEditorOpen(true)}
                        className="inline-flex items-center gap-1.5 px-5 py-3 text-xs sm:text-sm font-medium border border-[#F7F3EB]/35 text-[#F7F3EB] hover:border-[#D4B474] hover:text-[#D4B474] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Обложка</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="max-w-7xl mx-auto px-5 sm:px-8 py-9 border-b border-[var(--rule)] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-center">
                <div>
                  <p className="font-display text-3xl sm:text-4xl font-medium text-[var(--accent)] tabular-nums">
                    {sectionCounts.churches ?? 0}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
                    Храмов и святынь
                  </p>
                </div>
                <div>
                  <p className="font-display text-3xl sm:text-4xl font-medium text-[var(--accent)] tabular-nums">
                    {allEntries.length}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
                    Статей в архиве
                  </p>
                </div>
                <div>
                  <p className="font-display text-3xl sm:text-4xl font-medium text-[var(--accent)] tabular-nums">
                    1552
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
                    Год упоминания
                  </p>
                </div>
                <div>
                  <p className="font-display text-3xl sm:text-4xl font-medium text-[var(--accent)] tabular-nums">
                    {activeSectionsCount}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
                    Заполненных разделов
                  </p>
                </div>
              </div>
            </section>

            {/* SECTIONS CATALOG (Golden Obsidian 3-Column Numbered Grid) */}
            <section
              id="sections"
              className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 scroll-mt-16"
            >
              <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--rule)]">
                <div>
                  {homeConfig.sectionsEyebrow && (
                    <p className="text-xs font-medium tracking-wider text-[var(--accent)] mb-2">
                      {homeConfig.sectionsEyebrow}
                    </p>
                  )}
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--ink)]">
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
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[var(--cta-bg)] hover:bg-[var(--cta-hover-bg)] text-[var(--cta-text)] transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Добавить статью</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
                {HOME_TILES.map((tile, idx) => {
                  const mappedSection = TILE_SECTION_MAP[tile.id];
                  const hasCustomContent =
                    Boolean(mappedSection && (sectionCounts[mappedSection] ?? 0) > 0);
                  const isPending = Boolean(tile.pendingNote && !hasCustomContent);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => handleTileClick(tile)}
                      className="group text-left flex flex-col cursor-pointer transition-colors"
                    >
                      <div className="w-full aspect-[4/3] overflow-hidden bg-[var(--surface-muted)] border border-[var(--rule)] group-hover:border-[var(--rule-strong)] transition-colors">
                        <img
                          src={tile.imageUrl}
                          alt={tile.title}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                            isPending ? 'opacity-70' : ''
                          }`}
                        />
                      </div>
                      <p className="mt-3 text-xs text-[var(--ink-muted)] tabular-nums">
                        <span className="font-mono text-[var(--accent)] mr-2">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {getTileSubtitle(tile)}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors leading-snug">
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
              className="border-t border-[var(--rule)] bg-[var(--surface-band)] py-16 sm:py-24 scroll-mt-16"
            >
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[var(--rule)]">
                  <div>
                    {homeConfig.historySectionEyebrow && (
                      <p className="text-xs font-medium tracking-wider text-[var(--accent)] mb-2">
                        {homeConfig.historySectionEyebrow}
                      </p>
                    )}
                    <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[var(--ink)]">
                      {historyEntry.title}
                    </h2>
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() =>
                        setEntryEditorState({ mode: 'edit', entry: historyEntry })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--cta-bg)] hover:bg-[var(--cta-hover-bg)] text-[var(--cta-text)] transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Редактировать очерк</span>
                    </button>
                  )}
                </div>

                <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                  <div className="lg:col-span-7 space-y-5">
                    {historyEntry.provenanceNote && (
                      <div className="bg-[var(--surface)] border border-[var(--rule)] px-4 py-3 text-xs sm:text-sm text-[var(--ink-soft)] leading-relaxed">
                        <span className="font-medium text-[var(--ink)]">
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
                              ? 'drop-cap text-base sm:text-lg text-[var(--ink)] leading-relaxed'
                              : 'text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed'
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
                            className="bg-[var(--surface)] border border-[var(--rule)] p-5"
                          >
                            <p className="text-xs font-medium tracking-wider text-[var(--ink-muted)] mb-3">
                              {group.heading}
                            </p>
                            <ul className="space-y-2 text-sm text-[var(--ink-soft)] leading-snug list-disc pl-4">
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
                    <p className="text-xs font-medium tracking-wider text-[var(--ink-muted)] mb-2">
                      Основные даты
                    </p>
                    <ol className="border-t border-[var(--rule)] divide-y divide-[var(--rule)] text-sm">
                      {historyEntry.timeline?.map((step) => (
                        <li key={step.year} className="py-3 flex gap-4">
                          <span className="font-mono text-xs text-[var(--accent)] tabular-nums shrink-0 pt-0.5 w-20">
                            {step.year}
                          </span>
                          <span className="text-[var(--ink)] leading-snug">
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
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer mb-6"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              <span>На главную</span>
            </button>

            <div className="pb-8 border-b border-[var(--rule)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-wider text-[var(--accent)] mb-2">
                  Раздел · {activeSectionEntries.length} материалов
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink)]">
                  {activeSectionMeta.label}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-[var(--ink-muted)] max-w-2xl leading-relaxed">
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[var(--cta-bg)] hover:bg-[var(--cta-hover-bg)] text-[var(--cta-text)] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Добавить в раздел</span>
                </button>
              )}
            </div>

            {activeSectionEntries.length === 0 ? (
              <div className="mt-10 bg-[var(--surface)] border border-[var(--rule)] p-10 text-center max-w-lg">
                <p className="font-display text-2xl font-semibold text-[var(--ink)]">
                  Раздел пока пуст
                </p>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">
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
                    className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[var(--cta-bg)] hover:bg-[var(--cta-hover-bg)] text-[var(--cta-text)] transition-colors cursor-pointer"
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
                        <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)] border border-[var(--rule)]">
                          <img
                            src={entry.heroImageUrl}
                            alt={entry.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                      ) : (
                        <div className="aspect-[4/3] w-full bg-[var(--surface-muted)] border border-[var(--rule)] p-6 flex flex-col justify-between">
                          <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                            Архивный документ
                          </span>
                          <span className="font-display text-2xl font-semibold text-[var(--ink)] leading-snug">
                            {entry.shortTitle}
                          </span>
                        </div>
                      )}
                    </button>

                    <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-muted)]">
                      <span className="tabular-nums">{entry.period}</span>
                    </div>

                    <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[var(--ink)] leading-snug">
                      <button
                        type="button"
                        onClick={() => navigateEntry(entry.id)}
                        className="text-left hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        {entry.title}
                      </button>
                    </h2>

                    {entry.subtitle && (
                      <p className="mt-1.5 text-sm text-[var(--ink-muted)] leading-relaxed line-clamp-2 flex-1">
                        {entry.subtitle}
                      </p>
                    )}

                    <div className="mt-4 pt-3 border-t border-[var(--rule)] flex items-center justify-between gap-4 text-xs font-medium">
                      <span className="text-[var(--ink-muted)] truncate">
                        {entry.location ?? 'Ушачский район'}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() =>
                              setEntryEditorState({ mode: 'edit', entry })
                            }
                            className="text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                          >
                            Править
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => navigateEntry(entry.id)}
                          className="text-[var(--accent)] hover:underline whitespace-nowrap cursor-pointer"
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
      <footer className="border-t border-[var(--rule)] bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <p className="font-display text-base font-medium text-[var(--ink)]">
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
                  className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                >
                  {meta.shortLabel}
                </button>
              );
            })}
            <a
              href={ORIGINAL_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--ink)] transition-colors"
            >
              Google Sites
            </a>
            {authReady && !user && (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={authBusy}
                className="inline-flex items-center gap-1 hover:text-[var(--accent)] transition-colors cursor-pointer"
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
                className="inline-flex items-center gap-1 hover:text-[var(--ink)] transition-colors cursor-pointer"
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
          className="fixed inset-0 z-50 bg-[#11110F]/65 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPendingModal(null)}
        >
          <div
            className="bg-[var(--surface)] border border-[var(--rule-strong)] max-w-md w-full p-6 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[var(--ink-muted)] mb-1">
                  Раздел архива
                </p>
                <h3 className="font-display text-2xl font-semibold text-[var(--ink)]">
                  {pendingModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingModal(null)}
                aria-label="Закрыть"
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>
            <p className="mt-4 text-sm text-[var(--ink-soft)] leading-relaxed">
              {pendingModal.pendingNote}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setPendingModal(null)}
                className="px-4 py-2 text-xs font-medium bg-[var(--cta-bg)] hover:bg-[var(--cta-hover-bg)] text-[var(--cta-text)] transition-colors cursor-pointer"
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
            showToast('Возвращена исходная обложка.');
          }}
        />
      )}

      {/* Owner Entry Editor */}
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
              showToast('Статья возвращена к исходной версии.');
            }
          }}
        />
      )}

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[var(--cta-bg)] text-[var(--cta-text)] px-4 py-2.5 text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
