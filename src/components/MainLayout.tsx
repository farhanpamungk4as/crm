import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

export default function MainLayout() {
  return (
    <div className="flex h-screen theme-bg-primary">
      {/* Sidebar - Render 1x saja, tidak akan re-render */}
      <Sidebar />

      <div className="flex-1 overflow-auto flex flex-col">
        {/* Navbar - Render 1x saja, tidak akan re-render */}
        <Navbar />

        {/* Content Area - Hanya bagian ini yang berubah */}
        <main 
          style={{
            flex: 1,
            padding: '24px',
            background: 'var(--theme-bg-primary)',
          }}
        >
          {/* Outlet = Tempat konten halaman di-render */}
          <Outlet />
        </main>

        {/* Footer - Render 1x saja, tidak akan re-render */}
        <Footer />
      </div>
    </div>
  );
}