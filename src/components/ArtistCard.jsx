import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import ImageWithFallback from './ImageWithFallback';
import { formatFans } from '../utils/formatters';

export default function ArtistCard({ artist, isFavorite, onToggleFavorite }) {
  if (!artist || artist.id == null) return null;
  const fav = Boolean(isFavorite);

  return (
    <div className="card-lift group relative rounded-xl border border-zinc-800/60 bg-surface p-3">
      <button
        type="button"
        onClick={() => onToggleFavorite?.(artist)}
        aria-label={fav ? `Remove ${artist.name} from favorites` : `Add ${artist.name} to favorites`}
        aria-pressed={fav}
        className={`absolute top-4 right-4 z-10 rounded-full p-2 backdrop-blur transition ${
          fav
            ? 'bg-accent-2 text-white opacity-100'
            : 'bg-black/50 text-zinc-300 opacity-0 group-hover:opacity-100 hover:text-white focus-visible:opacity-100'
        }`}
      >
        <Heart size={16} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>

      <Link
        to={`/artist/${artist.id}`}
        className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-2 rounded-xl"
      >
        <ImageWithFallback
          src={artist.picture_medium || artist.picture}
          alt={artist.name}
          className="aspect-square w-full rounded-full object-cover"
          iconSize={40}
        />
        <h3 className="mt-3 truncate text-sm font-semibold text-zinc-100 group-hover:text-white">
          {artist.name}
        </h3>
        {artist.nb_fan > 0 || artist.nb_fans > 0 ? (
          <p className="mt-0.5 text-xs text-zinc-500">
            {formatFans(artist.nb_fan ?? artist.nb_fans)}
          </p>
        ) : null}
      </Link>
    </div>
  );
}
