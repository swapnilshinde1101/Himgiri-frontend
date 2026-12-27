import type * as Leaflet from 'leaflet';

type LeafletModule = typeof Leaflet;

let leafletPromise: Promise<LeafletModule> | null = null;

/**
 * Dynamically imports the locally bundled Leaflet package and stylesheet so
 * admin, login, and non-map storefront sessions never download map assets
 * and zero third-party CDN scripts are loaded at runtime.
 */
export function loadLeaflet(): Promise<LeafletModule> {
  if (!leafletPromise) {
    leafletPromise = Promise.all([
      import('leaflet'),
      import('leaflet/dist/leaflet.css'),
    ]).then(([mod]) => {
      // Handle both ESM namespace and CJS default interop in Vite builds
      return ('default' in mod && mod.default ? mod.default : mod) as LeafletModule;
    });
  }

  return leafletPromise;
}
