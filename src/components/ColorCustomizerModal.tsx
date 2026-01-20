// ColorCustomizerModal.tsx
// Modal untuk customize warna - Muncul tepat di bawah icon color picker

import { useState, useEffect } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import useAccentColor from '../hooks/useAccentColor';

interface ColorCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement>;
}

// Preset warna yang tersedia - lebih banyak pilihan
const colorPresets = [
  { name: 'Gray', value: '#6b7280' },      // Default abu-abu
  { name: 'Slate', value: '#64748b' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Lime', value: '#84cc16' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Cyan', value: '#06b6d4' },
];

export default function ColorCustomizerModal({ isOpen, onClose, buttonRef }: ColorCustomizerModalProps) {
  const { accentColor, setAccentColor } = useAccentColor();
  const [selectedColor, setSelectedColor] = useState(accentColor);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    setSelectedColor(accentColor);
  }, [accentColor]);

  // Calculate position based on button
  useEffect(() => {
    if (isOpen && buttonRef?.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8, // 8px gap from button
        left: rect.left - 200 // Align to button, adjust for modal width
      });
    }
  }, [isOpen, buttonRef]);

  if (!isOpen) return null;

  const handleColorClick = (color: string) => {
    setSelectedColor(color);
    setAccentColor(color);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setSelectedColor(color);
    setAccentColor(color);
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-[90]"
        onClick={onClose}
      />
      
      {/* Modal - Positioned below button */}
      <div 
        className="fixed z-[100] theme-bg-card rounded-xl border-2 shadow-2xl overflow-hidden"
        style={{ 
          top: `${position.top}px`,
          left: `${position.left}px`,
          width: '300px',
          borderColor: selectedColor,
          boxShadow: `0 20px 40px rgba(0,0,0,0.3), 0 0 0 1px ${selectedColor}20`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header dengan gradient */}
        <div 
          className="px-4 py-3 relative overflow-hidden"
          style={{ 
            background: `linear-gradient(135deg, ${selectedColor}15 0%, ${selectedColor}05 100%)`
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: selectedColor }} />
              <h3 className="font-semibold theme-text-primary text-sm">
                Choose Your Color
              </h3>
            </div>
            
            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-1 rounded-lg transition-all hover:bg-black/10 dark:hover:bg-white/10"
              title="Close"
            >
              <X className="w-4 h-4 theme-text-secondary hover:theme-text-primary" />
            </button>
          </div>
          
          {/* Current color indicator */}
          <div 
            className="absolute right-12 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 border-white shadow-lg"
            style={{ backgroundColor: selectedColor }}
          />
        </div>

        {/* Color Grid */}
        <div className="p-4">
          <div className="grid grid-cols-8 gap-2">
            {colorPresets.map((color) => (
              <button
                key={color.value}
                onClick={() => handleColorClick(color.value)}
                className="relative w-8 h-8 rounded-lg transition-all hover:scale-110 focus:outline-none group"
                style={{ 
                  backgroundColor: color.value,
                  boxShadow: selectedColor === color.value 
                    ? `0 0 0 2px white, 0 0 0 4px ${color.value}` 
                    : '0 2px 4px rgba(0,0,0,0.1)'
                }}
                title={color.name}
              >
                {selectedColor === color.value && (
                  <Check className="w-4 h-4 text-white absolute inset-0 m-auto drop-shadow" />
                )}
                {/* Tooltip on hover */}
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {color.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Color Picker */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 p-2 rounded-lg theme-bg-secondary border theme-border">
            <input
              type="color"
              value={selectedColor}
              onChange={handleCustomColorChange}
              className="w-8 h-8 rounded cursor-pointer border-0 p-0"
            />
            <input
              type="text"
              value={selectedColor}
              onChange={(e) => {
                const val = e.target.value;
                if (val.startsWith('#') && val.length <= 7) {
                  setSelectedColor(val);
                  if (val.length === 7) setAccentColor(val);
                }
              }}
              placeholder="#10b981"
              className="flex-1 bg-transparent text-sm theme-text-primary focus:outline-none font-mono"
            />
            <button
              onClick={() => {
                setSelectedColor('#10b981');
                setAccentColor('#10b981');
              }}
              className="text-xs px-2 py-1 rounded theme-text-tertiary hover:theme-text-primary transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Footer tip */}
        <div 
          className="px-4 py-2 text-xs text-center border-t"
          style={{ 
            borderTopColor: `${selectedColor}30`,
            backgroundColor: `${selectedColor}05`
          }}
        >
          <span className="theme-text-tertiary">
            Color updates instantly ✨
          </span>
        </div>
      </div>
    </>
  );
}