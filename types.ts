export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum AppView {
  HOME = 'HOME',
  RECOVERY = 'RECOVERY',
  NIKO = 'NIKO',
}

export interface Review {
  name: string;
  comment: string;
  rating: number;
}
