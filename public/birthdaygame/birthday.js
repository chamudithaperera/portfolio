// One instant for visitors everywhere. Colombo time is UTC+05:30.
const Birthday = (() => {
  'use strict';
  const opensAt = '2026-12-31T00:01:00+05:30';
  const countdownEnabled = false; // TEMP: set to true to re-enable countdown
  const target = Date.parse(opensAt);
  function remaining(now) {
    const ms = Math.max(0, target - now);
    const seconds = Math.ceil(ms / 1000);
    return {
      ms,
      parts: [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
        .map(value => String(value).padStart(2, '0'))
    };
  }

  // Use this host's Date header when available. Opening the files locally
  // or a host without HEAD support falls back to the device clock.
  async function serverOffset() {
    if (!/^https?:$/.test(location.protocol)) return null;
    const abort = new AbortController();
    const limit = setTimeout(() => abort.abort(), 2200);
    try {
      const url = new URL('index.html', location.href);
      const sent = Date.now();
      url.searchParams.set('clock', String(sent));
      const response = await fetch(url, {
        method: 'HEAD', cache: 'no-store', mode: 'same-origin',
        credentials: 'omit', signal: abort.signal
      });
      if (!response.ok) return null;
      const stamp = Date.parse(response.headers.get('Date') || '');
      const age = Math.max(0, Number(response.headers.get('Age')) || 0);
      if (!Number.isFinite(stamp) || !Number.isFinite(age)) return null;
      const received = Date.now();
      const server = stamp + age * 1000;
      // A valid server timestamp can fall anywhere within the request.
      // Do not mistake slow delivery or whole-second rounding for clock skew.
      if (server >= sent-1250 && server <= received+250) return 0;
      const flight = Math.max(0, received-sent);
      const delta = server + Math.round(flight/2) - received;
      return Math.abs(delta) < 4000 ? 0 : delta;
    } catch {
      return null;
    } finally {
      clearTimeout(limit);
    }
  }

  function watch(draw, enter) {
    if (!countdownEnabled) {
      enter();
      return;
    }
    let offset = 0, timer, active = true, measuring = false, measured = false;
    let lastSync = 0, lastCheck = 0;
    function tick() {
      clearTimeout(timer);
      if (!active) return;
      const clock = Date.now();
      const gap = clock - lastCheck;
      lastCheck = clock;
      // Recheck when returning from sleep or if the clock changed.
      if (lastSync && (gap < 0 || gap > 10000 || (clock - lastSync > 300000 && target-clock-offset > 4000))) sync();
      const value = remaining(clock + offset);
      if (value.ms === 0) {
        if (measuring || !measured) return;
        active = false;
        document.removeEventListener('visibilitychange', resume);
        window.removeEventListener('pageshow', resume);
        window.removeEventListener('focus', resume);
        enter();
        return;
      }
      draw(value.parts);
      timer = setTimeout(tick, value.ms % 1000 || 1000);
    }
    async function sync() {
      if (!active || measuring) return;
      measuring = true;
      const difference = await serverOffset();
      // A rounded Date header can vary by one second between requests.
      // Keep a stable correction unless the device clock actually changed.
      if (difference !== null && (!measured || Math.abs(difference-offset) >= 1500)) offset = difference;
      lastSync = Date.now();
      measured = true;
      measuring = false;
      tick();
    }
    function resume() {
      if (!active || document.hidden) return;
      if (Math.abs(Date.now() - lastSync) > 10000) sync();
      tick();
    }
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    sync();
    tick();
  }
  return {opensAt, remaining, watch};
})();
