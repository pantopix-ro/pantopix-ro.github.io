// The icon on the carousel pause buttons. It shows what the carousel is doing: a play triangle while it runs, pause
// bars while it stands still. The button's name and pressed state carry the same for screen readers.
export default function RunIcon({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      {paused ? <path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z" fill="currentColor" /> : <path d="M4 1.8 13.5 8 4 14.2z" fill="currentColor" />}
    </svg>
  );
}
