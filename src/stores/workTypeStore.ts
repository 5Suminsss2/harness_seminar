import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BUILTIN_WORK_TYPES } from '../types/ticket';
import type { WorkType } from '../types/ticket';

// Locally persisted so a user-added work type survives reloads without
// requiring an account (CLAUDE.md: "사용자가 작품 유형을 직접 추가할 수 있도록").
interface WorkTypeState {
  workTypes: WorkType[];
  addCustomWorkType: (label: string) => WorkType;
}

function slugify(label: string): string {
  return `custom_${label.trim().toLowerCase().replace(/\s+/g, '-')}_${Date.now().toString(36)}`;
}

export const useWorkTypeStore = create<WorkTypeState>()(
  persist(
    (set, get) => ({
      workTypes: BUILTIN_WORK_TYPES,
      addCustomWorkType: (label) => {
        const trimmed = label.trim();
        const existing = get().workTypes.find((w) => w.label === trimmed);
        if (existing) return existing;
        const workType: WorkType = { id: slugify(trimmed), label: trimmed, builtin: false };
        set((state) => ({ workTypes: [...state.workTypes, workType] }));
        return workType;
      },
    }),
    { name: 'otg_work_types' },
  ),
);
