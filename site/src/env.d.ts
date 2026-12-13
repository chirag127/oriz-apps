/// <reference types="astro/client" />
/// <reference types="@unplugin-pwa/core/info" />
/// <reference types="@unplugin-pwa/core/vanillajs" />

interface ImportMetaEnv {
  readonly FIREBASE_ORIZ_IN_API_KEY?: string;
  readonly FIREBASE_ORIZ_IN_AUTH_DOMAIN?: string;
  readonly FIREBASE_ORIZ_IN_PROJECT_ID?: string;
  readonly FIREBASE_ORIZ_IN_APP_ID?: string;
  readonly FIREBASE_ORIZ_IN_MESSAGING_SENDER_ID?: string;
  readonly FIREBASE_ORIZ_IN_VAPID_KEY?: string;
}
