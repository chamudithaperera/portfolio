import { useEffect, useRef, useState } from 'react';
import './SeasonalTheme.css';

// The whole part of the offset selects a sprite tile, the fraction starts it mid-fall.
const itemPaths = [
  { left: '3%', duration: 18, offset: 2.56, size: 28 },
  { left: '95.5%', duration: 21, offset: 4.18, size: 30 },
  { left: '71%', duration: 24, offset: 8.83, size: 25 },
  { left: '48%', duration: 20, offset: 0.35, size: 27 },
  { left: '21%', duration: 23, offset: 6.91, size: 24 },
  { left: '85%', duration: 19, offset: 10.65, size: 23 },
];

function PointerSparkles() {
  const layer = useRef(null);

  useEffect(() => {
    const host = layer.current;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce), (forced-colors: active)');
    let lastMove;

    function emit(x, y, dx, dy, accent) {
      // Bound the effect even during rapid clicks or paused animations.
      if (host.childElementCount >= 40) host.firstElementChild.remove();
      const particle = document.createElement('span');
      particle.className = accent ? 'seasonal-accent' : 'seasonal-spark';
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.setProperty('--dx', `${dx}px`);
      particle.style.setProperty('--dy', `${dy}px`);
      host.appendChild(particle);
    }

    function trail({ pointerType, clientX: x, clientY: y, timeStamp }) {
      if (pointerType === 'touch' || reduced?.matches) return;
      if (lastMove && (timeStamp - lastMove.timeStamp < 32 ||
        Math.hypot(x - lastMove.x, y - lastMove.y) < 8)) return;
      lastMove = { x, y, timeStamp };
      emit(x, y, Math.random() * 16 - 8, 14 + Math.random() * 14, false);
    }

    function burst({ clientX, clientY, detail }) {
      if (reduced?.matches || !detail) return;
      const offset = Math.random() * Math.PI;
      for (let i = 0; i < 12; i++) {
        const angle = offset + i * Math.PI / 6;
        const radius = 42 + Math.random() * 36;
        emit(clientX, clientY, Math.cos(angle) * radius, Math.sin(angle) * radius, i % 3 === 0);
      }
    }

    function clear() {
      host.replaceChildren();
    }

    window.addEventListener('pointermove', trail, true);
    window.addEventListener('click', burst, true);
    reduced?.addEventListener?.('change', clear);
    return () => {
      window.removeEventListener('pointermove', trail, true);
      window.removeEventListener('click', burst, true);
      reduced?.removeEventListener?.('change', clear);
    };
  }, []);

  return <div ref={layer} className="seasonal-sparkles" onAnimationEnd={event => event.target.remove()} />;
}

function Decorations({ season }) {
  // Keep trajectories stable through route changes.
  const [particles] = useState(() => Array.from({ length: season === 'avurudu' ? 42 : 72 }, () => ({
    left: `${Math.random() * 100}%`,
    '--size': `${1.5 + Math.random() * 2.5}px`,
    '--drift': `${Math.random() * 100 - 50}px`,
    opacity: 0.25 + Math.random() * 0.4,
    animationDuration: `${14 + Math.random() * 14}s`,
    animationDelay: `${-Math.random() * 28}s`,
  })));

  return (
    <div className={`seasonal-theme ${season}-theme`} aria-hidden="true">
      <div className="seasonal-garland" />
      <div className="seasonal-items">
        {itemPaths.map(({ left, duration, offset, size }) => (
          <span key={left} style={{
            left,
            '--item-size': `${size}px`,
            '--fall-time': `${duration}s`,
            animationDelay: `${-duration * offset}s`,
          }} />
        ))}
      </div>
      <PointerSparkles />
      {particles.map((style, index) => (
        <span className="seasonal-particle" key={index} style={style} />
      ))}
    </div>
  );
}

function seasonFor(date) {
  switch (date.getMonth()) {
    case 3: return 'avurudu';
    case 11: return 'christmas';
    default: return null;
  }
}

export default function SeasonalTheme() {
  const [season, setSeason] = useState(() => seasonFor(new Date()));

  useEffect(() => {
    let timer;
    function refresh() {
      clearTimeout(timer);
      const now = new Date();
      setSeason(seasonFor(now));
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

  return season ? <Decorations key={season} season={season} /> : null;
}
