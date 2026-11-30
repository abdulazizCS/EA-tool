import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DICT } from './dict.js';
import { OPTIONS, DOMAINS } from '@shared/model.js';

const LangContext = createContext(null);
const LANG_KEY = 'ea_lang';

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem(LANG_KEY) || 'ar'; } catch { return 'ar'; } });
  const setLang = (l) => { setLangState(l); try { localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ } };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const value = useMemo(() => {
    const idx = lang === 'ar' ? 1 : 0;
    const t = (key, vars) => {
      const entry = DICT[key];
      let s = entry ? entry[idx] : key;
      if (!entry && import.meta.env.DEV) console.warn('[i18n] missing key', key);
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
      return s;
    };
    const other = lang === 'ar' ? 'en' : 'ar';
    // Localized field of a bilingual record: L(row, 'name') -> row.name_ar / row.name_en with fallback
    const L = (obj, field = 'name') => {
      if (!obj) return '';
      return obj[`${field}_${lang}`] || obj[`${field}_${other}`] || obj[lang] || obj[other] || '';
    };
    const opt = (group, v) => {
      if (v == null || v === '') return '';
      const o = (OPTIONS[group] || []).find((x) => x.v === v);
      return o ? o[lang] : v;
    };
    const dom = (code) => DOMAINS.find((d) => d.code === code)?.[lang] || code || '';
    const num = (n, o) => (n == null || n === '' || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', o));
    const money = (n) => (n == null || n === '' ? '—' : `${num(n, { maximumFractionDigits: 0 })} ${t('common.sar')}`);
    const date = (d) => {
      if (!d) return '—';
      const dt = new Date(d.length <= 10 ? `${d}T00:00:00` : d.replace(' ', 'T') + (d.includes('Z') || d.length <= 10 ? '' : 'Z'));
      if (Number.isNaN(dt.getTime())) return d;
      return dt.toLocaleDateString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
    };
    const datetime = (d) => {
      if (!d) return '—';
      const dt = new Date(d.includes('T') ? d : d.replace(' ', 'T') + 'Z');
      return dt.toLocaleString(lang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    };
    return { lang, setLang, t, L, opt, dom, num, money, date, datetime, dir: lang === 'ar' ? 'rtl' : 'ltr' };
  }, [lang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useI18n = () => useContext(LangContext);
