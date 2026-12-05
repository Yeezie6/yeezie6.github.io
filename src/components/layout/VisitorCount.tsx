'use client';

import { useEffect, useState } from 'react';

export default function VisitorCount() {
  const [visitors, setVisitors] = useState<number | null>(null);

  useEffect(() => {
    if (location.origin !== 'https://yeezie6.github.io' || navigator.doNotTrack === '1') return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    async function countVisit() {
      try {
        const response = await fetch('https://bsz.iirose.cn/api', {
          method: 'POST',
          headers: { 'x-bsz-referer': location.origin + '/' },
          referrerPolicy: 'no-referrer',
          credentials: 'omit',
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) return;
        const result = await response.json();
        const total = result.data?.site_uv;
        if (result.success === true && Number.isSafeInteger(total) && total >= 0) {
          setVisitors(total);
        }
      } catch {
        // A blocked or unavailable counter should leave the rest of the footer intact.
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void countVisit();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  if (visitors === null) return null;
  return (
    <span title="Estimated unique visitors since December 2026. Busuanzi uses IP and browser information to count repeat visits once.">
      {visitors.toLocaleString('en-US')} {visitors === 1 ? 'visitor' : 'visitors'}
    </span>
  );
}
