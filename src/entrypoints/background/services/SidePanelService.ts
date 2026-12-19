/**
 * 사이드 패널 관리 서비스
 */

import type { ISidePanelService } from '@/types/services';

export class SidePanelService implements ISidePanelService {
  /**
   * 사이드 패널을 엽니다. (Chrome sidePanel 및 Firefox sidebarAction 호환)
   */
  async openSidePanel(windowId?: number): Promise<void> {
    try {
      // 1. Chrome: chrome.sidePanel API
      if (typeof chrome !== 'undefined' && chrome.sidePanel?.open) {
        if (windowId) {
          console.log('[이코] Chrome 탭 windowId 기반 사이드패널 열기:', windowId);
          await chrome.sidePanel.open({ windowId });
        } else {
          const currentWindow = await chrome.windows.getCurrent();
          if (!currentWindow?.id) {
            throw new Error('현재 윈도우를 찾을 수 없습니다.');
          }
          console.log('[이코] Chrome 현재 윈도우 기반 사이드패널 열기:', currentWindow.id);
          await chrome.sidePanel.open({ windowId: currentWindow.id });
        }
        return;
      }

      // 2. Firefox: browser.sidebarAction API
      // @ts-ignore
      const browserObj = typeof browser !== 'undefined' ? browser : (typeof chrome !== 'undefined' ? (chrome as any) : null);
      if (browserObj?.sidebarAction?.open) {
        console.log('[이코] Firefox sidebarAction.open() 호출');
        await browserObj.sidebarAction.open();
        return;
      } else if (browserObj?.sidebarAction?.toggle) {
        console.log('[이코] Firefox sidebarAction.toggle() 호출');
        await browserObj.sidebarAction.toggle();
        return;
      }

      console.warn('[이코] 지원되지 않는 사이드패널 브라우저 환경입니다.');
      throw new Error('이 브라우저에서는 프로그래밍 방식 사이드바 열기를 지원하지 않습니다.');
    } catch (error) {
      console.error('[이코] 사이드패널 열기 오류:', error);
      throw error;
    }
  }

  /**
   * 사이드 패널 동작을 설정합니다. (Chrome 확장 프로그램 아이콘 클릭 시 패널 열기)
   * Firefox에서는 manifest.json의 sidebar_action으로 자동 처리됩니다.
   */
  setPanelBehavior(): void {
    if (typeof chrome !== 'undefined' && chrome.sidePanel?.setPanelBehavior) {
      chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }, () => {
        console.log('[이코] Side panel behavior set: open on action click.');
      });
    }
  }
}

