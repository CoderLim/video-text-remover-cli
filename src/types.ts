export type RemovalTarget = 'text' | 'watermark';
export type RemovalMode = 'auto' | 'select' | 'subtitles';
export type RemovalQuality = 'standard' | 'advanced';

export type RemovalBox = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type UploadBootstrap = {
  uploadUrl: string;
  uploadToken: string;
  contentType: string;
  expiresAt: number;
  target?: RemovalTarget;
};

export type RemovalSubmit = {
  jobId: string;
  status: string;
  credits: number;
  durationSec: number;
  target: RemovalTarget;
  quality: RemovalQuality;
};

export type RemovalPoll = {
  status: 'pending' | 'processing' | 'success';
  providerStatus?: string;
  finalizing?: boolean;
  resultUrl?: string;
  credits?: number;
  durationSec?: number;
  quality?: RemovalQuality;
};

export type HistoryItem = {
  id: string;
  status: string;
  mode: string;
  quality: string;
  durationSec: number | null;
  costCredits: number;
  resultUrl: string | null;
  persisted: boolean;
  createdAt: string | null;
  completedAt: string | null;
};

export type CliConfig = {
  apiKey?: string;
  baseUrl?: string;
};
