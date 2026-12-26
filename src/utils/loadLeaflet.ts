const LEAFLET_CSS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

let leafletPromise: Promise<any> | null = null;

/**
 * Dynamically loads Leaflet CSS and JS on demand so admin, login, and
 * non-map storefront sessions never download or execute map assets.
 */
export function loadLeaflet(): Promise<any> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Leaflet requires a browser environment.'));
  }

  const existingL = (window as unknown as { L?: unknown }).L;
  if (existingL) {
    return Promise.resolve(existingL);
  }

  if (leafletPromise) {
    return leafletPromise;
  }

  leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${LEAFLET_CSS_URL}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = LEAFLET_CSS_URL;
      document.head.appendChild(link);
    }

    const existingScript = document.querySelector(`script[src="${LEAFLET_JS_URL}"]`) as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve((window as unknown as { L?: unknown }).L));
      existingScript.addEventListener('error', () => {
        leafletPromise = null;
        reject(new Error('Failed to load Leaflet script.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = LEAFLET_JS_URL;
    script.async = true;
    script.onload = () => {
      const loadedL = (window as unknown as { L?: unknown }).L;
      if (loadedL) {
        resolve(loadedL);
      } else {
        leafletPromise = null;
        reject(new Error('Leaflet loaded but window.L is missing.'));
      }
    };
    script.onerror = () => {
      leafletPromise = null;
      reject(new Error('Failed to load Leaflet map library.'));
    };
    document.body.appendChild(script);
  });

  return leafletPromise;
}
