import { LuGithub } from 'react-icons/lu';

function getExtensionVersion(): string {
  try {
    if (typeof browser !== 'undefined' && browser.runtime?.getManifest) {
      return browser.runtime.getManifest().version;
    }
    if (typeof chrome !== 'undefined' && chrome.runtime?.getManifest) {
      return chrome.runtime.getManifest().version;
    }
  } catch {
    // ignore
  }
  return '0.6.2';
}

export default function Footer() {
  const version = getExtensionVersion();

  return (
    <footer className="w-full py-1.5 px-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
      <a
        href="https://github.com/colormint/dgu-ecko-firefox"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
      >
        <LuGithub className="w-3 h-3" />
        <span>dgu-ecko-firefox</span>
      </a>
      <span className="font-mono tabular-nums">v{version}</span>
    </footer>
  );
}
