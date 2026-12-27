import { existsSync } from 'node:fs';
import path from 'node:path';
import './environment';

export const authStatePath = path.join(__dirname, '..', 'playwright', '.auth', 'user.json');

export const authCredentials = {
  email: process.env.CLASSDESK_EMAIL,
  password: process.env.CLASSDESK_PASSWORD,
};

export const hasAuthCredentials = Boolean(authCredentials.email && authCredentials.password);
export const hasSavedAuthState = existsSync(authStatePath);
export const hasAuthState = hasAuthCredentials || hasSavedAuthState;
