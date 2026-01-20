// useAccentColor.ts
// Custom hook for managing accent color with REAL-TIME updates (NO REFRESH NEEDED!)

import { useState, useEffect, useCallback } from 'react';

interface ColorShades {
  light: string;
  medium: string;
  dark: string;
  solid: string;
  gradient: string;
  gradientLight: string;
}

// Helper function to adjust color brightness
const adjustColor = (hex: string, amount: number): string => {
  // Handle invalid hex
  if (!hex || hex.length < 7) return '#10b981';
  
  try {
    const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amount));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  } catch {
    return '#10b981';
  }
};

// Function to generate color shades
const getColorShades = (hex: string): ColorShades => {
  // Handle invalid hex
  if (!hex || hex.length < 7) {
    hex = '#10b981';
  }

  try {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    return {
      light: `rgba(${r}, ${g}, ${b}, 0.1)`,
      medium: `rgba(${r}, ${g}, ${b}, 0.2)`,
      dark: `rgba(${r}, ${g}, ${b}, 0.3)`,
      solid: hex,
      gradient: `linear-gradient(135deg, ${hex} 0%, ${adjustColor(hex, -20)} 100%)`,
      gradientLight: `linear-gradient(135deg, ${adjustColor(hex, 40)} 0%, ${adjustColor(hex, 20)} 100%)`,
    };
  } catch {
    return {
      light: 'rgba(16, 185, 129, 0.1)',
      medium: 'rgba(16, 185, 129, 0.2)',
      dark: 'rgba(16, 185, 129, 0.3)',
      solid: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      gradientLight: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)',
    };
  }
};

// Get initial color from localStorage
const getInitialColor = (): string => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('accent-color');
    if (saved && saved.startsWith('#') && saved.length === 7) {
      return saved;
    }
  }
  return '#10b981';
};

export const useAccentColor = () => {
  const [accentColor, setAccentColorState] = useState<string>(getInitialColor);
  const [colorShades, setColorShades] = useState<ColorShades>(() => getColorShades(getInitialColor()));

  // Update color shades when accent color changes
  useEffect(() => {
    setColorShades(getColorShades(accentColor));
  }, [accentColor]);

  // Listen for color changes from ColorCustomizerModal or other components
  useEffect(() => {
    // Handler for custom event (from setAccentColor function)
    const handleColorChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ color: string }>;
      const newColor = customEvent.detail?.color;
      if (newColor && newColor !== accentColor && newColor.startsWith('#')) {
        console.log('Color changed via event:', newColor);
        setAccentColorState(newColor);
      }
    };

    // Handler for storage event (from different tabs)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'accent-color' && event.newValue && event.newValue.startsWith('#')) {
        console.log('Color changed via storage:', event.newValue);
        setAccentColorState(event.newValue);
      }
    };

    // Polling fallback - check localStorage every 500ms
    // This ensures color updates even if events don't fire properly
    const pollInterval = setInterval(() => {
      const storedColor = localStorage.getItem('accent-color');
      if (storedColor && storedColor !== accentColor && storedColor.startsWith('#')) {
        console.log('Color changed via polling:', storedColor);
        setAccentColorState(storedColor);
      }
    }, 500);

    // Listen for custom event
    window.addEventListener('accentColorChanged', handleColorChange);
    
    // Listen for storage event (different tabs)
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('accentColorChanged', handleColorChange);
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(pollInterval);
    };
  }, [accentColor]);

  // Function to set accent color (can be used directly from components)
  const setAccentColor = useCallback((color: string) => {
    if (!color || !color.startsWith('#')) return;
    
    console.log('Setting accent color:', color);
    
    // Save to localStorage
    localStorage.setItem('accent-color', color);
    
    // Update state immediately
    setAccentColorState(color);
    
    // Update CSS variables
    document.documentElement.style.setProperty('--theme-accent-500', color);
    document.documentElement.style.setProperty('--theme-emerald-500', color);
    
    // Dispatch event for other components
    window.dispatchEvent(new CustomEvent('accentColorChanged', { 
      detail: { color },
      bubbles: true 
    }));
  }, []);

  return {
    accentColor,
    setAccentColor,
    colorShades,
    adjustColor,
  };
};

export default useAccentColor;

// ============================================
// PENTING: Gunakan fungsi ini di ColorCustomizerModal!
// ============================================
// 
// Di ColorCustomizerModal, ketika user click Save atau pilih warna:
//
// import useAccentColor from '../hooks/useAccentColor';
//
// function ColorCustomizerModal({ isOpen, onClose }) {
//   const { setAccentColor } = useAccentColor();
//   
//   const handleSave = (selectedColor: string) => {
//     setAccentColor(selectedColor);  // <-- Ini akan update semua komponen LANGSUNG!
//     onClose();
//   };
//   
//   // atau jika pakai state lokal:
//   const [tempColor, setTempColor] = useState('#10b981');
//   
//   const handleColorClick = (color: string) => {
//     setTempColor(color);
//     setAccentColor(color); // Update langsung tanpa perlu klik Save
//   };
// }