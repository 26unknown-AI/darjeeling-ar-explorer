import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

const musicDirectory = resolve(process.cwd(), 'public', 'assets', 'music');
const soundEffectsDirectory = resolve(
  process.cwd(),
  'public',
  'assets',
  'sfx'
);
const supportedAudioFile = /\.(aac|flac|m4a|mp3|mpeg|ogg|wav|webm)$/i;
const supportedSoundEffectFile = /\.wav$/i;
const bundledMusicInSoundEffects = /^game-bgm\.(mp3|mpeg)$/i;

async function listAudioFiles(
  directory: string,
  publicPath: string,
  supportedFile: RegExp
): Promise<string[]> {
  const files = await readdir(directory, { withFileTypes: true });
  return files
    .filter((file) => file.isFile() && supportedFile.test(file.name))
    .map((file) => `${publicPath}/${encodeURIComponent(file.name)}`)
    .sort((a, b) => a.localeCompare(b));
}

async function listMusicTracks(): Promise<string[]> {
  const [userTracks, bundledTracks] = await Promise.all([
    listAudioFiles(musicDirectory, '/assets/music', supportedAudioFile),
    listAudioFiles(
      soundEffectsDirectory,
      '/assets/sfx',
      bundledMusicInSoundEffects
    ),
  ]);
  return [...new Set([...userTracks, ...bundledTracks])].sort((a, b) =>
    a.localeCompare(b)
  );
}

export function musicManifestPlugin(): Plugin {
  return {
    name: 'darjeeling-audio-manifests',
    configureServer(server) {
      server.watcher.add([musicDirectory, soundEffectsDirectory]);
      server.middlewares.use((request, response, next) => {
        const manifestPath = request.url?.split('?')[0];
        const manifest =
          manifestPath === '/assets/music/manifest.json'
            ? { listFiles: listMusicTracks }
            : manifestPath === '/assets/sfx/manifest.json'
            ? {
                listFiles: () =>
                  listAudioFiles(
                    soundEffectsDirectory,
                    '/assets/sfx',
                    supportedSoundEffectFile
                  ),
              }
            : null;
        if (!manifest) {
          next();
          return;
        }

        void manifest.listFiles()
          .then((files) => {
            response.statusCode = 200;
            response.setHeader('Cache-Control', 'no-store');
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify(files));
          })
          .catch(next);
      });
    },
    async generateBundle() {
      const tracks = await listMusicTracks();
      const soundEffects = await listAudioFiles(
        soundEffectsDirectory,
        '/assets/sfx',
        supportedSoundEffectFile
      );
      this.emitFile({
        type: 'asset',
        fileName: 'assets/music/manifest.json',
        source: JSON.stringify(tracks),
      });
      this.emitFile({
        type: 'asset',
        fileName: 'assets/sfx/manifest.json',
        source: JSON.stringify(soundEffects),
      });
    },
  };
}
