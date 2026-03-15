import React from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { Sparkles, X } from 'lucide-react';

export function AdBanner() {
  const { t } = useSettings();
  const [isVisible, setIsVisible] = React.useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-3 relative overflow-hidden">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <Sparkles size={20} className="text-yellow-300" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider font-bold text-indigo-100 mb-0.5">
              {t('sponsored')}
            </div>
            <div className="font-medium text-sm sm:text-base">
              {t('adBanner')}
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsVisible(false)}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <X size={18} />
        </button>
      </div>
      
      {/* Decorative background elements */}
      <div className="absolute top-0 right-1/4 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-24 h-24 bg-purple-400/20 rounded-full blur-xl translate-y-1/2 pointer-events-none" />
    </div>
  );
}
