import { createContext, useContext, useState, useEffect } from 'react';
import { translations } from './translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [uiLanguage, setUiLanguage] = useState(() => {
    return localStorage.getItem('billbhasha_ui_lang') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('billbhasha_ui_lang', uiLanguage);
  }, [uiLanguage]);

  const t = (key) => {
    const langDict = translations[uiLanguage] || translations['en'];
    return langDict[key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ uiLanguage, setUiLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
