import { create } from "zustand";

export type WizardAnswers = {
  honoreeName: string;
  occasionSummary: string;
  favoriteMoments: string;
  message: string;
  photoDataUrls: string[];
};

type WizardState = {
  step: number;
  answers: WizardAnswers;
  setStep: (step: number) => void;
  patchAnswers: (patch: Partial<WizardAnswers>) => void;
  reset: () => void;
};

const initial: WizardAnswers = {
  honoreeName: "",
  occasionSummary: "",
  favoriteMoments: "",
  message: "",
  photoDataUrls: [],
};

export const useWizardStore = create<WizardState>((set) => ({
  step: 0,
  answers: { ...initial },
  setStep: (step) => set({ step }),
  patchAnswers: (patch) =>
    set((s) => ({ answers: { ...s.answers, ...patch } })),
  reset: () => set({ step: 0, answers: { ...initial } }),
}));
