'use client';

import { useEffect } from 'react';
import { encodePathSlug } from '@/lib/utils';

const VISITOR_KEY = 'goooya_vid';
const PING_LIMIT_SECONDS = 480;

function readVisitorId() {
  try {
    return window.localStorage.getItem(VISITOR_KEY) || '';
  } catch {
    return '';
  }
}

function storeVisitorId(value: unknown) {
  if (typeof value !== 'string' || value.length < 32) return;
  try {
    window.localStorage.setItem(VISITOR_KEY, value);
  } catch {
    // Storage can be blocked. The response cookie still identifies the browser.
  }
}

async function sendPing(token: string, seconds: number) {
  if (seconds <= 0) return;
  await fetch('/api/proxy/api/analytics/ping/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, tick: seconds }),
    keepalive: true,
  });
}

export default function PropertyViewTracker({
  slug,
  onViewCount,
}: {
  slug: string;
  onViewCount?: (count: number) => void;
}) {
  useEffect(() => {
    if (!slug) return;
    let stopped = false;
    let token = '';
    let last = Date.now();
    let sent = 0;
    let timer = 0;

    const flush = () => {
      if (!token || document.hidden) {
        last = Date.now();
        return;
      }
      const seconds = Math.min(60, Math.floor((Date.now() - last) / 1000));
      last = Date.now();
      if (seconds <= 0 || sent >= PING_LIMIT_SECONDS) return;
      sent += seconds;
      void sendPing(token, seconds);
    };

    const visitorId = readVisitorId();
    fetch(`/api/proxy/api/analytics/properties/${encodePathSlug(slug)}/view/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(visitorId ? { 'X-Visitor-Id': visitorId } : {}),
      },
      body: '{}',
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (stopped || !data) return;
        storeVisitorId(data.visitor_key);
        if (typeof data.view_count === 'number') onViewCount?.(data.view_count);
        if (typeof data.ping_token === 'string' && data.ping_token) {
          token = data.ping_token;
          last = Date.now();
          timer = window.setInterval(flush, 5000);
        }
      })
      .catch(() => {
        // A failed visit record must not break the property page.
      });

    const onVisibility = () => {
      if (document.hidden) flush();
      else last = Date.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stopped = true;
      flush();
      if (timer) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [slug, onViewCount]);

  return null;
}
