import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { api, setToken, setUnauthorizedHandler } from './api';
import { getItem, setItem, removeItem } from './storage';
import { setLangValue as setLangRaw } from './i18n';

const setLangValue = (l) => {
  setLangRaw(l);
  if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = l;
};

const Ctx = createContext(null);
export const useSession = () => useContext(Ctx);

const randomId = () => {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let s = 'd_';
  for (let i = 0; i < 28; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return s;
};

const deviceLang = () => {
  try {
    const l = Platform.OS === 'web'
      ? navigator.language
      : Intl.DateTimeFormat().resolvedOptions().locale;
    return /^tr/i.test(l || '') ? 'tr' : 'en';
  } catch { return 'en'; }
};

export function SessionProvider({ children }) {
  const [state, setState] = useState({ ready: false, user: null, ageOk: false, lang: 'en', error: null });
  const [limits, setLimits] = useState(null);
  const [limitHit, setLimitHit] = useState(null); // { kind, limit, reset_at }
  const signingIn = useRef(null);

  const signIn = useCallback(async () => {
    if (signingIn.current) return signingIn.current;
    signingIn.current = (async () => {
      let device = await getItem('velvet_device');
      if (!device) { device = randomId(); await setItem('velvet_device', device); }
      setToken(null);
      const res = await api('/auth/guest', { method: 'POST', body: { device_id: device }, retry: false });
      setToken(res.access_token);
      await setItem('velvet_token', res.access_token);
      return res.user;
    })();
    try { return await signingIn.current; } finally { signingIn.current = null; }
  }, []);

  const boot = useCallback(async () => {
    const [ageOk, savedLang, savedToken] = await Promise.all([
      getItem('velvet_age_ok'), getItem('velvet_lang'), getItem('velvet_token'),
    ]);
    const lang = savedLang === 'tr' || savedLang === 'en' ? savedLang : deviceLang();
    setLangValue(lang);
    setState((s) => ({ ...s, ageOk: ageOk === '1', lang }));
    try {
      let user = null;
      if (savedToken) {
        setToken(savedToken);
        user = await api('/auth/me').catch(() => null);
      }
      // a sleeping server can take up to a minute to answer the first request
      for (let attempt = 0; !user && attempt < 4; attempt += 1) {
        try { user = await signIn(); } catch (e) {
          if (attempt === 3) throw e;
          await new Promise((r) => setTimeout(r, 4000));
        }
      }
      setState((s) => ({ ...s, ready: true, user, error: null }));
    } catch (e) {
      setState((s) => ({ ...s, ready: true, error: e }));
    }
  }, [signIn]);

  useEffect(() => {
    setUnauthorizedHandler(async () => { await signIn(); });
    boot();
  }, [boot, signIn]);

  const refreshLimits = useCallback(async () => {
    try { setLimits(await api('/limits')); } catch { /* ignore */ }
    try { const user = await api('/auth/me'); setState((s) => ({ ...s, user })); } catch { /* ignore */ }
  }, []);
  useEffect(() => { if (state.user) refreshLimits(); }, [state.user && state.user.id, refreshLimits]); // eslint-disable-line

  const value = useMemo(() => ({
    ...state,
    limits,
    refreshLimits,
    limitHit,
    showLimit: (detail) => setLimitHit(detail),
    hideLimit: () => setLimitHit(null),
    retry: boot,
    acceptAge: async () => { await setItem('velvet_age_ok', '1'); setState((s) => ({ ...s, ageOk: true })); },
    setLang: async (lang) => {
      setLangValue(lang);
      await setItem('velvet_lang', lang);
      setState((s) => ({ ...s, lang }));
    },
    deleteEverything: async () => {
      await api('/auth/me', { method: 'DELETE' });
      await removeItem('velvet_token');
      await removeItem('velvet_device');
      const user = await signIn();
      setState((s) => ({ ...s, user }));
    },
  }), [state, limits, refreshLimits, limitHit, boot, signIn]);

  // key={lang}: re-render every screen when the language changes
  return <Ctx.Provider value={value}><React.Fragment key={state.lang}>{children}</React.Fragment></Ctx.Provider>;
}

/** Run an API call; a fair-use 429 opens the limit sheet instead of throwing. */
export function useGuarded() {
  const s = useSession();
  return useCallback(async (fn) => {
    try {
      const r = await fn();
      s.refreshLimits();
      return r;
    } catch (e) {
      if (e && e.isLimit) { s.showLimit(e.detail); s.refreshLimits(); return undefined; }
      throw e;
    }
  }, [s]);
}
