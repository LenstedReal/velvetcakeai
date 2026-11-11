'use client';
import React from 'react';
import { LANGS, lang, setLang } from '@/i18n';

/** EN | TR switch. Saves the choice and reloads so the whole site changes at once. */
export default function LanguageSwitch({ className = '' }) {
  return (
    <div
      role="group"
      aria-label="Language / Dil"
      data-testid="language-switch"
      className={`inline-flex items-center rounded-full border border-white/10 bg-white/5 p-0.5 text-xs font-semibold ${className}`}
    >
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          title={l.label}
          data-testid={`lang-${l.code}`}
          className={`px-2.5 py-1 rounded-full transition-colors ${
            lang === l.code ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white' : 'text-white/60 hover:text-white'
          }`}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
