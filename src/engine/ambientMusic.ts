let audioPlayer: HTMLAudioElement | null = null;
let musicTracks: string[] = [];
let currentTrackIndex = 0;
let musicEnabled = false;

export async function loadAvailableMusicTracks(): Promise<string[]> {
  const response = await fetch('/assets/music/manifest.json', {
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Music library could not be loaded (${response.status}).`);
  }

  const tracks: unknown = await response.json();
  if (
    !Array.isArray(tracks) ||
    !tracks.every((track) => typeof track === 'string')
  ) {
    throw new Error('Music library manifest is invalid.');
  }
  return tracks;
}

function playNextTrack(): void {
  if (!musicEnabled || !audioPlayer || musicTracks.length === 0) return;
  currentTrackIndex = (currentTrackIndex + 1) % musicTracks.length;
  audioPlayer.src = musicTracks[currentTrackIndex];
  void audioPlayer.play().catch((error: unknown) => {
    musicEnabled = false;
    audioPlayer?.pause();
    const message =
      error instanceof Error ? error.message : 'The music track could not play.';
    window.dispatchEvent(
      new CustomEvent('darjeeling-music-error', { detail: message })
    );
  });
}

export async function setAmbientMusicEnabled(
  enabled: boolean,
  tracks: string[] = []
): Promise<void> {
  if (!enabled) {
    musicEnabled = false;
    if (audioPlayer) {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
      audioPlayer.removeAttribute('src');
      audioPlayer.load();
    }
    return;
  }

  if (tracks.length === 0) {
    throw new Error('Add an audio track to public/assets/music/ to enable music.');
  }

  if (!audioPlayer) {
    audioPlayer = new Audio();
    audioPlayer.volume = 0.3;
    audioPlayer.addEventListener('ended', playNextTrack);
  }

  musicTracks = [...new Set(tracks)];
  currentTrackIndex = 0;
  musicEnabled = true;
  audioPlayer.src = musicTracks[currentTrackIndex];
  try {
    await audioPlayer.play();
  } catch (error) {
    musicEnabled = false;
    audioPlayer.pause();
    throw error;
  }
}
