import { RouterProvider, createHashRouter } from 'react-router';
import RootLayout from '@sidepanel/layouts/RootLayout';
import HomePage from '@sidepanel/pages/HomePage';
import Vod from '@sidepanel/pages/Vod';
import Assignment from '@sidepanel/pages/Assignment';
import Settings from '@sidepanel/pages/Settings';
import { ThemeProvider } from './context/ThemeContext';

const router = createHashRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'vod', element: <Vod /> },
      { path: 'assignment', element: <Assignment /> },
      { path: 'settings', element: <Settings /> },
    ],
  },
  {
    path: '*',
    element: (
      <div className="flex flex-col items-center justify-center p-8 text-center text-[var(--text-muted)]">
        <p className="text-sm font-medium text-[var(--text-primary)]">페이지를 찾을 수 없습니다</p>
        <p className="text-xs mt-1">요청하신 화면이 존재하지 않습니다.</p>
      </div>
    ),
  },
]);

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
