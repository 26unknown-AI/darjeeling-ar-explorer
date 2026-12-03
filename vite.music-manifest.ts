import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

const musicDirectory = resolve(process.cwd(), 'public', 'assets', 'music');
const supportedAudioFile = /\.(aac|flac|m4a|mp3|ogg|wav|webm)$/i;

async function listMusicTracks(): Promise<string[]> {
  const files = await readdir(musicDirectory, { withFileTypes: true });
  return files
    .filter((file) => file.isFile() && supportedAudioFile.test(file.name))
    .map((file) => `/assets/music/${encodeURIComponent(file.name)}`)
    .sort((a, b) => a.localeCompare(b));
}

export function musicManifestPlugin(): Plugin {
  return {
    name: 'darjeeling-music-manifest',
    configureServer(server) {
      server.watcher.add(musicDirectory);
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== '/assets/music/manifest.json') {
          next();
          return;
        }

        void listMusicTracks()
          .then((tracks) => {
            response.statusCode = 200;
            response.setHeader('Cache-Control', 'no-store');
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify(tracks));
          })
          .catch(next);
      });
    },
    async generateBundle() {
      const tracks = await listMusicTracks();
      this.emitFile({
        type: 'asset',
        fileName: 'assets/music/manifest.json',
        source: JSON.stringify(tracks),
      });
    },
  };
}
