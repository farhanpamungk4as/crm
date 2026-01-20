import { Moon, Sun, Palette } from 'lucide-react'; // ✅ TAMBAH Palette
import { useTheme } from '../contexts/ThemeContext';

/**
 * Komponen reusable untuk toggle theme dengan 3 pilihan
 * Light | Dark | Sepia
 */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme(); // ✅ UBAH: pakai 'theme' bukan 'isDark'

  return (
    <div className="flex items-center border rounded-lg theme-border overflow-hidden">
      {/* Dark Mode */}
      <button
        onClick={() => toggleTheme('dark')}
        className="flex items-center gap-2 px-3 py-2 transition-colors"
        style={{
          backgroundColor: theme === 'dark' ? 'var(--theme-neutral-800)' : 'transparent',
          color: theme === 'dark' ? 'white' : 'var(--theme-text-secondary)'
        }}
        aria-label="Dark mode"
      >
        <Moon className="w-4 h-4" />
        <span className="font-medium" style={{ fontSize: '13px' }}>Dark</span>
      </button>

      {/* Divider */}
      <div className="w-px h-6" style={{ backgroundColor: 'var(--theme-border-primary)' }}></div>

      {/* Light Mode */}
      <button
        onClick={() => toggleTheme('light')}
        className="flex items-center gap-2 px-3 py-2 transition-colors"
        style={{
          backgroundColor: theme === 'light' ? 'var(--theme-gray-300)' : 'transparent',
          color: theme === 'light' ? 'black' : 'var(--theme-text-secondary)'
        }}
        aria-label="Light mode"
      >
        <Sun className="w-4 h-4" />
        <span className="font-medium" style={{ fontSize: '13px' }}>Light</span>
      </button>

      {/* Divider */}
      <div className="w-px h-6" style={{ backgroundColor: 'var(--theme-border-primary)' }}></div>

      {/* Sepia Mode */}
      <button
        onClick={() => toggleTheme('sepia')}
        className="flex items-center gap-2 px-3 py-2 transition-colors"
        style={{
          backgroundColor: theme === 'sepia' ? '#a0826d' : 'transparent',
          color: theme === 'sepia' ? 'white' : 'var(--theme-text-secondary)'
        }}
        aria-label="Sepia mode"
      >
        <Palette className="w-4 h-4" />
        <span className="font-medium" style={{ fontSize: '13px' }}>Sepia</span>
      </button>
    </div>
  );
}