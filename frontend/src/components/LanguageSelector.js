import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSelector = () => {
  const { i18n, t } = useTranslation();
  const languages = [
    { code: 'en', name: '🇬🇧 English' },
    { code: 'am', name: '🇪🇹 አማርኛ' },
    { code: 'om', name: '🇪🇹 Afaan Oromoo' }
  ];

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <select value={i18n.language} onChange={(e) => changeLanguage(e.target.value)} style={styles.select}>
      {languages.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
    </select>
  );
};

const styles = { select: { padding: '8px 12px', borderRadius: '8px', border: '1px solid #ddd', cursor: 'pointer' } };

export default LanguageSelector;