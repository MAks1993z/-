export type ArchiveCategory = 'church' | 'streets' | 'events' | 'modern' | 'maps';

export type ArchiveStatus = 'restored' | 'pending' | 'reference';

export type FilterKey = 'all' | 'restored' | 'church' | 'streets' | 'heritage' | 'pending';

export type TonePreset = 'none' | 'sepia' | 'mono';

export interface ArchivePhoto {
  id: string;
  accession: string;
  title: string;
  shortTitle: string;
  year: string;
  sortYear: number;
  location: string;
  category: ArchiveCategory;
  categoryLabel: string;
  status: ArchiveStatus;
  originalUrl: string;
  restoredUrl?: string;
  aspectClass: 'aspect-[3/4]' | 'aspect-[2/3]' | 'aspect-[16/9]' | 'aspect-[3/2]';
  sourceType: string;
  restorationNote: string;
  description: string;
  featured?: boolean;
  userAdded?: boolean;
  driveFileId?: string;
  tonePreset?: TonePreset;
  originalObjectFit?: 'cover' | 'contain';
}
