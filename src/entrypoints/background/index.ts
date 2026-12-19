/**
 * Background Script 진입점
 *
 * 각 서비스와 매니저를 초기화하고 메시지 라우팅을 설정합니다.
 */

import { StorageRepository } from './repositories/StorageRepository';
import { CacheRepository } from './repositories/CacheRepository';
import { MessageHandler } from './managers/MessageHandler';
import { CourseService } from './services/CourseService';
import { VodService } from './services/VodService';
import { AssignmentService } from './services/AssignmentService';
import { SidePanelService } from './services/SidePanelService';
import { getSetting } from '@/libs/settings';

export default defineBackground({
  main() {
    // ============ 의존성 주입 ============

    const storageRepo = new StorageRepository();
    const cacheRepo = new CacheRepository(storageRepo);
    const messageHandler = new MessageHandler();

    const courseService = new CourseService(cacheRepo);
    const vodService = new VodService(cacheRepo, courseService);
    const assignmentService = new AssignmentService(cacheRepo, courseService);
    const sidePanelService = new SidePanelService();

    // ============ 사이드패널 설정 ============

    chrome.runtime.onInstalled.addListener(() => {
      sidePanelService.setPanelBehavior();
    });

    // ============ 메시지 핸들러 등록 ============

    // VOD 데이터 요청
    messageHandler.register('GET_COURSE_VOD_DATA', (message, _sender, sendResponse) => {
      vodService
        .handleAllCourseVod(message.forceRefresh)
        .then(payload => sendResponse({ triggered: true, payload }))
        .catch(err => {
          console.error('[이코] VOD 조회 실패:', err);
          sendResponse({ error: err.message || 'VOD 목록을 불러오지 못했습니다.' });
        });
      return true;
    });

    // VOD 데이터 수신 (콘텐츠 스크립트로부터)
    messageHandler.register('COURSE_VOD_DATA', message => {
      vodService.onVodDataReceived(message.data);
      return false;
    });

    // 과제 데이터 요청
    messageHandler.register('GET_COURSE_ASSIGNMENT_DATA', (message, _sender, sendResponse) => {
      assignmentService
        .handleAllCourseAssignments(message.forceRefresh)
        .then(payload => sendResponse({ triggered: true, payload }))
        .catch(err => {
          console.error('[이코] 과제 조회 실패:', err);
          sendResponse({ error: err.message || '과제 목록을 불러오지 못했습니다.' });
        });
      return true;
    });

    // 과제 데이터 수신 (콘텐츠 스크립트로부터)
    messageHandler.register('COURSE_ASSIGNMENT_DATA', message => {
      assignmentService.onAssignmentDataReceived(message.data);
      return false;
    });

    // 사이드패널 열기 (Chrome / Firefox 크로스 브라우저)
    messageHandler.register('openSidePanel', (_message, sender, sendResponse) => {
      const handleOpen = async () => {
        try {
          await sidePanelService.openSidePanel(sender.tab?.windowId);
          sendResponse({ success: true });
        } catch (err: any) {
          console.error('[이코] 사이드패널 열기 실패:', err);
          sendResponse({ success: false, error: err.message });
        }
      };

      handleOpen();
      return true;
    });

    // ============ 메시지 리스너 시작 ============

    messageHandler.listen();

    // ============ 탭 전환 감지 및 사이드패널 자동 닫기 ============

    chrome.tabs.onActivated.addListener(async activeInfo => {
      try {
        const autoClose = await getSetting('autoCloseSidePanelOnTabChange');
        if (!autoClose) return;

        const tab = await chrome.tabs.get(activeInfo.tabId);
        if (!tab.url) return;

        const isEclassDomain = tab.url.includes('eclass.dongguk.edu');
        if (!isEclassDomain) {
          chrome.runtime.sendMessage({ type: 'CLOSE_SIDE_PANEL' }).catch(() => {});
        }
      } catch (error) {
        console.error('[이코] 탭 전환 처리 오류:', error);
      }
    });

    // ============ URL 변경 감지 (같은 탭 내에서) ============

    chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
      try {
        if (!changeInfo.url) return;

        const autoClose = await getSetting('autoCloseSidePanelOnTabChange');
        if (!autoClose) return;

        const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!activeTab || activeTab.id !== tabId) return;

        const isEclassDomain = changeInfo.url.includes('eclass.dongguk.edu');
        if (!isEclassDomain) {
          chrome.runtime.sendMessage({ type: 'CLOSE_SIDE_PANEL' }).catch(() => {});
        }
      } catch (error) {
        console.error('[이코] URL 변경 처리 오류:', error);
      }
    });

    console.log('[이코] Background script running...');
  },
});
