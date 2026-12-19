import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = 'ecko_theme_mode';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('system');
  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // 시스템 테마 변경 감지
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // 저장된 테마 불러오기
  useEffect(() => {
    const loadTheme = async () => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage) {
          const storage = chrome.storage.sync || chrome.storage.local;
          storage.get(THEME_STORAGE_KEY, result => {
            const saved = result?.[THEME_STORAGE_KEY];
            if (saved === 'light' || saved === 'dark' || saved === 'system') {
              setThemeState(saved);
            }
          });
        } else {
          const localSaved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
          if (localSaved === 'light' || localSaved === 'dark' || localSaved === 'system') {
            setThemeState(localSaved);
          }
        }
      } catch (err) {
        console.warn('[이코] 테마 로드 실패 (기본값 system):', err);
      }
    };

    loadTheme();
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemIsDark ? 'dark' : 'light') : theme;

  // DOM에 .dark 클래스 반영
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedTheme]);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        const storage = chrome.storage.sync || chrome.storage.local;
        storage.set({ [THEME_STORAGE_KEY]: mode });
      } else {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
      }
    } catch (err) {
      console.warn('[이코] 테마 저장 실패:', err);
    }
  };

  const toggleTheme = () => {
    // 현재 표시 중인 테마의 반대로 전환
    const nextMode = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(nextMode);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
