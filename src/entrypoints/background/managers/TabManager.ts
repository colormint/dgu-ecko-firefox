/**
 * 탭 관리 및 메시지 전송
 */

export class TabManager {
  /**
   * e-Class 작업을 수행할 탭 ID를 탐색합니다.
   * 1. 현재 활성 탭이 eclass.dongguk.edu 인지 확인
   * 2. 활성 탭이 아니라면 열려있는 탭들 중에서 eclass 탭을 검색
   */
  async getActiveTabId(): Promise<number> {
    const tabsApi: any =
      typeof browser !== 'undefined' && browser.tabs
        ? browser.tabs
        : typeof chrome !== 'undefined' && chrome.tabs
          ? chrome.tabs
          : null;

    if (!tabsApi) {
      throw new Error('브라우저 탭 API를 사용할 수 없습니다.');
    }

    try {
      // 1. 현재 활성화된 탭 먼저 확인
      const activeTabs = await tabsApi.query({ active: true, currentWindow: true });
      const currentActive = activeTabs[0];

      if (currentActive?.id && currentActive.url && currentActive.url.includes('eclass.dongguk.edu')) {
        console.log('[이코] 현재 활성 e-Class 탭 발견:', currentActive.id);
        return currentActive.id;
      }

      // 2. 다른 열려있는 탭들 중에서 eclass.dongguk.edu 탭 검색
      const allEclassTabs = await tabsApi.query({ url: '*://eclass.dongguk.edu/*' });
      if (allEclassTabs.length > 0 && allEclassTabs[0].id) {
        console.log('[이코] 백그라운드 e-Class 탭 발견:', allEclassTabs[0].id);
        return allEclassTabs[0].id;
      }

      // 3. 만약 위에서 못 찾았더라도 현재 활성 탭 id가 있으면 fallback
      if (currentActive?.id) {
        console.warn('[이코] e-Class URL 일치 탭 없음, 현재 활성 탭으로 시도:', currentActive.id);
        return currentActive.id;
      }

      throw new Error('동국대학교 e-Class(eclass.dongguk.edu) 탭을 먼저 열어주세요.');
    } catch (error) {
      console.error('[이코] TabId 조회 실패:', error);
      throw error;
    }
  }

  /**
   * 활성 탭 ID를 안전하게 가져옵니다 (실패 시 null 반환).
   */
  async getActiveTabIdSafe(): Promise<number | null> {
    try {
      return await this.getActiveTabId();
    } catch {
      return null;
    }
  }

  /**
   * 탭에 메시지를 보내고 응답을 기다립니다.
   */
  async sendMessageToTab<T = void>(tabId: number, message: any): Promise<T> {
    const tabsApi =
      typeof browser !== 'undefined' && browser.tabs
        ? browser.tabs
        : typeof chrome !== 'undefined' && chrome.tabs
          ? chrome.tabs
          : null;

    if (!tabsApi) {
      throw new Error('tabs API가 없습니다.');
    }

    return new Promise<T>((resolve, reject) => {
      tabsApi.sendMessage(tabId, message, (response: any) => {
        const lastError = typeof chrome !== 'undefined' ? chrome.runtime?.lastError : null;
        if (lastError) {
          reject(new Error(lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  }

  /**
   * 탭에 메시지를 보내고 응답을 기다리지 않습니다 (Fire and forget).
   */
  sendMessageToTabNoWait(tabId: number, message: any): void {
    const tabsApi =
      typeof browser !== 'undefined' && browser.tabs
        ? browser.tabs
        : typeof chrome !== 'undefined' && chrome.tabs
          ? chrome.tabs
          : null;

    if (!tabsApi) return;

    tabsApi.sendMessage(tabId, message, () => {
      if (typeof chrome !== 'undefined') {
        chrome.runtime?.lastError;
      }
    });
  }
}

