import { create } from 'zustand';
import { AppState, ThemeMode } from './types';
import { generatePhotographyPrompt } from './utils/promptUtils';

export const useStore = create<AppState>((set, get) => ({
  // Theme State
  theme: ThemeMode.DARK,
  
  // Camera Defaults
  horizontalAngle: 0,
  verticalAngle: 20, // Slight high angle default
  distance: 5,
  zoom: 1,

  // App Logic State
  uploadedImage: null,
  generatedImage: null,
  isGenerating: false,
  generatedPrompt: "Front view, Eye-level, Medium shot, Standard lens",

  // Actions
  toggleTheme: () => set((state) => ({
    theme: state.theme === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT
  })),

  setCameraParam: (key, value) => {
    set((state) => {
      const newState = { ...state, [key]: value };
      // Auto-update prompt when parameters change
      const newPrompt = generatePhotographyPrompt(
        newState.horizontalAngle,
        newState.verticalAngle,
        newState.distance,
        newState.zoom
      );
      return { ...newState, generatedPrompt: newPrompt };
    });
  },

  setUploadedImage: (image) => set({ uploadedImage: image }),
  setGeneratedImage: (image) => set({ generatedImage: image }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setGeneratedPrompt: (prompt) => set({ generatedPrompt: prompt }),
}));