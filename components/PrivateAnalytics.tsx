import React, { useEffect } from 'react';

const ANALYTICS_TOKEN = import.meta.env.VITE_CLOUDFLARE_WEB_ANALYTICS_TOKEN?.trim();
const BEACON_URL = 'https://static.cloudflareinsights.com/beacon.min.js';

const PrivateAnalytics: React.FC = () => {
  useEffect(() => {
    if (!import.meta.env.PROD || !ANALYTICS_TOKEN) return;

    const existingBeacon = document.querySelector<HTMLScriptElement>(
      'script[data-homepage-analytics="cloudflare"]'
    );
    if (existingBeacon) return;

    const beacon = document.createElement('script');
    beacon.type = 'module';
    beacon.src = BEACON_URL;
    beacon.dataset.cfBeacon = JSON.stringify({ token: ANALYTICS_TOKEN });
    beacon.dataset.homepageAnalytics = 'cloudflare';
    document.head.appendChild(beacon);

    return () => {
      beacon.remove();
    };
  }, []);

  return null;
};

export default PrivateAnalytics;
