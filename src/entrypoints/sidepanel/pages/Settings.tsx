import { useEffect, useState } from 'react';
import { loadSettings, setSetting } from '@/libs/settings';
import { useTheme, ThemeMode } from '../context/ThemeContext';
import {
  SETTINGS_CONFIG,
  DEFAULT_SETTINGS,
  ExtensionSettings,
  SettingKey,
} from '@/constants/settings';
import { LuSun, LuMoon, LuMonitor } from 'react-icons/lu';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
  { mode: 'system', label: '시스템', icon: <LuMonitor className="w-3.5 h-3.5" /> },
  { mode: 'light', label: '라이트', icon: <LuSun className="w-3.5 h-3.5" /> },
  { mode: 'dark', label: '다크', icon: <LuMoon className="w-3.5 h-3.5" /> },
];

export default function SettingsPage() {
  const [settings, setSettingsState] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    loadSettings().then(setSettingsState);
  }, []);

  const handleToggle = (key: SettingKey) => {
    const newValue = !settings[key];
    setSettingsState(prev => ({ ...prev, [key]: newValue }));
    setSetting(key, newValue);
  };

  return (
    <div className="p-3 w-full flex flex-col gap-4">
      <section className="flex flex-col gap-1.5">
        <h3 className="text-[11px] font-medium text-[var(--text-muted)] px-0.5">화면 테마</h3>
        <div className="grid grid-cols-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-x divide-[var(--border-subtle)] overflow-hidden">
          {THEME_OPTIONS.map(opt => {
            const isSelected = theme === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => setTheme(opt.mode)}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {SETTINGS_CONFIG.map(group => (
        <section key={group.groupName} className="flex flex-col gap-1.5">
          <h3 className="text-[11px] font-medium text-[var(--text-muted)] px-0.5">
            {group.groupName}
          </h3>

          <div className="bg-[var(--bg-surface)] rounded-md border border-[var(--border-subtle)] overflow-hidden divide-y divide-[var(--border-subtle)]">
            {group.items.map(item => {
              const isChecked = !!settings[item.key as SettingKey];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between px-3 py-2.5 gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[13px] font-medium text-[var(--text-primary)]">
                        {item.label}
                      </span>
                      {item.isBeta && (
                        <span className="text-[10px] text-[var(--text-muted)]">실험실</span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isChecked}
                    aria-label={item.label}
                    onClick={() => handleToggle(item.key as SettingKey)}
                    className={`shrink-0 w-8 h-[18px] flex items-center rounded-full p-0.5 transition-colors duration-150 cursor-pointer ${
                      isChecked ? 'bg-[var(--accent)]' : 'bg-stone-300 dark:bg-stone-700'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 bg-white rounded-full transition-transform duration-150 ${
                        isChecked ? 'translate-x-3.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
