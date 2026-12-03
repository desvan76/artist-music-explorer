import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import ImageWithFallback from '../components/ImageWithFallback';
import { formatDuration } from '../utils/formatters';

const PreviewContext = createContext(null);

export function PreviewProvider({ children }) {
  const audioRef = useRef(null);
  const [current, setCurrent] = useState(null); // track object
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const play = useCallback((track) => {
    if (!track?.preview) return;
    const sameTrack =
      current && String(current.id) === String(track.id);
    if (sameTrack) {
      // toggle
      if (audioRef.current.paused) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
      return;
    }
    setCurrent(track);
    // set src after render via effect when `current` changes
  }, [current]);

  // When `current` changes, load and play the new preview.
  useEffect(() => {
    if (!current?.preview) return;
    const audio = audioRef.current;
    audio.src = current.preview;
    audio.currentTime = 0;
    audio.play().catch(() => setPlaying(false));
  }, [current]);

  useEffect(() => {
    const audio = audioRef.current;
    const onTime = () => setElapsed(audio.currentTime);
    const onEnd = () => {
      setPlaying(false);
      setElapsed(0);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
    };
  }, []);

  const close = useCallback(() => {
    audioRef.current.pause();
    audioRef.current.removeAttribute('src');
    setCurrent(null);
    setPlaying(false);
    setElapsed(0);
  }, []);

  return (
    <PreviewContext.Provider value={{ current, play, close, playing }}>
      {children}
      {/* Global sticky preview player */}
      <audio ref={audioRef} preload="none" />
      {current && (
        <div
          className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-800 bg-surface/95 backdrop-blur"
          role="region"
          aria-label="Track preview player"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
            <ImageWithFallback
              src={current.album?.cover_small || current.album?.cover}
              alt=""
              className="h-11 w-11 rounded object-cover"
              iconSize={18}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-100">{current.title}</p>
              <p className="truncate text-xs text-zinc-500">
                {current.artist?.name} • 30s preview • {formatDuration(Math.floor(elapsed))}
              </p>
              <div
                className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-800"
                role="progressbar"
                aria-label="Preview progress"
                aria-valuenow={Math.round((elapsed / 30) * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-accent-2 transition-all"
                  style={{ width: `${Math.min(100, (elapsed / 30) * 100)}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                audioRef.current.paused
                  ? audioRef.current.play().catch(() => {})
                  : audioRef.current.pause()
              }
              aria-label={playing ? 'Pause preview' : 'Play preview'}
              className="rounded-full bg-accent-2 p-2.5 text-white transition hover:opacity-90"
            >
              {playing ? (
                <Pause size={18} aria-hidden="true" />
              ) : (
                <Play size={18} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={close}
              aria-label="Close preview"
              className="rounded-full p-2 text-zinc-400 transition hover:text-white"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </PreviewContext.Provider>
  );
}

export function usePreviewPlayer() {
  const ctx = useContext(PreviewContext);
  if (!ctx) throw new Error('usePreviewPlayer must be used within PreviewProvider');
  return ctx;
}
