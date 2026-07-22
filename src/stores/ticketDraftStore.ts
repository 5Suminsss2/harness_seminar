import { create } from 'zustand';
import type { AnalysisResultParsed } from '../lib/ai';
import type { WorkTypeId } from '../types/ticket';

// Pure UI/form state for the in-progress "티켓 만들기" flow. Nothing here is
// persisted server data — once a ticket is saved it moves into
// ticketDataStore and this draft is reset (see docs/FRONTEND.md).
export type CreateStep = 'work-type' | 'title' | 'review' | 'analysis' | 'preview';

type AsyncStatus = 'idle' | 'loading' | 'error';

interface TicketDraftState {
  step: CreateStep;
  workTypeId: WorkTypeId | null;
  workTypeLabel: string | null;
  title: string;
  reviewText: string;

  analysis: AnalysisResultParsed | null;
  analysisStatus: AsyncStatus;
  analysisError: string | null;

  artDataUrl: string | null;
  artVariantSeed: number;
  artStatus: AsyncStatus;
  artError: string | null;

  setWorkType: (id: WorkTypeId, label: string) => void;
  setTitle: (title: string) => void;
  setReviewText: (text: string) => void;
  goTo: (step: CreateStep) => void;
  setAnalysis: (analysis: AnalysisResultParsed | null) => void;
  setAnalysisStatus: (status: AsyncStatus, error?: string | null) => void;
  setArt: (dataUrl: string | null, seed: number) => void;
  setArtStatus: (status: AsyncStatus, error?: string | null) => void;
  reset: () => void;
}

const initialState = {
  step: 'work-type' as CreateStep,
  workTypeId: null as WorkTypeId | null,
  workTypeLabel: null as string | null,
  title: '',
  reviewText: '',
  analysis: null as AnalysisResultParsed | null,
  analysisStatus: 'idle' as AsyncStatus,
  analysisError: null as string | null,
  artDataUrl: null as string | null,
  artVariantSeed: 1,
  artStatus: 'idle' as AsyncStatus,
  artError: null as string | null,
};

export const useTicketDraftStore = create<TicketDraftState>((set) => ({
  ...initialState,
  setWorkType: (id, label) => set({ workTypeId: id, workTypeLabel: label }),
  setTitle: (title) => set({ title }),
  setReviewText: (reviewText) => set({ reviewText }),
  goTo: (step) => set({ step }),
  setAnalysis: (analysis) => set({ analysis }),
  setAnalysisStatus: (analysisStatus, analysisError = null) =>
    set({ analysisStatus, analysisError }),
  setArt: (artDataUrl, artVariantSeed) => set({ artDataUrl, artVariantSeed }),
  setArtStatus: (artStatus, artError = null) => set({ artStatus, artError }),
  reset: () => set(initialState),
}));
