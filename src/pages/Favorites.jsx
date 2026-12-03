import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import ArtistCard from '../components/ArtistCard.jsx';
import { EmptyState } from '../components/StateMessages.jsx';
import { useFavorites } from '../hooks/useFavorites.js';
import { formatFans } from '../utils/formatters';

export default function Favorites() {
  const { favorites, isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    document.title = `Favorites (${favorites.length}) — Artist Explorer`;
  }, [favorites.length]);

  return (
    <div className="space-y-6 py-8">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight">
          <Heart className="text-accent-2" size={24} aria-hidden="true" fill="currentColor" />
          Favorite Artists
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {favorites.length === 0
            ? 'Saved artists live here, stored in your browser.'
            : `${favorites.length} saved ${favorites.length === 1 ? 'artist' : 'artists'}, stored in your browser.`}
        </p>
      </div>

      {favorites.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          message={
            <>
              Tap the heart on any artist card to save them here.{' '}
              <Link to="/search" className="underline hover:text-zinc-300">
                Start exploring →
              </Link>
            </>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {favorites.map((artist) => (
            <div key={artist.id} className="relative">
              <ArtistCard
                artist={artist}
                isFavorite={isFavorite(artist.id)}
                onToggleFavorite={toggleFavorite}
              />
              <button
                type="button"
                onClick={() => toggleFavorite(artist)}
                aria-label={`Remove ${artist.name} from favorites`}
                className="absolute bottom-3 right-3 rounded-full bg-black/60 p-2 text-zinc-400 backdrop-blur transition hover:text-red-400"
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
              <p className="sr-only">{formatFans(artist.nb_fan)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
