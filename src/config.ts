import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

import type { CliConfig } from './types.js';

export const DEFAULT_BASE_URL = 'https://videotextremover.org';

const CONFIG_DIR = join(homedir(), '.config', 'video-text-remover-cli');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

export function loadDotEnv(path = '.env') {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const i = trimmed.indexOf('=');
    if (i < 0) continue;
    const key = trimmed.slice(0, i).trim();
    let value = trimmed.slice(i + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

export function readConfigFile(): CliConfig {
  if (!existsSync(CONFIG_FILE)) return {};
  try {
    const parsed = JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) as CliConfig;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeConfigFile(config: CliConfig) {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
}

export function resolveRuntimeConfig(overrides: {
  apiKey?: string;
  baseUrl?: string;
} = {}) {
  const fileConfig = readConfigFile();
  const apiKey =
    overrides.apiKey ||
    process.env.VIDEO_TEXT_REMOVER_API_KEY ||
    fileConfig.apiKey;
  const baseUrl = (
    overrides.baseUrl ||
    process.env.VIDEO_TEXT_REMOVER_BASE_URL ||
    fileConfig.baseUrl ||
    DEFAULT_BASE_URL
  ).replace(/\/$/, '');

  return { apiKey, baseUrl, configFile: CONFIG_FILE };
}

export function requireApiKey(apiKey: string | undefined): string {
  if (!apiKey) {
    throw new Error(
      'API key is required. Set VIDEO_TEXT_REMOVER_API_KEY, run `video-text-remover config set --api-key <key>`, or pass --api-key.'
    );
  }
  return apiKey;
}
