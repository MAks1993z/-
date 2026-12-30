import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  ChevronRight,
  Folder,
  FolderOpen,
  Image as ImageIcon,
  LogOut,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  blobToCompressedDataUrl,
  cleanTitleFromFilename,
  DEFAULT_DRIVE_FOLDER_ID,
  DriveApiError,
  DriveFileItem,
  extractDriveFolderId,
  fetchDriveImageBlob,
  formatBytes,
  inferYearFromFilename,
  listDriveFolderContents,
} from '../lib/driveClient';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/googleAuth';
import { ArchivePhoto } from '../types/archive';
import { GoogleSignInButton } from './GoogleSignInButton';

interface DriveFolderSectionProps {
  existingDriveIds: Set<string>;
  onImportPhoto: (photo: ArchivePhoto) => string | null;
  onPreviewDriveImage: (title: string, url: string, year: string, fileId: string) => void;
  nextUserIndex: number;
}

interface Breadcrumb {
  id: string;
  name: string;
}

export function DriveFolderSection({
  existingDriveIds,
  onImportPhoto,
  onPreviewDriveImage,
  nextUserIndex,
}: DriveFolderSectionProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [folderInput, setFolderInput] = useState(
    `https://drive.google.com/drive/folders/${DEFAULT_DRIVE_FOLDER_ID}`
  );
  const [breadcrumbs, setBreadcrumbs] = useState<Breadcrumb[]>([
    { id: DEFAULT_DRIVE_FOLDER_ID, name: 'Папка проекта Ушачи' },
  ]);

  const [folders, setFolders] = useState<DriveFileItem[]>([]);
  const [images, setImages] = useState<DriveFileItem[]>([]);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

  const objectUrlsRef = useRef<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const blobCacheRef = useRef<Record<string, Blob>>({});

  const activeFolder = breadcrumbs[breadcrumbs.length - 1];

  const cleanupMedia = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
    blobCacheRef.current = {};
    setImageUrls({});
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
        setFolders([]);
        setImages([]);
        cleanupMedia();
      }
    );
    return () => {
      unsubscribe();
      cleanupMedia();
    };
  }, [cleanupMedia]);

  const loadFolder = useCallback(
    async (folderId: string, token: string) => {
      cleanupMedia();
      setLoadingList(true);
      setListError(null);
      setImportFeedback(null);

      try {
        const result = await listDriveFolderContents(folderId, token);
        setFolders(result.folders);
        setImages(result.images);
        setLoadingList(false);

        if (result.images.length === 0) return;

        const controller = new AbortController();
        abortRef.current = controller;

        // Fetch authenticated image bytes with modest concurrency (4 at a time)
        let cursor = 0;
        const worker = async () => {
          while (cursor < result.images.length && !controller.signal.aborted) {
            const idx = cursor;
            cursor += 1;
            const file = result.images[idx];
            try {
              const blob = await fetchDriveImageBlob(file.id, token, controller.signal);
              if (controller.signal.aborted) return;
              blobCacheRef.current[file.id] = blob;
              const objUrl = URL.createObjectURL(blob);
              objectUrlsRef.current.push(objUrl);
              setImageUrls((prev) => ({ ...prev, [file.id]: objUrl }));
            } catch (err) {
              if (controller.signal.aborted) return;
              if (err instanceof DriveApiError && err.status === 401) {
                clearAccessToken();
                setAccessToken(null);
                setNeedsAuth(true);
                setAuthNotice('Сессия Google Drive истекла. Войдите снова.');
                return;
              }
            }
          }
        };

        await Promise.all(
          Array.from({ length: Math.min(4, result.images.length) }, () => worker())
        );
      } catch (err) {
        setLoadingList(false);
        if (err instanceof DriveApiError) {
          if (err.status === 401) {
            clearAccessToken();
            setAccessToken(null);
            setNeedsAuth(true);
            setAuthNotice(err.message);
            return;
          }
          setListError(err.message);
        } else {
          setListError('Не удалось подключиться к Google Drive. Попробуйте обновить.');
        }
      }
    },
    [cleanupMedia]
  );

  useEffect(() => {
    if (!needsAuth && accessToken && activeFolder?.id) {
      loadFolder(activeFolder.id, accessToken);
    }
  }, [needsAuth, accessToken, activeFolder?.id, loadFolder]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setListError(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setAccessToken(result.accessToken);
      setNeedsAuth(false);
    } catch {
      setAuthNotice(
        'Вход был отменён или заблокирован браузером. Разрешите всплывающие окна и попробуйте снова.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    cleanupMedia();
    setFolders([]);
    setImages([]);
    setListError(null);
    setImportFeedback(null);
    await logout();
  };

  const handleOpenFolderInput = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractDriveFolderId(folderInput);
    if (!id) return;
    setBreadcrumbs([{ id, name: id === DEFAULT_DRIVE_FOLDER_ID ? 'Папка проекта Ушачи' : 'Выбранная папка' }]);
  };

  const handleEnterSubfolder = (folder: DriveFileItem) => {
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
  };

  const handleImportSingle = async (file: DriveFileItem, indexOffset = 0): Promise<boolean> => {
    if (!accessToken || existingDriveIds.has(file.id)) return false;
    setImportingId(file.id);
    setImportFeedback(null);
    try {
      const blob =
        blobCacheRef.current[file.id] ??
        (await fetchDriveImageBlob(file.id, accessToken));
      blobCacheRef.current[file.id] = blob;
      const dataUrl = await blobToCompressedDataUrl(blob, 1100, 0.8);
      const title = cleanTitleFromFilename(file.name) || file.name;
      const { year, sortYear } = inferYearFromFilename(file.name);
      const idxStr = String(nextUserIndex + indexOffset).padStart(2, '0');

      const newPhoto: ArchivePhoto = {
        id: `drive-${file.id}`,
        accession: `USH-GD-${idxStr}`,
        title,
        shortTitle: title.length > 26 ? `${title.slice(0, 24)}…` : title,
        year,
        sortYear,
        location: activeFolder.name,
        category: 'streets',
        categoryLabel: 'Из Google Диска',
        status: 'pending',
        originalUrl: dataUrl,
        aspectClass: 'aspect-[3/2]',
        sourceType: `Google Drive · ${file.name}`,
        restorationNote: 'Импортировано из папки Google Drive, ожидает обработки.',
        description: `Архивный снимок из папки «${activeFolder.name}» (${file.name}).`,
        userAdded: true,
        driveFileId: file.id,
      };

      const err = onImportPhoto(newPhoto);
      if (err) {
        setImportFeedback(err);
        return false;
      }
      setImportFeedback(`Снимок «${title}» добавлен в каталог.`);
      return true;
    } catch {
      setImportFeedback(`Не удалось импортировать файл «${file.name}».`);
      return false;
    } finally {
      setImportingId(null);
    }
  };

  const handleImportAll = async () => {
    const pendingFiles = images.filter((f) => !existingDriveIds.has(f.id));
    if (pendingFiles.length === 0) return;
    setIsBulkImporting(true);
    setImportFeedback(null);
    let added = 0;
    for (let i = 0; i < pendingFiles.length; i += 1) {
      const ok = await handleImportSingle(pendingFiles[i], added);
      if (!ok) break;
      added += 1;
    }
    setIsBulkImporting(false);
    if (added > 0) {
      setImportFeedback(`Добавлено в каталог снимков: ${added}.`);
    }
  };

  const remainingToImport = images.filter((f) => !existingDriveIds.has(f.id)).length;

  return (
    <section
      id="drive"
      className="border-t border-[#1C1917]/12 bg-[#F7F4EE] py-16 sm:py-24 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1C1917]/12">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#57534E] mb-2">
              03. Google Диск
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1C1917]">
              Папка проекта на Диске
            </h2>
          </div>

          {!needsAuth && user && (
            <div className="flex items-center gap-4 text-xs text-[#57534E]">
              <span className="truncate max-w-[220px]">{user.email ?? user.displayName}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-[#1C1917] hover:text-[#1E3A8A] font-medium cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Выйти</span>
              </button>
            </div>
          )}
        </div>

        {isCheckingAuth ? (
          <div className="py-16 flex items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-[#57534E]">
              <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={1.75} />
              <span>Проверяем подключение к Google Диску…</span>
            </div>
          </div>
        ) : needsAuth ? (
          <div className="mt-10 border border-[#1C1917]/12 bg-[#EFEAE1]/60 p-8 sm:p-12">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5 text-[#1E3A8A] text-xs font-medium mb-3">
                <FolderOpen className="w-4 h-4" strokeWidth={1.75} />
                <span>Только чтение папки с фотографиями</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-snug">
                Подключите Google Диск, чтобы загрузить снимки из вашей папки
              </h3>
              <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
                После входа приложение откроет папку проекта
                <span className="font-mono text-xs text-[#1C1917] mx-1.5">
                  {DEFAULT_DRIVE_FOLDER_ID}
                </span>
                с вашего разрешения, покажет все найденные фотографии и позволит
                добавить их в каталог архива. Никакие файлы на Диске не изменяются.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <GoogleSignInButton
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  label="Sign in with Google"
                />
              </div>

              {authNotice && (
                <p className="mt-4 text-xs font-medium text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5 inline-block">
                  {authNotice}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {/* Folder address & actions */}
            <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
              <form
                onSubmit={handleOpenFolderInput}
                className="flex flex-1 max-w-2xl gap-2"
              >
                <input
                  type="text"
                  value={folderInput}
                  onChange={(e) => setFolderInput(e.target.value)}
                  placeholder="Ссылка на папку Google Drive или ID"
                  aria-label="Ссылка на папку Google Drive"
                  className="flex-1 min-w-0 px-3.5 py-2.5 bg-white border border-[#1C1917]/20 text-xs sm:text-sm text-[#1C1917] focus:outline-none focus:border-[#1E3A8A]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 text-xs sm:text-sm font-medium bg-[#1C1917] hover:bg-[#1E3A8A] text-[#F7F4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Открыть
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => accessToken && loadFolder(activeFolder.id, accessToken)}
                  disabled={loadingList}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border border-[#1C1917]/20 bg-white hover:border-[#1C1917] text-[#1C1917] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`}
                    strokeWidth={1.75}
                  />
                  <span>Обновить</span>
                </button>

                {remainingToImport > 0 && (
                  <button
                    type="button"
                    onClick={handleImportAll}
                    disabled={isBulkImporting}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#1E3A8A] hover:bg-[#172E6E] text-white transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>
                      {isBulkImporting
                        ? 'Импорт…'
                        : `Добавить все в каталог (${remainingToImport})`}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Breadcrumbs */}
            <nav aria-label="Путь в Google Диске" className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E]">
              {breadcrumbs.map((crumb, idx) => (
                <div key={crumb.id} className="flex items-center gap-1.5">
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-50" />}
                  <button
                    type="button"
                    onClick={() => setBreadcrumbs((prev) => prev.slice(0, idx + 1))}
                    className={`cursor-pointer hover:text-[#1C1917] ${
                      idx === breadcrumbs.length - 1
                        ? 'font-medium text-[#1C1917]'
                        : ''
                    }`}
                  >
                    {crumb.name}
                  </button>
                </div>
              ))}
              {!loadingList && !listError && (
                <>
                  <span aria-hidden="true" className="mx-1">·</span>
                  <span className="tabular-nums">
                    Фото: {images.length}
                    {folders.length > 0 ? ` · Подпапок: ${folders.length}` : ''}
                  </span>
                </>
              )}
            </nav>

            {importFeedback && (
              <p className="text-xs font-medium text-[#1E3A8A] bg-[#1E3A8A]/8 border border-[#1E3A8A]/20 px-3.5 py-2.5">
                {importFeedback}
              </p>
            )}

            {listError && (
              <div className="border border-red-200 bg-red-50 px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-red-900">{listError}</p>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => accessToken && loadFolder(activeFolder.id, accessToken)}
                    className="text-xs font-medium text-red-900 underline cursor-pointer whitespace-nowrap"
                  >
                    Повторить
                  </button>
                  <button
                    type="button"
                    onClick={handleLogin}
                    className="text-xs font-medium text-[#1E3A8A] underline cursor-pointer whitespace-nowrap"
                  >
                    Войти заново
                  </button>
                </div>
              </div>
            )}

            {loadingList ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2.5">
                    <div className="aspect-[4/3] bg-[#EAE4DA] animate-pulse" />
                    <div className="h-3.5 w-2/3 bg-[#EAE4DA] animate-pulse" />
                    <div className="h-3 w-1/3 bg-[#EAE4DA] animate-pulse" />
                  </div>
                ))}
              </div>
            ) : !listError && folders.length === 0 && images.length === 0 ? (
              <div className="py-16 text-center border border-[#1C1917]/10 bg-[#EFEAE1]/40">
                <ImageIcon className="w-6 h-6 text-[#57534E] mx-auto mb-2.5 opacity-60" strokeWidth={1.5} />
                <p className="font-serif text-xl text-[#1C1917]">
                  В этой папке нет изображений
                </p>
                <p className="text-xs text-[#57534E] mt-1">
                  Загрузите снимки в папку Google Drive или выберите другую папку выше.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Nested subfolders */}
                {folders.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {folders.map((folder) => (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => handleEnterSubfolder(folder)}
                        className="flex items-center gap-3 px-4 py-3 bg-[#EFEAE1]/70 hover:bg-white border border-[#1C1917]/12 hover:border-[#1E3A8A] text-left transition-colors cursor-pointer"
                      >
                        <Folder className="w-4 h-4 text-[#1E3A8A] shrink-0" strokeWidth={1.75} />
                        <span className="text-sm font-medium text-[#1C1917] truncate">
                          {folder.name}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Images grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
                    {images.map((file) => {
                      const previewUrl = imageUrls[file.id];
                      const isImported = existingDriveIds.has(file.id);
                      const isImporting = importingId === file.id;
                      const sizeText = formatBytes(file.size);
                      const { year } = inferYearFromFilename(file.name);

                      return (
                        <article key={file.id} className="flex flex-col">
                          <button
                            type="button"
                            disabled={!previewUrl}
                            onClick={() =>
                              previewUrl &&
                              onPreviewDriveImage(
                                cleanTitleFromFilename(file.name) || file.name,
                                previewUrl,
                                year,
                                file.id
                              )
                            }
                            className="aspect-[4/3] w-full overflow-hidden bg-[#EAE4DA] border border-[#1C1917]/10 cursor-pointer disabled:cursor-default group"
                          >
                            {previewUrl ? (
                              <img
                                src={previewUrl}
                                alt={file.name}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-[#57534E]">
                                Загрузка…
                              </div>
                            )}
                          </button>

                          <p className="mt-2.5 text-xs font-medium text-[#1C1917] truncate" title={file.name}>
                            {file.name}
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[#57534E]">
                            <span className="tabular-nums truncate">
                              {year}
                              {sizeText ? ` · ${sizeText}` : ''}
                            </span>

                            {isImported ? (
                              <span className="inline-flex items-center gap-1 text-[#1E3A8A] font-medium whitespace-nowrap shrink-0">
                                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                                <span>В каталоге</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleImportSingle(file)}
                                disabled={isImporting || isBulkImporting}
                                className="text-[#1E3A8A] hover:underline font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                              >
                                {isImporting ? 'Сохраняем…' : 'В каталог'}
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
