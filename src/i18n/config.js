import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { translations } from '../lib/translations';

// In a real production app, we'd use i18next-http-backend to load these on demand.
const resources = {
  en: { translation: translations.en },
  hi: { translation: translations.hi },
  gu: { translation: translations.gu },
  bn: { translation: translations.bn },
  mr: { translation: translations.mr },
  ta: { translation: translations.ta },
  te: { translation: translations.te },
  kn: { translation: translations.kn }
};

const savedLanguage = localStorage.getItem('billbhasha_lang') || 'en';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;
