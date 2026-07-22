import { create } from 'zustand';
import type { SortOrder, WorkTypeId } from '../types/ticket';

// Pure UI state for the archive screen's filter/sort controls.
interface ArchiveUiState {
  filterWorkTypeId: WorkTypeId | 'all';
  sortOrder: SortOrder;
  setFilter: (id: WorkTypeId | 'all') => void;
  setSort: (order: SortOrder) => void;
}

export const useArchiveUiStore = create<ArchiveUiState>((set) => ({
  filterWorkTypeId: 'all',
  sortOrder: 'newest',
  setFilter: (filterWorkTypeId) => set({ filterWorkTypeId }),
  setSort: (sortOrder) => set({ sortOrder }),
}));
