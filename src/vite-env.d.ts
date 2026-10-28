/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_LOCATION: string;
  readonly VITE_ENABLE_MOCK_DATA: string;
  readonly VITE_STORAGE_PROVIDER: string;
  readonly VITE_DATABASE_PROVIDER: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
