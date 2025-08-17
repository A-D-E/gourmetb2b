/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly DEV: boolean;
    readonly PROD: boolean;
    readonly VITE_APP_ENV?: string;
    readonly VITE_API_BASE_URL?: string;
    readonly VITE_API_TIMEOUT?: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}
