import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { musicManifestPlugin } from './vite.music-manifest';

export default defineConfig({
  plugins: [react(), basicSsl(), musicManifestPlugin()],
  server: {
    https: true,
    host: true,
    port: 5173,
  },
});
