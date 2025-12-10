export interface EditHistoryItem {
  id: string;
  originalUrl: string; // The specific version used as input for this step
  resultUrl: string;
  prompt: string;
  timestamp: number;
}

export interface AppState {
  currentImage: string | null; // The currently displayed main image
  originalUploadedImage: string | null; // The very first image uploaded by user
  secondaryImage: string | null; // The optional reference/asset image
  isProcessing: boolean;
  error: string | null;
  history: EditHistoryItem[];
  currentHistoryIndex: number;
  prompt: string;
}

export enum EditMode {
  CREATE = 'CREATE',
  EDIT = 'EDIT'
}