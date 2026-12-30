export const DEFAULT_DRIVE_FOLDER_ID = '1veUX37DlL9I0JP4TH5_Shd36dh_Lr2WG';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  thumbnailLink?: string;
}

export class DriveApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

export function extractDriveFolderId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return DEFAULT_DRIVE_FOLDER_ID;
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch?.[1]) return folderMatch[1];
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch?.[1]) return idParamMatch[1];
  return trimmed.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function formatBytes(bytes?: string): string {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return '';
  if (num < 1024) return `${num} Б`;
  if (num < 1024 * 1024) return `${Math.round(num / 1024)} КБ`;
  return `${(num / (1024 * 1024)).toFixed(1)} МБ`;
}

export function inferYearFromFilename(name: string): { year: string; sortYear: number } {
  const rangeMatch = name.match(/\b(18\d{2}|19\d{2}|20\d{2})\s*[-–]\s*(\d{2,4})\b/);
  if (rangeMatch) {
    return {
      year: `${rangeMatch[1]}–${rangeMatch[2]}`,
      sortYear: parseInt(rangeMatch[1], 10),
    };
  }
  const singleMatch = name.match(/\b(18\d{2}|19\d{2}|20\d{2})\b/);
  if (singleMatch) {
    return {
      year: singleMatch[1],
      sortYear: parseInt(singleMatch[1], 10),
    };
  }
  return { year: 'Из Google Диска', sortYear: 1950 };
}

export function cleanTitleFromFilename(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildDriveImageUrl(fileId: string, size = 1600): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${size}`;
}

export function normalizeDriveImageUrl(raw: string, size = 1600): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) {
    return buildDriveImageUrl(fileMatch[1], size);
  }
  const openMatch = trimmed.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
  if (openMatch?.[1]) {
    return buildDriveImageUrl(openMatch[1], size);
  }
  return trimmed;
}

export async function listDriveFolderContents(
  folderId: string,
  accessToken: string
): Promise<{ folders: DriveFileItem[]; images: DriveFileItem[] }> {
  const safeId = folderId.replace(/'/g, '');
  const query = `'${safeId}' in parents and trashed = false`;
  const allFiles: DriveFileItem[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 5; page += 1) {
    const params = new URLSearchParams({
      q: query,
      pageSize: '100',
      orderBy: 'folder,name',
      fields:
        'nextPageToken,files(id,name,mimeType,size,modifiedTime,thumbnailLink)',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
    });
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (res.status === 401) {
      throw new DriveApiError(
        'Сессия Google Drive истекла. Пожалуйста, войдите снова.',
        401
      );
    }
    if (res.status === 403) {
      throw new DriveApiError(
        'Нет доступа к этой папке Google Drive. Проверьте права просмотра.',
        403
      );
    }
    if (res.status === 404) {
      throw new DriveApiError(
        'Папка не найдена. Проверьте ссылку или идентификатор папки.',
        404
      );
    }
    if (!res.ok) {
      throw new DriveApiError(
        `Не удалось получить список файлов (код ${res.status}).`,
        res.status
      );
    }

    const data = await res.json();
    const files: DriveFileItem[] = Array.isArray(data.files) ? data.files : [];
    allFiles.push(...files);

    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  const folders = allFiles.filter(
    (f) => f.mimeType === 'application/vnd.google-apps.folder'
  );
  const images = allFiles.filter((f) => f.mimeType.startsWith('image/'));

  return { folders, images };
}

export async function fetchDriveImageBlob(
  fileId: string,
  accessToken: string,
  signal?: AbortSignal
): Promise<Blob> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      signal,
    }
  );
  if (res.status === 401) {
    throw new DriveApiError('Сессия истекла. Войдите снова.', 401);
  }
  if (!res.ok) {
    throw new DriveApiError(`Не удалось загрузить файл (${res.status}).`, res.status);
  }
  return res.blob();
}

export async function blobToCompressedDataUrl(
  blob: Blob,
  maxDimension = 1280,
  quality = 0.82
): Promise<string> {
  const bitmapUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Не удалось декодировать изображение.'));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
