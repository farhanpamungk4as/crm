# Dokumentasi Global Theme System

## Struktur File

```
src/
├── contexts/
│   └── ThemeContext.tsx         # Context dan Provider untuk theme
├── style/
│   └── theme.css                # CSS Variables untuk dark/light mode
└── pages/
    └── dashboard.tsx            # Contoh penggunaan
```

## Cara Penggunaan

### 1. Di Halaman/Komponen Baru

Untuk menggunakan dark mode di halaman atau komponen baru, cukup import hook `useTheme`:

```tsx
import { useTheme } from '../contexts/ThemeContext';

export default function MyNewPage() {
  const { isDark, toggleTheme, theme, setTheme } = useTheme();

  return (
    <div className={`p-4 ${isDark ? 'bg-neutral-900' : 'bg-white'}`}>
      <h1 className={isDark ? 'text-white' : 'text-gray-900'}>
        Hello World
      </h1>

      <button onClick={toggleTheme}>
        Toggle Theme
      </button>
    </div>
  );
}
```

### 2. API Hook useTheme

Hook `useTheme` menyediakan:

- `theme`: `'light' | 'dark'` - String theme saat ini
- `isDark`: `boolean` - Shortcut untuk mengecek apakah dark mode
- `toggleTheme()`: Function untuk toggle antara light/dark
- `setTheme(theme)`: Function untuk set theme specific ('light' atau 'dark')

### 3. Menggunakan CSS Variables (Opsional)

Selain Tailwind CSS, Anda juga bisa menggunakan CSS variables yang sudah didefinisikan di `theme.css`:

```tsx
// Menggunakan utility classes
<div className="theme-bg-primary theme-text-primary">
  Konten
</div>

// Atau langsung di CSS/inline style
<div style={{ backgroundColor: 'var(--theme-bg-primary)' }}>
  Konten
</div>
```

### 4. CSS Variables yang Tersedia

#### Background Colors
- `--theme-bg-primary`: Background utama
- `--theme-bg-secondary`: Background sekunder
- `--theme-bg-card`: Background untuk card

#### Text Colors
- `--theme-text-primary`: Text utama
- `--theme-text-secondary`: Text sekunder
- `--theme-text-tertiary`: Text tertiary

#### Border Colors
- `--theme-border-primary`: Border utama
- `--theme-border-secondary`: Border sekunder

#### Hover States
- `--theme-hover-bg`: Background saat hover
- `--theme-hover-border`: Border saat hover

## Fitur Tambahan

### Persistent Theme
Theme akan otomatis disimpan ke `localStorage`, sehingga preferensi user akan tetap ada setelah refresh halaman.

### Smooth Transitions
Semua perubahan warna akan memiliki smooth transition otomatis (0.2s ease).

### Class-based Approach
Theme menggunakan class `.dark` pada `document.documentElement`, sehingga kompatibel dengan berbagai CSS framework.

## Contoh Pattern yang Umum

### Pattern 1: Background dengan border
```tsx
<div className={`rounded-lg p-4 ${
  isDark ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-gray-200'
}`}>
  Content
</div>
```

### Pattern 2: Text dengan hover
```tsx
<button className={`px-4 py-2 ${
  isDark
    ? 'text-gray-400 hover:bg-neutral-800'
    : 'text-gray-600 hover:bg-gray-50'
}`}>
  Button
</button>
```

### Pattern 3: Active state
```tsx
<button className={`px-4 py-2 ${
  isDark
    ? 'bg-emerald-900 text-emerald-400'
    : 'bg-emerald-50 text-emerald-600'
}`}>
  Active Button
</button>
```

## Tidak Perlu Lagi

❌ **TIDAK** perlu menulis di setiap komponen:
```tsx
const [isDark, setIsDark] = useState(false);
```

✅ **CUKUP** gunakan hook:
```tsx
const { isDark } = useTheme();
```

## Tips

1. **Konsistensi**: Gunakan pola warna yang sama di seluruh aplikasi
2. **Performance**: Hook ini sangat ringan karena menggunakan Context API
3. **Tailwind First**: Prioritaskan Tailwind CSS classes, CSS variables hanya untuk kasus khusus
4. **Type Safety**: Semua types sudah didefinisikan dengan TypeScript
