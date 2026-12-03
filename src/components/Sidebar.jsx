import { NavLink } from 'react-router-dom';
import { Heart, Home, Music2, Search } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/favorites', label: 'Favorites', icon: Heart },
];

// Desktop sidebar; collapses into the Navbar on smaller screens.
export default function Sidebar() {
  return (
    <aside
      className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 border-r border-zinc-800/70 lg:block"
      aria-label="Secondary"
    >
      <nav className="space-y-1 px-3 py-6">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                isActive
                  ? 'bg-surface-2 font-medium text-white'
                  : 'text-zinc-400 hover:bg-surface hover:text-zinc-100'
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
        <div className="mt-8 rounded-xl border border-zinc-800 bg-surface p-4 text-xs leading-relaxed text-zinc-500">
          <Music2 className="mb-2 text-accent-2" size={18} aria-hidden="true" />
          Music data provided by the{' '}
          <a
            href="https://developers.deezer.com/api"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-300 underline hover:text-white"
          >
            Deezer public API
          </a>
          . Track previews are 30-second clips.
        </div>
      </nav>
    </aside>
  );
}
