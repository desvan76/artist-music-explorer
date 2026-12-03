import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Disc3, Heart, Home, Menu, Search as SearchIcon, X } from 'lucide-react';
import SearchBar from './SearchBar';

const links = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Search', icon: SearchIcon },
  { to: '/favorites', label: 'Favorites', icon: Heart },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const isActive = (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/70 bg-base/90 backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6"
        aria-label="Main"
      >
        <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Artist Explorer home">
          <Disc3 className="text-accent-2" size={26} aria-hidden="true" />
          <span className="hidden text-lg font-bold tracking-tight sm:inline">
            Artist<span className="text-gradient">Explorer</span>
          </span>
        </Link>

        <div className="hidden flex-1 justify-center md:flex">
          <SearchBar />
        </div>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                aria-current={isActive(to) ? 'page' : undefined}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm transition ${
                  isActive(to)
                    ? 'bg-surface-2 font-medium text-white'
                    : 'text-zinc-400 hover:bg-surface hover:text-zinc-100'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="rounded-lg p-2 text-zinc-300 hover:bg-surface md:hidden"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-zinc-800/70 px-4 pb-4 md:hidden">
          <div className="pt-3">
            <SearchBar
              onQuery={(q) => {
                setOpen(false);
                navigate(`/search?q=${encodeURIComponent(q)}`);
              }}
            />
          </div>
          <ul className="mt-3 space-y-1">
            {links.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(to) ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                    isActive(to) ? 'bg-surface-2 font-medium text-white' : 'text-zinc-300'
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
