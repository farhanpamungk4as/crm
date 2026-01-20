// src/contexts/ColorContext.tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface ColorContextType {
  accentColor: string;
  setAccentColor: (color: string) => void;
  resetColor: () => void;
}

const ColorContext = createContext<ColorContextType | undefined>(undefined);

const DEFAULT_COLOR = '#10b981'; // Emerald-500

export function ColorProvider({ children }: { children: ReactNode }) {
  const [accentColor, setAccentColorState] = useState<string>(() => {
    const saved = localStorage.getItem('accent_color');
    return saved || DEFAULT_COLOR;
  });

  useEffect(() => {
    // Apply color to CSS variables
    document.documentElement.style.setProperty('--theme-emerald-500', accentColor);
    document.documentElement.style.setProperty('--theme-border-focus', accentColor);
    
    // Save to localStorage
    localStorage.setItem('accent_color', accentColor);
  }, [accentColor]);

  const setAccentColor = (color: string) => {
    setAccentColorState(color);
  };

  const resetColor = () => {
    setAccentColorState(DEFAULT_COLOR);
    localStorage.removeItem('accent_color');
  };

  return (
    <ColorContext.Provider value={{ accentColor, setAccentColor, resetColor }}>
      {children}
    </ColorContext.Provider>
  );
}

export function useColor() {
  const context = useContext(ColorContext);
  if (!context) {
    throw new Error('useColor must be used within ColorProvider');
  }
  return context;
}