import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import ArtistDetail from './pages/ArtistDetail.jsx';
import AlbumDetail from './pages/AlbumDetail.jsx';
import TrackDetail from './pages/TrackDetail.jsx';
import Favorites from './pages/Favorites.jsx';
import { PreviewProvider } from './hooks/usePreviewPlayer.jsx';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <PreviewProvider>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="mx-auto flex w-full max-w-7xl flex-1">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 pb-24 sm:px-6">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<Search />} />
              <Route path="/artist/:id" element={<ArtistDetail />} />
              <Route path="/album/:id" element={<AlbumDetail />} />
              <Route path="/track/:id" element={<TrackDetail />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
        </div>
      </div>
    </PreviewProvider>
  );
}
