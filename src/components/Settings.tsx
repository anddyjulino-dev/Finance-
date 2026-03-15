import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Language, CURRENCIES } from '../translations';
import { Globe, DollarSign, Star, ShieldCheck, Zap } from 'lucide-react';

export function Settings() {
  const { language, currency, setLanguage, setCurrency, t } = useSettings();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Globe className="text-indigo-600" size={24} />
          {t('language')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(['en', 'fr'] as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className={`p-4 rounded-2xl border-2 font-bold transition-all ${
                language === lang
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-100 bg-white text-slate-600 hover:border-slate-200'
              }`}
            >
              {lang === 'en' ? 'English' : 'Français'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <DollarSign className="text-indigo-600" size={24} />
          {t('currency')}
        </h2>
        <div className="relative">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full appearance-none bg-slate-50 border-2 border-slate-100 text-slate-800 font-bold rounded-2xl p-4 pr-10 focus:outline-none focus:border-indigo-600 focus:ring-0 transition-colors cursor-pointer"
          >
            {CURRENCIES.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.name}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
