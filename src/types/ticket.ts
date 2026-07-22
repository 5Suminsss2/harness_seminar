export type WorkTypeId = string;

export interface WorkType {
  id: WorkTypeId;
  label: string;
  builtin: boolean;
}

export const BUILTIN_WORK_TYPES: WorkType[] = [
  { id: 'movie', label: '영화', builtin: true },
  { id: 'drama', label: '드라마', builtin: true },
  { id: 'play', label: '연극', builtin: true },
  { id: 'musical', label: '뮤지컬', builtin: true },
  { id: 'etc', label: '기타', builtin: true },
];

export interface AnalysisResult {
  mood: string;
  emotion: string;
  colors: [string, string, string];
  symbols: string[];
  summary: string;
}

export interface TicketArt {
  variantSeed: number;
  frontImageDataUrl: string;
}

export interface Ticket {
  id: string;
  ownerId: string | null;
  workTypeId: WorkTypeId;
  workTypeLabel: string;
  title: string;
  reviewText: string;
  analysis: AnalysisResult;
  art: TicketArt;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export type SortOrder = 'newest' | 'oldest' | 'title';
