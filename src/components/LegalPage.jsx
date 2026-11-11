'use client';
import React from 'react';
import BrandLogo from './BrandLogo';
import Footer from './Footer';
import LanguageSwitch from './LanguageSwitch';
import { t, lang } from '@/i18n';
import { LEGAL } from '@/i18n/legal';
import { BRAND, LEGAL_UPDATED } from '@/i18n/site';

export default function LegalPage({ kind }) {
  const pages = LEGAL[lang] || LEGAL.en;
  const page = pages[kind] || pages.privacy;
  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white">
      <header className="border-b border-white/5 bg-[#0a0a0c]/95">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <a href="/" className="flex items-center min-w-0" aria-label={BRAND}>
            <BrandLogo size="sm" />
          </a>
          <div className="flex items-center gap-3 shrink-0">
            <LanguageSwitch />
            <a href="/" className="text-sm text-white/60 hover:text-white">{t('Home')}</a>
          </div>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-10">
        <p className="text-pink-400 text-xs font-semibold tracking-widest uppercase mb-2">{BRAND}</p>
        <h1 className="text-3xl md:text-4xl font-bold mb-2">{page.title}</h1>
        <p className="text-white/40 text-sm mb-8">{t('Last updated:')} {LEGAL_UPDATED[lang] || LEGAL_UPDATED.en}</p>
        <div className="space-y-8">
          {page.sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-lg font-semibold text-white mb-2">{s.h}</h2>
              <p className="text-white/70 text-sm leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-4 text-sm">
          <a href="/terms" className="text-pink-400 hover:text-pink-300">{t('Terms of Service')}</a>
          <a href="/privacy" className="text-pink-400 hover:text-pink-300">{t('Privacy Policy')}</a>
          <a href="/age-policy" className="text-pink-400 hover:text-pink-300">{t('18+ Age Policy')}</a>
        </div>
      </main>
      <Footer />
    </div>
  );
}
