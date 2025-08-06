import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setLanguage } from '@/store/slices/languageSlice';
import enHeader from '@/locales/en/header.json';
import frHeader from '@/locales/fr/header.json';
import enSidebar from '@/locales/en/sidebar.json';
import frSidebar from '@/locales/fr/sidebar.json';
import enUserManagement from '@/locales/en/usermanagement.json';
import frUserManagement from '@/locales/fr/usermanagement.json';
import enCommon from '@/locales/en/common.json';
import frCommon from '@/locales/fr/common.json';
import enProfile from '@/locales/en/profile.json';
import frProfile from '@/locales/fr/profile.json';
import enRole from '@/locales/en/role.json';
import frRole from '@/locales/fr/role.json';

export type Language = 'en' | 'fr';

export const useLanguage = () => {
  const dispatch = useAppDispatch();
  const language = useAppSelector((state) => state.language.language);

  const setLanguageHandler = (lang: Language) => {
    dispatch(setLanguage(lang));
  };

  const translations = {
    en: { header: enHeader, sidebar: enSidebar, usermanagement: enUserManagement, common: enCommon, profile: enProfile, role: enRole },
    fr: { header: frHeader, sidebar: frSidebar, usermanagement: frUserManagement, common: frCommon, profile: frProfile, role: frRole },
  };

  const t = (key: string): string => {
    const [namespace, ...rest] = key.split('.');
    const dict = translations[language][namespace as keyof typeof translations[typeof language]];
    let value: any = dict;
    for (const k of rest) {
      if (value && typeof value === 'object' && k in value) value = value[k];
      else return key;
    }
    return typeof value === 'string' ? value : key;
  };

  return {
    language,
    setLanguage: setLanguageHandler,
    t,
    isFrench: language === 'fr',
  };
}; 