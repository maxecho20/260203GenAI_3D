export enum ThemeMode {
  LIGHT = 'light',
  DARK = 'dark'
}

export interface CameraState {
  horizontalAngle: number; // -180 to 180
  verticalAngle: number;   // -90 to 90
  distance: number;        // 2 to 10
  zoom: number;            // 0.5 to 3.0
}

export type LightType = 'directional' | 'spot';

export interface LightData {
  id: string;
  type: LightType;
  name: string;
  enabled: boolean;    // New: Toggle light on/off
  color: string;       // Hex string #ffffff
  intensity: number;   // 0.1 - 5.0
  horizontalAngle: number; // -180 to 180
  verticalAngle: number;   // -90 to 90
  distance: number;        // 2 to 20
}

export interface AppState extends CameraState {
  theme: ThemeMode;
  uploadedImage: string | null;
  generatedImage: string | null;
  isGenerating: boolean;
  generatedPrompt: string;
  
  // Lighting State
  lights: LightData[];
  selectedLightId: string | null;

  // Actions
  toggleTheme: () => void;
  setCameraParam: (key: keyof CameraState, value: number) => void;
  setUploadedImage: (image: string | null) => void;
  setGeneratedImage: (image: string | null) => void;
  setGenerating: (isGenerating: boolean) => void;
  setGeneratedPrompt: (prompt: string) => void;
  
  // Lighting Actions
  addLight: () => void;
  removeLight: (id: string) => void;
  updateLight: (id: string, updates: Partial<LightData>) => void;
  selectLight: (id: string | null) => void;
}