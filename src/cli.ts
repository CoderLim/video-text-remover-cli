#!/usr/bin/env node
import { loadDotEnv } from './config.js';
import { configSetCommand, configShowCommand } from './commands/config.js';
import { historyCommand } from './commands/history.js';
import { removeCommand } from './commands/remove.js';
import { statusCommand } from './commands/status.js';
import type { RemovalMode, RemovalQuality, RemovalTarget } from './types.js';

loadDotEnv();

const args = process.argv.slice(2);
const cmd = args[0];

function getFlag(name: string) {
  return args.includes(name);
}

function getOption(name: string) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

function getNumberOption(name: string, fallback: number) {
  const value = getOption(name);
  if (value == undefined) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function usage() {
  console.log(`video-text-remover — CLI for videotextremover.org

Usage:
  video-text-remover remove <file> [options]
  video-text-remover status <jobId> [options]
  video-text-remover history [options]
  video-text-remover config show
  video-text-remover config set [--api-key <key>] [--base-url <url>]

Global options:
  --api-key <key>     API key (or VIDEO_TEXT_REMOVER_API_KEY)
  --base-url <url>    API base URL (default: https://videotextremover.org)
  --json              Print machine-readable JSON output

Remove options:
  --target text|watermark     Removal target (default: text)
  --mode auto|select|subtitles
  --quality standard|advanced
  --box x,y,w,h               Normalized region (repeatable)
  --output <path>             Output file path
  --quiet                     Suppress progress logs

Status options:
  --watch                     Poll until the job completes
  --interval <ms>             Poll interval when using --watch

History options:
  --page <n>                  Page number (default: 1)
  --page-size <n>             Page size (default: 20)
  --status <status>           Filter by task status

Examples:
  video-text-remover config set --api-key sk_xxx
  video-text-remover remove demo.mp4 --mode auto
  video-text-remover remove clip.mp4 --target watermark --box 0.8,0.05,0.15,0.1
  video-text-remover status <jobId> --watch
  video-text-remover history --json
`);
}

function parseTarget(value: string | undefined): RemovalTarget {
  if (value === 'watermark') return 'watermark';
  return 'text';
}

function parseMode(value: string | undefined): RemovalMode {
  if (value === 'select' || value === 'subtitles') return value;
  return 'auto';
}

function parseQuality(value: string | undefined): RemovalQuality {
  return value === 'advanced' ? 'advanced' : 'standard';
}

async function main() {
  const global = {
    apiKey: getOption('--api-key'),
    baseUrl: getOption('--base-url'),
    json: getFlag('--json'),
  };

  if (!cmd || cmd === '--help' || cmd === '-h') {
    usage();
    return;
  }

  if (cmd === 'remove') {
    const file = args[1];
    if (!file) throw new Error('Missing input file.');
    await removeCommand(file, {
      ...global,
      target: parseTarget(getOption('--target')),
      mode: parseMode(getOption('--mode')),
      quality: parseQuality(getOption('--quality')),
      boxes: args.filter(
        (arg: string, index: number) => args[index - 1] === '--box'
      ),
      output: getOption('--output'),
      quiet: getFlag('--quiet'),
    });
    return;
  }

  if (cmd === 'status') {
    const jobId = args[1];
    if (!jobId) throw new Error('Missing job ID.');
    await statusCommand(jobId, {
      ...global,
      watch: getFlag('--watch'),
      intervalMs: getNumberOption('--interval', 3000),
    });
    return;
  }

  if (cmd === 'history') {
    await historyCommand({
      ...global,
      page: getNumberOption('--page', 1),
      pageSize: getNumberOption('--page-size', 20),
      status: getOption('--status'),
    });
    return;
  }

  if (cmd === 'config') {
    const action = args[1] ?? 'show';
    if (action === 'show') {
      await configShowCommand(global);
      return;
    }
    if (action === 'set') {
      await configSetCommand({
        ...global,
        apiKey: getOption('--api-key'),
        baseUrl: getOption('--base-url'),
      });
      return;
    }
    throw new Error(`Unknown config action: ${action}`);
  }

  usage();
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
