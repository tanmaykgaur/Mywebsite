
export interface GeminiResponse {
  message: string;
  poem: string[];
  vibe: string;
}

export enum GameState {
  PROPOSING = 'PROPOSING',
  CELEBRATING = 'CELEBRATING',
  LOADING = 'LOADING'
}
