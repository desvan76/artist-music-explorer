import { Link } from 'react-router-dom';
import ImageWithFallback from './ImageWithFallback';
import { formatDate } from '../utils/formatters';

export default function AlbumCard({ album }) {
  if (!album || album.id == null) return null;
  const artistId = album.artist?.id;

  return (
    <div className="card-lift group rounded-xl border border-zinc-800/60 bg-surface p-3">
      <Link
        to={`/album/${album.id}`}
        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-2 rounded-xl"
      >
        <ImageWithFallback
          src={album.cover_medium || album.cover}
          alt={album.title}
          className="aspect-square w-full rounded-lg object-cover"
        />
        <h3 className="mt-3 truncate text-sm font-semibold text-zinc-100">
          {album.title}
        </h3>
        <p className="mt-0.5 truncate text-xs text-zinc-500">
          {artistId ? (
            <Link
              to={`/artist/${artistId}`}
              onClick={(e) => e.stopPropagation()}
              className="hover:text-zinc-300 hover:underline"
            >
              {album.artist?.name}
            </Link>
          ) : (
            album.artist?.name || 'Unknown artist'
          )}
        </p>
        <p className="mt-0.5 text-[11px] text-zinc-600">
          {formatDate(album.release_date)}
          {album.record_type ? ` • ${album.record_type}` : ''}
        </p>
      </Link>
    </div>
  );
}
