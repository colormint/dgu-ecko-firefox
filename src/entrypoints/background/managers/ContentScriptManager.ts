/**
 * 콘텐츠 스크립트 삽입 및 관리 (MV2 & MV3 크로스 브라우징)
 */

export class ContentScriptManager {
  private readonly MARKER_PREFIX = '_ekco_marker_';

  /**
   * 콘텐츠 스크립트가 이미 삽입되었는지 확인합니다.
   */
  async hasContentScript(tabId: number, markerId: string): Promise<boolean> {
    const markerTemplate = `${this.MARKER_PREFIX}${markerId}`;

    // 1. MV3 Scripting API 지원 여부 확인
    const scriptingApi =
      typeof chrome !== 'undefined' && chrome.scripting
        ? chrome.scripting
        : typeof browser !== 'undefined' && (browser as any).scripting
          ? (browser as any).scripting
          : null;

    if (scriptingApi?.executeScript) {
      return new Promise(resolve => {
        scriptingApi.executeScript(
          {
            target: { tabId },
            func: (id: string) => {
              return !!document.getElementById(id);
            },
            args: [markerTemplate],
          },
          (results: any) => {
            const err = typeof chrome !== 'undefined' ? chrome.runtime?.lastError : null;
            if (err || !results?.[0]?.result) {
              resolve(false);
            } else {
              resolve(true);
            }
          },
        );
      });
    }

    // 2. MV2 tabs.executeScript fallback (Firefox MV2)
    const tabsApi: any =
      typeof browser !== 'undefined' && browser.tabs
        ? browser.tabs
        : typeof chrome !== 'undefined' && chrome.tabs
          ? chrome.tabs
          : null;

    if (tabsApi?.executeScript) {
      try {
        const results = await tabsApi.executeScript(tabId, {
          code: `!!document.getElementById('${markerTemplate}')`,
        });
        return !!results?.[0];
      } catch {
        return false;
      }
    }

    return false;
  }

  /**
   * 콘텐츠 스크립트를 탭에 동적으로 삽입합니다.
   */
  async injectContentScript(tabId: number, filePath: string): Promise<void> {
    const normalizedPath = filePath.replace(/^\//, '');

    // 1. MV3 Scripting API
    const scriptingApi =
      typeof chrome !== 'undefined' && chrome.scripting
        ? chrome.scripting
        : typeof browser !== 'undefined' && (browser as any).scripting
          ? (browser as any).scripting
          : null;

    if (scriptingApi?.executeScript) {
      return new Promise<void>((resolve, reject) => {
        scriptingApi.executeScript(
          {
            target: { tabId },
            files: [normalizedPath],
          },
          (results: any) => {
            const lastError = typeof chrome !== 'undefined' ? chrome.runtime?.lastError : null;
            if (lastError) {
              console.error(`콘텐츠 스크립트 삽입 실패 [${normalizedPath}]`, lastError);
              reject(new Error(lastError.message || String(lastError)));
              return;
            }
            console.log(`콘텐츠 스크립트 삽입 성공 (MV3) [${normalizedPath}]`, results);
            resolve();
          },
        );
      });
    }

    // 2. MV2 tabs.executeScript fallback (Firefox MV2)
    const tabsApi: any =
      typeof browser !== 'undefined' && browser.tabs
        ? browser.tabs
        : typeof chrome !== 'undefined' && chrome.tabs
          ? chrome.tabs
          : null;

    if (tabsApi?.executeScript) {
      try {
        await tabsApi.executeScript(tabId, {
          file: normalizedPath,
        });
        console.log(`콘텐츠 스크립트 삽입 성공 (MV2) [${normalizedPath}]`);
        return;
      } catch (err: any) {
        console.error(`콘텐츠 스크립트 삽입 실패 (MV2) [${normalizedPath}]`, err);
        throw new Error(err?.message || String(err));
      }
    }

    throw new Error('콘텐츠 스크립트를 삽입할 수 있는 API가 브라우저에 존재하지 않습니다.');
  }

  /**
   * 콘텐츠 스크립트가 없으면 삽입합니다.
   */
  async ensureContentScript(tabId: number, markerId: string, filePath: string): Promise<void> {
    if (!(await this.hasContentScript(tabId, markerId))) {
      console.log(`[이코] 콘텐츠 스크립트(${markerId}) 삽입 시작`);
      await this.injectContentScript(tabId, filePath);
    } else {
      console.log(`[이코] 콘텐츠 스크립트(${markerId}) 이미 삽입됨`);
    }
  }
}
