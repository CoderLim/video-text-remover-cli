import { basename, extname, resolve } from 'node:path';

import { VideoTextRemoverClient, parseBox } from '../client.js';
import { requireApiKey, resolveRuntimeConfig } from '../config.js';
import type { RemovalMode, RemovalQuality, RemovalTarget } from '../types.js';

export type RemoveOptions = {
  apiKey?: string;
  baseUrl?: string;
  target?: RemovalTarget;
  mode?: RemovalMode;
  quality?: RemovalQuality;
  boxes?: string[];
  output?: string;
  json?: boolean;
  quiet?: boolean;
};

function log(message: string, quiet?: boolean) {
  if (!quiet) console.error(message);
}

function defaultOutputPath(inputPath: string, target: RemovalTarget) {
  const ext = extname(inputPath) || '.mp4';
  const base = basename(inputPath, ext);
  const suffix = target === 'watermark' ? 'no-watermark' : 'no-text';
  return resolve(`${base}-${suffix}${ext}`);
}

export async function removeCommand(
  inputPath: string,
  options: RemoveOptions = {}
) {
  const { apiKey, baseUrl } = resolveRuntimeConfig({
    apiKey: options.apiKey,
    baseUrl: options.baseUrl,
  });
  const key = requireApiKey(apiKey);
  const filePath = resolve(inputPath);
  const target = options.target ?? 'text';
  const mode = options.mode ?? 'auto';
  const quality = options.quality ?? 'standard';
  const boxes = (options.boxes ?? []).map(parseBox);
  const outputPath = options.output
    ? resolve(options.output)
    : defaultOutputPath(filePath, target);

  const client = new VideoTextRemoverClient(baseUrl, key);

  log(`Preparing upload (${target}, ${mode}, ${quality})...`, options.quiet);
  const upload = await client.prepareUpload({ filePath, target });

  log('Uploading video...', options.quiet);
  await client.uploadFile(upload, filePath);

  log('Starting removal job...', options.quiet);
  const submitted = await client.submitJob({
    uploadToken: upload.uploadToken,
    target,
    mode,
    quality,
    boxes: boxes.length > 0 ? boxes : undefined,
  });

  log(
    `Job ${submitted.jobId} started (${submitted.durationSec.toFixed(1)}s, ${submitted.credits} credits)`,
    options.quiet
  );

  const result = await client.waitForJob(submitted.jobId, {
    onProgress: (poll) => {
      if (poll.finalizing) {
        log('Provider finished — finalizing result...', options.quiet);
        return;
      }
      if (poll.providerStatus) {
        log(`Status: ${poll.providerStatus}`, options.quiet);
      }
    },
  });

  log(`Downloading result to ${outputPath}...`, options.quiet);
  await client.downloadResult(result.resultUrl!, outputPath);

  const payload = {
    jobId: submitted.jobId,
    output: outputPath,
    resultUrl: result.resultUrl,
    credits: result.credits ?? submitted.credits,
    durationSec: submitted.durationSec,
    target,
    quality,
  };

  if (options.json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(outputPath);
  }

  return payload;
}
