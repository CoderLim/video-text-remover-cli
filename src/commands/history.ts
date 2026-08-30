import { VideoTextRemoverClient } from '../client.js';
import { requireApiKey, resolveRuntimeConfig } from '../config.js';

export type HistoryOptions = {
  apiKey?: string;
  baseUrl?: string;
  page?: number;
  pageSize?: number;
  status?: string;
  json?: boolean;
};

export async function historyCommand(options: HistoryOptions = {}) {
  const { apiKey, baseUrl } = resolveRuntimeConfig({
    apiKey: options.apiKey,
    baseUrl: options.baseUrl,
  });
  const key = requireApiKey(apiKey);
  const client = new VideoTextRemoverClient(baseUrl, key);

  const page = await client.listHistory({
    page: options.page,
    pageSize: options.pageSize,
    status: options.status,
  });

  if (options.json) {
    console.log(JSON.stringify(page, null, 2));
    return page;
  }

  if (page.items.length === 0) {
    console.log('No removal jobs found.');
    return page;
  }

  for (const item of page.items) {
    const duration =
      item.durationSec == null ? '-' : `${item.durationSec.toFixed(1)}s`;
    console.log(
      [
        item.id,
        item.status,
        item.mode,
        item.quality,
        duration,
        `${item.costCredits}c`,
        item.resultUrl ?? '-',
      ].join('\t')
    );
  }
  console.error(`\n${page.items.length} of ${page.total} jobs shown`);
  return page;
}
