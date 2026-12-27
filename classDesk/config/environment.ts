import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const envFile = path.resolve(__dirname, '..', '.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const environments = {
  DEV: process.env.CLASSDESK_BASE_URL_DEV,
  QA: process.env.CLASSDESK_BASE_URL_QA,
  UAT: process.env.CLASSDESK_BASE_URL_UAT,
  PROD: process.env.CLASSDESK_BASE_URL_PROD,
} as const;

const selectedEnvironment = (process.env.CLASSDESK_ENV || 'DEV').toUpperCase();
if (!Object.hasOwn(environments, selectedEnvironment)) {
  throw new Error(`Unsupported CLASSDESK_ENV "${selectedEnvironment}". Choose DEV, QA, UAT, or PROD.`);
}

const environment = selectedEnvironment as keyof typeof environments;
const selectedBaseURL =
  environments[environment] ||
  process.env.CLASSDESK_BASE_URL ||
  (environment === 'DEV' ? 'https://app.classsupport.in' : undefined);

if (!selectedBaseURL) {
  throw new Error(`Set CLASSDESK_BASE_URL_${environment} in .env before running ${environment} tests.`);
}

export const baseURL = selectedBaseURL;
