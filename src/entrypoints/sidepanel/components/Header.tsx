import { Link, NavLink } from 'react-router';
import { useTheme } from '../context/ThemeContext';
import { LuSun, LuMoon } from 'react-icons/lu';

const NAV_ITEMS = [
  { name: 'home', label: '홈', path: '/', end: true },
  { name: 'assignment', label: '과제', path: '/assignment', end: false },
  { name: 'vod', label: '강의', path: '/vod', end: false },
  { name: 'settings', label: '설정', path: '/settings', end: false },
];

export default function Header() {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between h-11 px-3 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <Link
        to="/"
        className="flex items-center gap-1.5 text-[13px] font-semibold tracking-tight text-[var(--text-primary)] hover:opacity-80 transition-opacity shrink-0"
        title="홈으로 이동"
      >
        <img src="/icons/icon48.png" alt="" className="w-4 h-4 rounded-[3px] shrink-0" />
        <span>이코</span>
      </Link>

      <div className="flex items-center h-full gap-1">
        <nav className="flex items-center h-full">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `relative flex items-center h-full px-2 text-xs transition-colors ${
                  isActive
                    ? 'text-[var(--text-primary)] font-semibold after:content-[""] after:absolute after:left-1.5 after:right-1.5 after:bottom-0 after:h-[2px] after:bg-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-normal'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="테마 전환"
          title={resolvedTheme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
          className="ml-0.5 p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
        >
          {resolvedTheme === 'dark' ? (
            <LuSun className="w-3.5 h-3.5" />
          ) : (
            <LuMoon className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
