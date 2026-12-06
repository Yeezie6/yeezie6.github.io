'use client';

import { useEffect, useState } from 'react';
import styles from './VisitorStats.module.css';

export default function VisitorStats() {
  const [visitors, setVisitors] = useState<number | null>(null);
  const [mapEnabled, setMapEnabled] = useState(false);

  useEffect(() => {
    if (location.origin !== 'https://yeezie6.github.io' || navigator.doNotTrack === '1') return;
    if ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl === true) return;
    setMapEnabled(true);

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

  return (
    <section id="visitor-map" className={`site-shell ${styles.section}`} aria-labelledby="visitor-map-heading">
      <div>
        <h2 id="visitor-map-heading">Visitor map</h2>
        <p>Pins show approximate cities and countries of recent visitors.</p>
        {visitors !== null && (
          <p className={styles.count} title="Estimated from IP address and browser information">
            <strong>{visitors.toLocaleString('en-US')} unique {visitors === 1 ? 'visitor' : 'visitors'}</strong>
            {' since '}<time dateTime="2026-12-06">Dec 6, 2026</time>
          </p>
        )}
        <a href="https://whos.amung.us/stats/maps/knl93rd4r9/" target="_blank" rel="noopener noreferrer">
          View location details <span aria-hidden="true">↗</span>
        </a>
      </div>
      {mapEnabled && (
        <iframe className={styles.map} title="World map of recent visitor locations"
          src="/visitor-map.html" sandbox="allow-scripts allow-popups"
          referrerPolicy="no-referrer" />
      )}
    </section>
  );
}
