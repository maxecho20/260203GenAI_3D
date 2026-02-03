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

export interface AppState extends CameraState {
  theme: ThemeMode;
  uploadedImage: string | null; // Base64
  generatedImage: string | null; // Base64 or URL
  isGenerating: boolean;
  generatedPrompt: string;
  
  // Actions
  toggleTheme: () => void;
  setCameraParam: (key: keyof CameraState, value: number) => void;
  setUploadedImage: (image: string | null) => void;
  setGeneratedImage: (image: string | null) => void;
  setGenerating: (isGenerating: boolean) => void;
  setGeneratedPrompt: (prompt: string) => void;
}