import { ExtensionSettings, SettingKey, DEFAULT_SETTINGS } from '@/constants/settings';

let settingsCache: ExtensionSettings | null = null;

// 스토리지 API 감지 (chrome 또는 browser)
const getStorageArea = () => {
  if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
    return chrome.storage.sync;
  }
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    return chrome.storage.local;
  }
  return null;
};

/**
 * Storage 변화를 감지하여 메모리 캐시를 실시간으로 동기화
 */
if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if ((areaName === 'sync' || areaName === 'local') && changes.settings) {
      console.log('[이코] 설정 변경 감지, 캐시 갱신:', changes.settings.newValue);
      settingsCache = changes.settings.newValue;
    }
  });
}

/**
 * Storage에서 전체 설정을 불러와 캐시를 업데이트합니다.
 */
export async function loadSettings(): Promise<ExtensionSettings> {
  if (settingsCache) return settingsCache;

  return new Promise(resolve => {
    const storage = getStorageArea();
    if (!storage) {
      settingsCache = DEFAULT_SETTINGS;
      return resolve(DEFAULT_SETTINGS);
    }

    try {
      storage.get('settings', result => {
        if (chrome.runtime?.lastError) {
          console.warn('[이코] 설정 로드 경고 (기본값 사용):', chrome.runtime.lastError);
          settingsCache = DEFAULT_SETTINGS;
          return resolve(DEFAULT_SETTINGS);
        }

        const storedSettings = result?.settings || {};
        const merged = { ...DEFAULT_SETTINGS, ...storedSettings };

        if (!result?.settings) {
          storage.set({ settings: DEFAULT_SETTINGS }, () => {});
        }

        settingsCache = merged;
        resolve(merged);
      });
    } catch (err) {
      console.error('[이코] 설정 로드 예외:', err);
      settingsCache = DEFAULT_SETTINGS;
      resolve(DEFAULT_SETTINGS);
    }
  });
}

/**
 * 특정 키의 설정 값 가져오기 (캐시 우선)
 */
export async function getSetting<K extends SettingKey>(key: K): Promise<ExtensionSettings[K]> {
  const settings = await loadSettings();
  return settings[key];
}

/**
 * 특정 키의 설정 값 변경 및 캐시/Storage 동기화
 */
export async function setSetting<K extends SettingKey>(
  key: K,
  value: ExtensionSettings[K],
): Promise<void> {
  const settings = await loadSettings();
  const updatedSettings = { ...settings, [key]: value };

  return new Promise(resolve => {
    const storage = getStorageArea();
    settingsCache = updatedSettings;

    if (!storage) {
      return resolve();
    }

    try {
      storage.set({ settings: updatedSettings }, () => {
        resolve();
      });
    } catch {
      resolve();
    }
  });
}

/**
 * 전체 설정 덮어쓰기 (Partial 지원)
 */
export async function setSettings(newSettings: Partial<ExtensionSettings>): Promise<void> {
  const settings = await loadSettings();
  const merged = { ...settings, ...newSettings };

  return new Promise(resolve => {
    const storage = getStorageArea();
    settingsCache = merged;

    if (!storage) {
      return resolve();
    }

    try {
      storage.set({ settings: merged }, () => {
        resolve();
      });
    } catch {
      resolve();
    }
  });
}

