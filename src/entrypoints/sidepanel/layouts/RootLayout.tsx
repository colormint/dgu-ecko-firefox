import { useEffect } from 'react';
import { Outlet } from 'react-router';
import Header from '@sidepanel/components/Header';
import Footer from '@sidepanel/components/Footer';

export default function RootLayout() {
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.runtime?.onMessage) return;

    const handleCloseMessage = (msg: { type?: string }) => {
      if (msg?.type === 'CLOSE_SIDE_PANEL') {
        try {
          window.close();
        } catch {
          // ignore if browser blocks window.close()
        }
      }
    };

    chrome.runtime.onMessage.addListener(handleCloseMessage);
    return () => chrome.runtime.onMessage.removeListener(handleCloseMessage);
  }, []);

  return (
    <div className="flex flex-col w-full h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden">
      <Header />
      <main className="flex-1 w-full overflow-y-auto overflow-x-hidden flex flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
