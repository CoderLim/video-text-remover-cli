import { VideoTextRemoverClient } from '../client.js';
import { requireApiKey, resolveRuntimeConfig } from '../config.js';

export type StatusOptions = {
  apiKey?: string;
  baseUrl?: string;
  json?: boolean;
  watch?: boolean;
  intervalMs?: number;
};

export async function statusCommand(jobId: string, options: StatusOptions = {}) {
  const { apiKey, baseUrl } = resolveRuntimeConfig({
    apiKey: options.apiKey,
    baseUrl: options.baseUrl,
  });
  const key = requireApiKey(apiKey);
  const client = new VideoTextRemoverClient(baseUrl, key);

  if (options.watch) {
    const result = await client.waitForJob(jobId, {
      intervalMs: options.intervalMs ?? 3000,
      onProgress: (poll) => {
        if (!options.json) {
          const line = poll.finalizing
            ? 'finalizing'
            : poll.providerStatus || poll.status;
          console.error(`[${jobId}] ${line}`);
        }
      },
    });

    if (options.json) {
      console.log(JSON.stringify({ jobId, ...result }, null, 2));
    } else if (result.resultUrl) {
      console.log(result.resultUrl);
    }
    return result;
  }

  const poll = await client.getJob(jobId);
  if (options.json) {
    console.log(JSON.stringify({ jobId, ...poll }, null, 2));
  } else {
    console.log(
      [
        `status=${poll.status}`,
        poll.providerStatus ? `provider=${poll.providerStatus}` : null,
        poll.resultUrl ? `result=${poll.resultUrl}` : null,
      ]
        .filter(Boolean)
        .join(' ')
    );
  }
  return poll;
}
