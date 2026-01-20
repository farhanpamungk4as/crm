// colorUtils.ts
// Utility functions for managing accent colors across the application

/**
 * Save accent color to localStorage and dispatch event for real-time update
 * NO REFRESH NEEDED - uses custom event system
 */
export const setAccentColor = (color: string) => {
  localStorage.setItem('accent-color', color);
  
  // Update CSS variables immediately
  document.documentElement.style.setProperty('--theme-accent-500', color);
  document.documentElement.style.setProperty('--theme-emerald-500', color);
  
  // Generate and set color shades as CSS variables
  const shades = generateColorShades(color);
  Object.entries(shades).forEach(([key, value]) => {
    document.documentElement.style.setProperty(`--theme-accent-${key}`, value);
  });
  
  // Dispatch custom event for components in the same tab (NO REFRESH NEEDED)
  window.dispatchEvent(new CustomEvent('accentColorChanged', { 
    detail: { color },
    bubbles: true 
  }));
};

/**
 * Generate color shades from hex
 */
export const generateColorShades = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  return {
    '50': `rgba(${r}, ${g}, ${b}, 0.05)`,
    '100': `rgba(${r}, ${g}, ${b}, 0.1)`,
    '200': `rgba(${r}, ${g}, ${b}, 0.2)`,
    '300': `rgba(${r}, ${g}, ${b}, 0.3)`,
    '400': `rgba(${r}, ${g}, ${b}, 0.4)`,
    '500': hex,
    '600': adjustBrightness(hex, -20),
    '700': adjustBrightness(hex, -40),
    '800': adjustBrightness(hex, -60),
    '900': adjustBrightness(hex, -80),
  };
};

/**
 * Get current accent color from localStorage or default
 */
export const getAccentColor = (): string => {
  return localStorage.getItem('accent-color') || '#10b981';
};

/**
 * Preset color options
 */
export const colorPresets = [
  { name: 'Emerald', value: '#10b981', description: 'Default green' },
  { name: 'Blue', value: '#3b82f6', description: 'Ocean blue' },
  { name: 'Purple', value: '#8b5cf6', description: 'Royal purple' },
  { name: 'Pink', value: '#ec4899', description: 'Hot pink' },
  { name: 'Red', value: '#ef4444', description: 'Vibrant red' },
  { name: 'Orange', value: '#f97316', description: 'Sunset orange' },
  { name: 'Yellow', value: '#eab308', description: 'Golden yellow' },
  { name: 'Teal', value: '#14b8a6', description: 'Ocean teal' },
  { name: 'Cyan', value: '#06b6d4', description: 'Sky cyan' },
  { name: 'Indigo', value: '#6366f1', description: 'Deep indigo' },
  { name: 'Rose', value: '#f43f5e', description: 'Rose red' },
  { name: 'Slate', value: '#64748b', description: 'Cool slate' },
];

/**
 * Generate color shades from a hex color
 */
export const getColorShades = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);

  return {
    50: `rgba(${r}, ${g}, ${b}, 0.05)`,
    100: `rgba(${r}, ${g}, ${b}, 0.1)`,
    200: `rgba(${r}, ${g}, ${b}, 0.2)`,
    300: `rgba(${r}, ${g}, ${b}, 0.3)`,
    400: `rgba(${r}, ${g}, ${b}, 0.4)`,
    500: hex,
    600: adjustBrightness(hex, -20),
    700: adjustBrightness(hex, -40),
    800: adjustBrightness(hex, -60),
    900: adjustBrightness(hex, -80),
  };
};

/**
 * Adjust color brightness
 */
export const adjustBrightness = (hex: string, amount: number): string => {
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amount));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

/**
 * Check if color is light or dark
 */
export const isLightColor = (hex: string): boolean => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5;
};