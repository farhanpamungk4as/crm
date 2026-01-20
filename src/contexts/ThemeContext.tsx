import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'sepia'; // ✅ TAMBAH 'sepia'

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: (newTheme: Theme) => void; // ✅ UBAH: terima parameter
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Cek localStorage atau default ke 'light'
  const [theme, setThemeState] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    return savedTheme || 'light';
  });

  const isDark = theme === 'dark';

  // Update localStorage dan document class setiap kali theme berubah
  useEffect(() => {
    localStorage.setItem('theme', theme);

    // ✅ UBAH: Remove semua class dulu, baru add yang baru
    document.documentElement.classList.remove('light', 'dark', 'sepia');
    document.documentElement.classList.add(theme);
  }, [theme]);

  // ✅ UBAH: toggleTheme sekarang terima parameter
  const toggleTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  const value: ThemeContextType = {
    theme,
    isDark,
    toggleTheme,
    setTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook untuk menggunakan theme context
export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}