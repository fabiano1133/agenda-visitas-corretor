// Usar process.env para compatibilidade com Expo (EXPO_PUBLIC_* é injetado no bundle)
declare const process: { env?: { EXPO_PUBLIC_API_BASE_URL?: string; EXPO_PUBLIC_APP_URL?: string } };

const base = typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_BASE_URL;
export const API_BASE_URL = base ?? 'http://localhost:3000';
export const API_V1 = `${API_BASE_URL}/v1`;


/** URL base do app para redirects (ex.: após checkout Stripe). */
const appBase = typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_APP_URL;
export const APP_BASE_URL = appBase ?? API_BASE_URL;
