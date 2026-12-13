// Request body for the PWABuilder Windows packaging service (POST /msix/generateZip).
// This channel is parked: the PRD allows it only as a fallback, and a PWABuilder MSIX is blank on a cold offline launch.

import { msixVersion } from './version.mjs';

export const DEFAULT_ENDPOINT = 'https://pwabuilder-windows-docker.azurewebsites.net/msix/generateZip';

function required(env, key) {
  const v = env[key];
  if (!v) throw new Error(`${key} is not set. Copy it from Partner Center (Product identity).`);
  return v;
}

// manifest: the parsed web manifest of the built app.
export function buildMsixRequest({ seed, version, manifest, env }) {
  const url = seed.homepage;
  return {
    name: seed.name,
    packageId: required(env, 'MSIX_PACKAGE_ID'),
    applicationId: 'Oriz',
    url,
    version: msixVersion(version),
    allowSigning: false,
    publisher: {
      displayName: required(env, 'MSIX_PUBLISHER_DISPLAY_NAME'),
      commonName: required(env, 'MSIX_PUBLISHER_COMMON_NAME'),
    },
    generateModernPackage: true,
    classicPackage: { generate: false, version: '1.0.0', url },
    edgeHtmlPackage: { generate: false, version: '1.0.0', url },
    edgeChannel: 'stable',
    manifestUrl: `${url}manifest.webmanifest`,
    startUrl: url,
    resourceLanguage: 'EN-US',
    usePwaBuilderWithCustomManifest: false,
    manifest,
  };
}
