export type SoundEffect = 'account-creation' | 'tab-click';

const SOUND_FILE_STEMS: Record<SoundEffect, readonly string[]> = {
  'account-creation': [
    'account-creation',
    'account-created',
    'create-account',
    'new-account',
    'signup',
    'register',
    'game-notification',
  ],
  'tab-click': [
    'tab-click',
    'mission-tab-click',
    'missions-tab-click',
    'click-tab',
    'sound-effect1',
  ],
};

const normalizeStem = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, '');

let soundEffectsPromise: Promise<Record<SoundEffect, string | null>> | null = null;
const audioPlayers = new Map<SoundEffect, HTMLAudioElement>();

function dispatchSoundEffectError(message: string): void {
  window.dispatchEvent(
    new CustomEvent('darjeeling-sfx-error', { detail: message })
  );
}

function loadSoundEffectFiles(): Promise<Record<SoundEffect, string | null>> {
  if (!soundEffectsPromise) {
    soundEffectsPromise = fetch('/assets/sfx/manifest.json', {
      cache: 'no-store',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Sound effects could not be loaded (${response.status}).`
          );
        }
        return response.json() as Promise<unknown>;
      })
      .then((files): Record<SoundEffect, string | null> => {
        if (
          !Array.isArray(files) ||
          !files.every(
            (file): file is string =>
              typeof file === 'string' &&
              file.startsWith('/assets/sfx/') &&
              /\.wav$/i.test(file)
          )
        ) {
          throw new Error('The sound effects manifest is invalid.');
        }

        const normalizedFiles = new Map(
          files.map((file) => {
            const filename = decodeURIComponent(file.split('/').pop() ?? '');
            return [normalizeStem(filename.replace(/\.wav$/i, '')), file];
          })
        );

        return {
          'account-creation':
            SOUND_FILE_STEMS['account-creation']
              .map((stem) => normalizedFiles.get(normalizeStem(stem)))
              .find((file): file is string => Boolean(file)) ?? null,
          'tab-click':
            SOUND_FILE_STEMS['tab-click']
              .map((stem) => normalizedFiles.get(normalizeStem(stem)))
              .find((file): file is string => Boolean(file)) ?? null,
        };
      })
      .catch((error: unknown) => {
        soundEffectsPromise = null;
        throw error;
      });
  }
  return soundEffectsPromise;
}

export async function preloadSoundEffects(): Promise<void> {
  const files = await loadSoundEffectFiles();
  for (const effect of ['account-creation', 'tab-click'] as const) {
    const source = files[effect];
    if (!source || audioPlayers.has(effect)) continue;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = 0.65;
    audio.src = source;
    audio.load();
    audioPlayers.set(effect, audio);
  }
}

export async function playSoundEffect(
  effect: SoundEffect,
  enabled: boolean
): Promise<void> {
  if (!enabled) return;
  try {
    await preloadSoundEffects();
    const audio = audioPlayers.get(effect);
    if (!audio) return;
    audio.currentTime = 0;
    await audio.play();
  } catch (error) {
    if (error instanceof Error && error.name === 'NotAllowedError') return;
    dispatchSoundEffectError(
      error instanceof Error ? error.message : 'A sound effect could not play.'
    );
  }
}
