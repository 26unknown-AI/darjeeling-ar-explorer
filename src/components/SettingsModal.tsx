import React, { useEffect, useState } from 'react';
import { AlertTriangle, Grip, Settings, X } from 'lucide-react';
import { loadAvailableMusicTracks } from '../engine/ambientMusic';
import { useDraggablePanel } from '../hooks/useDraggablePanel';

export interface GameSettings {
  musicEnabled: boolean;
  soundEffectsEnabled: boolean;
  showCameraFeed: boolean;
}

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (settings: GameSettings) => void;
  onToggleMusic: (enabled: boolean, tracks: string[]) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onChange,
  onToggleMusic,
  onDeleteAccount,
  onClose,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [musicTracks, setMusicTracks] = useState<string[] | null>(null);
  const [musicLibraryError, setMusicLibraryError] = useState<string | null>(
    null
  );
  const { panelRef, dragStyle, dragHandleProps } =
    useDraggablePanel<HTMLElement>();

  useEffect(() => {
    let active = true;
    loadAvailableMusicTracks()
      .then((tracks) => {
        if (active) setMusicTracks(tracks);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setMusicLibraryError(
          reason instanceof Error ? reason.message : 'Music library could not be loaded.'
        );
        setMusicTracks([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleMusicChange = async () => {
    setError(null);
    setBusy(true);
    try {
      await onToggleMusic(!settings.musicEnabled, musicTracks ?? []);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Music setting could not be changed.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setError(null);
    setBusy(true);
    try {
      await onDeleteAccount();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : 'Account deletion failed.'
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleClass = (enabled: boolean) =>
    `relative h-6 w-11 rounded-full transition ${
      enabled ? 'bg-emerald-700' : 'bg-stone-300'
    }`;

  return (
    <div className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 p-2 backdrop-blur-md sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        ref={panelRef}
        style={dragStyle}
        className="my-auto max-h-[calc(100%_-_1rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-3xl border border-white/15 bg-slate-950/90 p-4 text-white shadow-2xl backdrop-blur-xl sm:p-5"
      >
        <header className="mb-3 flex items-center justify-between sm:mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              {...dragHandleProps}
              aria-label="Drag Settings panel"
              title="Drag to reposition Settings"
              className="touch-none cursor-grab rounded-lg p-1 text-slate-400 hover:bg-white/10 active:cursor-grabbing"
            >
              <Grip className="h-4 w-4" />
            </button>
            <Settings className="h-5 w-5 text-emerald-200" />
            <h2 id="settings-title" className="text-lg font-bold">
              Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="rounded-full p-2 text-slate-300 transition hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="min-w-0 pr-2">
              <p className="text-sm font-semibold">Music</p>
              <p className="text-xs text-slate-400">
                {musicLibraryError
                  ? musicLibraryError
                  : musicTracks === null
                  ? 'Looking for tracks…'
                  : musicTracks.length > 0
                  ? `${musicTracks.length} local track${musicTracks.length === 1 ? '' : 's'} available. Add more in public/assets/music/.`
                  : 'Add MP3, MPEG, OGG, WAV, M4A, AAC, FLAC, or WebM files to public/assets/music/'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.musicEnabled}
              aria-label="Music"
              disabled={busy || !musicTracks || musicTracks.length === 0}
              onClick={handleMusicChange}
              className={`${toggleClass(settings.musicEnabled)} shrink-0`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                  settings.musicEnabled ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="min-w-0 pr-2">
              <p className="text-sm font-semibold">Sound Effects</p>
              <p className="text-xs text-slate-400">
                Account, mission tabs, and collectible sounds
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEffectsEnabled}
              aria-label="Sound Effects"
              onClick={() =>
                onChange({
                  ...settings,
                  soundEffectsEnabled: !settings.soundEffectsEnabled,
                })
              }
              className={`${toggleClass(settings.soundEffectsEnabled)} shrink-0`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                  settings.soundEffectsEnabled ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="min-w-0 pr-2">
              <p className="text-sm font-semibold">Camera Feed</p>
              <p className="text-xs text-slate-400">Show the live AR background</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.showCameraFeed}
              aria-label="Camera Feed"
              onClick={() =>
                onChange({
                  ...settings,
                  showCameraFeed: !settings.showCameraFeed,
                })
              }
              className={`${toggleClass(settings.showCameraFeed)} shrink-0`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                  settings.showCameraFeed ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="mt-4 border-t border-white/10 pt-3 sm:mt-5 sm:pt-4">
          <h3 className="text-sm font-bold text-rose-200">Account</h3>
          {!confirmDelete ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="mt-2 w-full rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              Delete Account &amp; Saved Data
            </button>
          ) : (
            <div className="mt-2 space-y-3 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3">
              <p className="flex items-start gap-2 text-xs text-rose-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                This permanently deletes your account and its saved game progress.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDelete}
                  className="flex-1 rounded-lg bg-rose-700 py-2 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50"
                >
                  {busy ? 'Deleting…' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 rounded-lg border border-white/15 bg-white/5 py-2 text-xs font-semibold text-slate-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-rose-500/10 p-2 text-xs text-rose-200">
            {error}
          </p>
        )}
      </section>
    </div>
  );
};
