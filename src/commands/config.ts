import {
  readConfigFile,
  resolveRuntimeConfig,
  writeConfigFile,
} from '../config.js';

export type ConfigSetOptions = {
  apiKey?: string;
  baseUrl?: string;
  json?: boolean;
};

export async function configShowCommand(options: { json?: boolean } = {}) {
  const runtime = resolveRuntimeConfig();
  const fileConfig = readConfigFile();
  const payload = {
    configFile: runtime.configFile,
    baseUrl: runtime.baseUrl,
    apiKeyConfigured: Boolean(runtime.apiKey),
    apiKeyPreview: runtime.apiKey
      ? `${runtime.apiKey.slice(0, 7)}…`
      : null,
    file: fileConfig,
  };

  if (options.json) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`Config file: ${runtime.configFile}`);
    console.log(`Base URL: ${runtime.baseUrl}`);
    console.log(
      `API key: ${runtime.apiKey ? payload.apiKeyPreview : '(not set)'}`
    );
  }

  return payload;
}

export async function configSetCommand(options: ConfigSetOptions = {}) {
  const current = readConfigFile();
  const next = {
    ...current,
    ...(options.apiKey ? { apiKey: options.apiKey } : {}),
    ...(options.baseUrl ? { baseUrl: options.baseUrl.replace(/\/$/, '') } : {}),
  };

  if (!options.apiKey && !options.baseUrl) {
    throw new Error('Pass --api-key and/or --base-url to update config.');
  }

  writeConfigFile(next);
  return configShowCommand({ json: options.json });
}
