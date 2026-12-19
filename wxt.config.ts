import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
    resolve: {
      alias: [
        { find: '@', replacement: '/src/' },
        { find: '@sidepanel', replacement: '/src/entrypoints/sidepanel' },
      ],
    },
  }),
  manifest: ({ browser }) => {
    const isFirefox = browser === 'firefox';
    return {
      manifest_version: 3,
      name: isFirefox
        ? '이코 for Firefox (이클래스 도와주는 코끼리)'
        : '이코 (동국대 e-Class 포크)',
      description: isFirefox
        ? '동국대학교 이클래스 보조 확장 프로그램 (karpitony/dgu-ecko 기반 비공식 Firefox 포팅판)'
        : '동국대학교 이클래스 보조 확장 프로그램 (karpitony/dgu-ecko 기반 포크)',
      permissions: isFirefox
        ? ['scripting', 'storage', 'tabs']
        : ['scripting', 'storage', 'tabs', 'sidePanel'],
      host_permissions: ['https://eclass.dongguk.edu/*'],
      icons: {
        '16': '/icons/icon16.png',
        '48': '/icons/icon48.png',
        '128': '/icons/icon128.png',
      },
      ...(isFirefox
        ? {
            browser_specific_settings: {
              gecko: {
                id: 'dgu-ecko-firefox@colormint.github.io',
                strict_min_version: '115.0',
              },
            },
            sidebar_action: {
              default_panel: 'sidepanel.html',
              default_title: '이코 (동국대 e-Class)',
              default_icon: '/icons/icon48.png',
            },
            commands: {
              _execute_sidebar_action: {
                suggested_key: {
                  default: 'Alt+Shift+E',
                },
                description: '이코 사이드패널 열기/닫기',
              },
            },
          }
        : {}),
    };
  },
});
