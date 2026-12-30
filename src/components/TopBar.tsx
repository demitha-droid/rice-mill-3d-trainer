import { WifiOff } from 'lucide-react';
import { t, UI } from '../data/i18n';
import { useTrainerStore } from '../store/useTrainerStore';
import type { Locale } from '../types';

const LOCALES: Array<{ id: Locale; label: string }> = [
  { id: 'en', label: 'EN' },
  { id: 'si', label: 'සිං' },
  { id: 'ta', label: 'த' },
];

export function TopBar() {
  const locale = useTrainerStore((s) => s.locale);
  const setLocale = useTrainerStore((s) => s.setLocale);

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <div className="brand-mark" aria-hidden="true">
          S1
        </div>
        <div className="brand-text">
          <h1 className="brand-title" style={{ margin: 0 }}>
            {t(UI.appTitle, locale)}
          </h1>
          <span className="brand-sub">{t(UI.appSubtitle, locale)}</span>
        </div>
      </div>

      <div className="topbar-actions">
        <span className="offline-dot">
          <WifiOff size={12} />
          {t(UI.offlineReady, locale)}
        </span>

        <div className="lang-switcher" role="group" aria-label="Language">
          {LOCALES.map((item) => (
            <button
              key={item.id}
              type="button"
              id={`lang-${item.id}`}
              className={`lang-btn ${locale === item.id ? 'active' : ''}`}
              onClick={() => setLocale(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
