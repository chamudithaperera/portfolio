import { useEffect, useState } from 'react';
import './ChristmasTheme.css';

function Decorations() {
  // Keep each flake's trajectory stable through route changes.
  const [flakes] = useState(() => Array.from({ length: 72 }, () => ({
    left: `${Math.random() * 100}%`,
    '--size': `${1.5 + Math.random() * 2.5}px`,
    '--drift': `${Math.random() * 100 - 50}px`,
    opacity: 0.25 + Math.random() * 0.4,
    animationDuration: `${14 + Math.random() * 14}s`,
    animationDelay: `${-Math.random() * 28}s`,
  })));

  return (
    <div className="christmas-theme" aria-hidden="true">
      <div className="christmas-lights" />
      {flakes.map((style, index) => (
        <span className="christmas-flake" key={index} style={style} />
      ))}
    </div>
  );
}

export default function ChristmasTheme() {
  const [active, setActive] = useState(() => new Date().getMonth() === 11);

  useEffect(() => {
    let timer;
    function refresh() {
      clearTimeout(timer);
      const now = new Date();
      setActive(now.getMonth() === 11);
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refresh, midnight - now);
    }

    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return active ? <Decorations /> : null;
}
