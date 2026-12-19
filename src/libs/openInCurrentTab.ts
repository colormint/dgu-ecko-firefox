import type React from 'react';

/**
 * 현재 활성 탭에서 URL을 엽니다.
 * Ctrl/Cmd/Shift 클릭 또는 휠 클릭 시에는 새 탭으로 엽니다.
 */
export async function openInCurrentTab(
  url: string,
  event?: Pick<React.MouseEvent, 'metaKey' | 'ctrlKey' | 'shiftKey' | 'button'>,
): Promise<void> {
  if (!url) return;

  const openInNewTab = Boolean(
    event && (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1),
  );

  const tabsApi: typeof chrome.tabs | null =
    typeof browser !== 'undefined' && browser.tabs
      ? (browser.tabs as unknown as typeof chrome.tabs)
      : typeof chrome !== 'undefined' && chrome.tabs
        ? chrome.tabs
        : null;

  if (tabsApi) {
    try {
      if (openInNewTab) {
        await tabsApi.create({ url });
        return;
      }

      const [activeTab] = await tabsApi.query({ active: true, currentWindow: true });
      if (activeTab?.id !== undefined) {
        await tabsApi.update(activeTab.id, { url });
        return;
      }

      await tabsApi.create({ url });
      return;
    } catch (err) {
      console.error('[이코] 탭 이동 실패:', err);
    }
  }

  if (openInNewTab) {
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    window.location.href = url;
  }
}
