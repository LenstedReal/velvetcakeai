'use client';
/**
 * Tiny i18n layer (English + Turkish).
 *  - t("English text") returns the Turkish text when Turkish is active, else the key itself.
 *  - The language is fixed for the lifetime of a page load; setLang() saves the choice
 *    and reloads, so every string (including module-level constants) switches together.
 */
import tr from './tr';
import { CHARACTERS_TR } from './characters';

const STORAGE_KEY = 'velvet_lang';

export const LANGS = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'tr', label: 'Türkçe', short: 'TR' },
];

function detect() {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'tr') return saved;
  } catch (_) { /* storage blocked */ }
  const nav = (window.navigator.languages && window.navigator.languages[0]) || window.navigator.language || 'en';
  return /^tr\b/i.test(nav) ? 'tr' : 'en';
}

export const lang = detect();
if (typeof document !== 'undefined') document.documentElement.lang = lang;

const DICTS = { tr };

export function t(key, vars) {
  if (key === null || key === undefined) return '';
  if (typeof key !== 'string') return key;
  const dict = DICTS[lang];
  let out = (dict && Object.prototype.hasOwnProperty.call(dict, key)) ? dict[key] : key;
  if (vars) {
    for (const k of Object.keys(vars)) out = out.split(`{${k}}`).join(String(vars[k] ?? ''));
  }
  return out;
}

export function setLang(code) {
  if (code !== 'en' && code !== 'tr') return;
  if (code === lang) return;
  try { window.localStorage.setItem(STORAGE_KEY, code); } catch (_) { /* ignore */ }
  window.location.reload();
}

/** Localised text for official characters (custom ones keep what their owner wrote). */
function charField(character, field) {
  if (!character) return '';
  const original = character[field] || '';
  if (lang !== 'tr' || character.owner_id || character.is_custom) return original;
  const entry = CHARACTERS_TR[character.name];
  return (entry && entry[field]) || original;
}
export const charDesc = (c) => charField(c, 'description');
export const charStory = (c) => charField(c, 'backstory');

export default t;
