import { createReadStream, createWriteStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

import type {
  HistoryItem,
  RemovalBox,
  RemovalMode,
  RemovalPoll,
  RemovalQuality,
  RemovalSubmit,
  RemovalTarget,
  UploadBootstrap,
} from './types.js';

export class ApiError extends Error {
  constructor(
    public code: number,
    message: string,
    public data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type PageResult<T> = {
  items: T[];
  total: number;
};

type ApiEnvelope<T = unknown> = {
  code: number;
  message: string;
  data?: T;
};

const SUPPORTED_EXTENSIONS = new Set(['.mp4', '.mov', '.webm']);

const CONTENT_TYPES: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
};

export class VideoTextRemoverClient {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string
  ) {}

  private headers(extra?: Record<string, string>) {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      ...extra,
    };
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...this.headers(),
        ...init?.headers,
      },
    });

    const json = (await res.json().catch(() => ({
      code: -1,
      message: res.statusText || 'Request failed',
    }))) as ApiEnvelope<T>;

    if (json.code !== 0) {
      throw new ApiError(
        json.code ?? -1,
        json.message || 'Request failed',
        json.data
      );
    }

    return json.data as T;
  }

  async prepareUpload(params: {
    filePath: string;
    target: RemovalTarget;
  }): Promise<UploadBootstrap> {
    const fileStat = await stat(params.filePath);
    const ext = extname(params.filePath).toLowerCase();
    if (!SUPPORTED_EXTENSIONS.has(ext)) {
      throw new Error('Supported formats: MP4, MOV, WebM');
    }
    if (params.target === 'watermark' && ext !== '.mp4') {
      throw new Error('Watermark removal currently supports MP4 only');
    }

    return this.request<UploadBootstrap>('/api/remover/upload', {
      method: 'POST',
      body: JSON.stringify({
        filename: basename(params.filePath),
        contentType: CONTENT_TYPES[ext] || 'application/octet-stream',
        fileSize: fileStat.size,
        target: params.target,
      }),
    });
  }

  async uploadFile(upload: UploadBootstrap, filePath: string) {
    const ext = extname(filePath).toLowerCase();
    const contentType = CONTENT_TYPES[ext] || upload.contentType;
    const body = Readable.toWeb(createReadStream(filePath)) as BodyInit;

    const res = await fetch(upload.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': contentType },
      body,
      duplex: 'half',
    } as RequestInit);

    if (!res.ok) {
      throw new Error(`Upload failed (${res.status} ${res.statusText})`);
    }
  }

  async submitJob(params: {
    uploadToken: string;
    target: RemovalTarget;
    mode: RemovalMode;
    quality: RemovalQuality;
    boxes?: RemovalBox[];
  }): Promise<RemovalSubmit> {
    return this.request<RemovalSubmit>('/api/remover', {
      method: 'POST',
      body: JSON.stringify({
        uploadToken: params.uploadToken,
        target: params.target,
        mode: params.mode,
        quality: params.quality,
        boxes: params.boxes,
      }),
    });
  }

  async getJob(jobId: string): Promise<RemovalPoll> {
    return this.request<RemovalPoll>(
      `/api/remover?jobId=${encodeURIComponent(jobId)}`
    );
  }

  async listHistory(params: {
    page?: number;
    pageSize?: number;
    status?: string;
  } = {}): Promise<PageResult<HistoryItem>> {
    const search = new URLSearchParams();
    search.set('page', String(params.page ?? 1));
    search.set('pageSize', String(params.pageSize ?? 20));
    if (params.status) search.set('status', params.status);

    const data = await this.request<HistoryItem[] | PageResult<HistoryItem>>(
      `/api/remover/history?${search.toString()}`
    );

    if (Array.isArray(data)) {
      return { items: data, total: data.length };
    }
    return data;
  }

  async waitForJob(
    jobId: string,
    options: {
      intervalMs?: number;
      onProgress?: (poll: RemovalPoll) => void;
    } = {}
  ): Promise<RemovalPoll> {
    const intervalMs = options.intervalMs ?? 3000;

    while (true) {
      const poll = await this.getJob(jobId);
      options.onProgress?.(poll);

      if (poll.status === 'success') {
        if (!poll.resultUrl) {
          throw new Error('Job succeeded but result URL is missing');
        }
        return poll;
      }

      if (poll.status !== 'pending' && poll.status !== 'processing') {
        throw new Error(`Unexpected job status: ${poll.status}`);
      }

      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  async downloadResult(resultUrl: string, outputPath: string) {
    const res = await fetch(resultUrl);
    if (!res.ok || !res.body) {
      throw new Error(`Failed to download result (${res.status})`);
    }

    await pipeline(
      Readable.fromWeb(res.body as import('node:stream/web').ReadableStream),
      createWriteStream(outputPath)
    );
  }
}

export function parseBox(value: string): RemovalBox {
  const parts = value.split(',').map((part) => Number(part.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
    throw new Error(
      `Invalid box "${value}". Expected normalized coordinates: x,y,w,h`
    );
  }
  const [x, y, w, h] = parts;
  return { x: x!, y: y!, w: w!, h: h! };
}
