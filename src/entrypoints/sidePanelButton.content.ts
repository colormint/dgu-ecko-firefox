export default defineContentScript({
  matches: ['https://eclass.dongguk.edu/*'],
  main() {
    function showSubtleGuide(message: string) {
      const existing = document.getElementById('ecko-inline-guide');
      if (existing) existing.remove();

      const toast = document.createElement('div');
      toast.id = 'ecko-inline-guide';
      toast.textContent = message;
      Object.assign(toast.style, {
        position: 'fixed',
        top: '68px',
        right: '20px',
        backgroundColor: '#292524',
        color: '#fafaf9',
        padding: '8px 14px',
        borderRadius: '6px',
        fontSize: '12px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        zIndex: '10000',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      });

      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 4000);
    }

    function injectSidePanelButton() {
      const navUser = document.querySelector('.nav.nav-pills.nav-user');
      if (!navUser) return false;
      if (navUser.querySelector('.nav-item-sidepanel')) return true;

      const logoutLi = navUser.querySelector('.nav-item-loginout');
      const navItem = document.createElement('li');
      navItem.className = 'nav-item nav-item-sidepanel';
      navItem.style.marginLeft = '8px';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn-sm btn-loginout';
      button.textContent = '이코 열기';
      Object.assign(button.style, {
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        color: '#ffffff',
        border: '1px solid rgba(255, 255, 255, 0.35)',
        display: 'inline-flex',
        alignItems: 'center',
        cursor: 'pointer',
        borderRadius: '4px',
        padding: '3px 10px',
        fontSize: '12px',
        fontWeight: '500',
        lineHeight: '1.4',
        transition: 'background-color 0.15s ease',
      });

      button.onmouseenter = () => {
        button.style.backgroundColor = 'rgba(255, 255, 255, 0.26)';
      };
      button.onmouseleave = () => {
        button.style.backgroundColor = 'rgba(255, 255, 255, 0.16)';
      };

      button.onclick = () => {
        chrome.runtime.sendMessage({ action: 'openSidePanel' }, response => {
          if (chrome.runtime.lastError || !response?.success) {
            showSubtleGuide(
              '파이어폭스에서는 브라우저 상단 도구 모음의 이코 아이콘을 클릭하거나 [Alt+Shift+E] 단축키로 사이드바를 열 수 있습니다.',
            );
          }
        });
      };

      navItem.appendChild(button);

      if (logoutLi && logoutLi.nextSibling) {
        navUser.insertBefore(navItem, logoutLi.nextSibling);
      } else {
        navUser.appendChild(navItem);
      }
      return true;
    }

    if (!injectSidePanelButton()) {
      const observer = new MutationObserver(() => {
        if (injectSidePanelButton()) {
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  },
});
