import { create } from 'zustand';
import { AppState, ThemeMode, LightData } from './types';
import { generatePhotographyPrompt } from './utils/promptUtils';

const generateId = () => Math.random().toString(36).substr(2, 9);

// Default Main Light (Key Light)
const DEFAULT_LIGHTS: LightData[] = [
  {
    id: 'light-main',
    type: 'directional',
    name: 'Key Light',
    enabled: true,
    color: '#ffffff',
    intensity: 1.5,
    horizontalAngle: 45, // Standard 45 degree studio lighting
    verticalAngle: 45,
    distance: 8,
  }
];

export const useStore = create<AppState>((set, get) => ({
  // Theme State
  theme: ThemeMode.DARK,
  
  // Camera Defaults
  horizontalAngle: 0,
  verticalAngle: 20,
  distance: 5,
  zoom: 1,

  // App Logic State
  uploadedImage: null,
  generatedImage: null,
  isGenerating: false,
  generatedPrompt: "Front view, Eye-level, Medium shot, Standard lens, Soft frontal lighting",

  // Lighting State
  lights: DEFAULT_LIGHTS,
  selectedLightId: 'light-main',

  // Actions
  toggleTheme: () => set((state) => ({
    theme: state.theme === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT
  })),

  setCameraParam: (key, value) => {
    set((state) => {
      const newState = { ...state, [key]: value };
      const newPrompt = generatePhotographyPrompt(
        newState.horizontalAngle,
        newState.verticalAngle,
        newState.distance,
        newState.zoom,
        newState.lights
      );
      return { ...newState, generatedPrompt: newPrompt };
    });
  },

  setUploadedImage: (image) => set({ uploadedImage: image }),
  setGeneratedImage: (image) => set({ generatedImage: image }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setGeneratedPrompt: (prompt) => set({ generatedPrompt: prompt }),

  // Lighting Actions
  addLight: () => set((state) => {
    const id = generateId();
    const newLight: LightData = {
      id,
      type: 'directional',
      name: `Light ${state.lights.length + 1}`,
      enabled: true,
      color: '#ffffff',
      intensity: 1.0,
      horizontalAngle: -45, // Default to opposite side
      verticalAngle: 30,
      distance: 8,
    };
    
    // Auto-update prompt
    const newPrompt = generatePhotographyPrompt(
        state.horizontalAngle,
        state.verticalAngle,
        state.distance,
        state.zoom,
        [...state.lights, newLight]
    );

    return { 
      lights: [...state.lights, newLight],
      selectedLightId: id,
      generatedPrompt: newPrompt
    };
  }),

  removeLight: (id: string) => set((state) => {
    const newLights = state.lights.filter((l) => l.id !== id);
    const newPrompt = generatePhotographyPrompt(
        state.horizontalAngle,
        state.verticalAngle,
        state.distance,
        state.zoom,
        newLights
    );
    return { 
      lights: newLights,
      selectedLightId: state.selectedLightId === id ? null : state.selectedLightId,
      generatedPrompt: newPrompt
    };
  }),

  updateLight: (id: string, updates: Partial<LightData>) => set((state) => {
    const newLights = state.lights.map((l) => l.id === id ? { ...l, ...updates } : l);
    const newPrompt = generatePhotographyPrompt(
        state.horizontalAngle,
        state.verticalAngle,
        state.distance,
        state.zoom,
        newLights
    );
    return { 
      lights: newLights, 
      generatedPrompt: newPrompt
    };
  }),

  selectLight: (id: string | null) => set({ selectedLightId: id }),
}));