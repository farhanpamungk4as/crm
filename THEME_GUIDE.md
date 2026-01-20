# 🎨 Theme System Guide

## Apakah Toggle Sudah Global?

**✅ YA! Toggle sudah global** dan bisa dipakai di semua page tanpa perlu setup ulang.

### Cara Kerja:
1. **ThemeProvider** dibungkus di [main.tsx:10](src/main.tsx#L10) - ini membuat theme context tersedia di seluruh aplikasi
2. **Persistent** - Theme tersimpan di localStorage, jadi tetap ingat pilihan user
3. **Auto Class** - Otomatis menambah class `.dark` ke `<html>` element

### Cara Pakai di Page Baru:

```tsx
import { useTheme } from '../contexts/ThemeContext';

export default function YourPage() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div>
      <button onClick={toggleTheme}>
        {isDark ? 'Light Mode' : 'Dark Mode'}
      </button>
    </div>
  );
}
```

---

## 🚀 Enhancement yang Sudah Dilakukan

### 1. **Enhanced CSS Variables** ([theme.css](src/style/theme.css))

Sistem CSS variables lengkap yang otomatis berubah saat toggle dark mode:

#### Background Colors:
```css
--theme-bg-primary       /* Main background */
--theme-bg-secondary     /* Cards, panels */
--theme-bg-tertiary      /* Subtle backgrounds */
--theme-bg-card          /* Card backgrounds */
--theme-bg-hover         /* Hover states */
--theme-bg-sidebar       /* Sidebar background */
```

#### Text Colors:
```css
--theme-text-primary     /* Main text */
--theme-text-secondary   /* Secondary text */
--theme-text-tertiary    /* Tertiary text */
--theme-text-muted       /* Muted text */
```

#### Border & Shadows:
```css
--theme-border-primary
--theme-border-secondary
--theme-shadow-sm
--theme-shadow-md
--theme-shadow-lg
```

#### Color Shades:
```css
--theme-neutral-50 to --theme-neutral-900
--theme-gray-50 to --theme-gray-900
```

### 2. **Utility Classes**

Gunakan utility classes untuk styling yang konsisten:

```tsx
// Background
<div className="theme-bg-primary">
<div className="theme-bg-card">

// Text
<h1 className="theme-text-primary">
<p className="theme-text-secondary">

// Borders
<div className="border theme-border">

// Interactive
<button className="theme-hover">
<button className="theme-button">

// Cards
<div className="theme-card">

// Inputs
<input className="theme-input" />

// Shadows
<div className="theme-shadow-md">
```

---

## 📋 Best Practices

### ❌ **JANGAN** (Old Way - Tidak Efisien):

```tsx
// Jangan pakai conditional styling di JSX
<div className={`bg-white ${isDark ? 'dark:bg-black' : ''}`}>
<p className={`${isDark ? 'text-white' : 'text-black'}`}>

// Terlalu banyak repetisi dan susah maintain
```

### ✅ **LAKUKAN** (New Way - Best Practice):

```tsx
// Gunakan utility classes dari theme.css
<div className="theme-bg-card">
  <p className="theme-text-primary">Hello</p>
  <button className="theme-button theme-hover">
    Click me
  </button>
</div>

// Atau gunakan CSS variables di inline style (untuk value dinamis)
<div style={{ backgroundColor: 'var(--theme-bg-card)' }}>
```

---

## 🎯 Contoh Implementasi

### Page Settings (Best Practice)

Lihat [settings.tsx](src/pages/settings.tsx) untuk contoh lengkap implementasi yang benar:

**Highlights:**
- ✅ Tidak ada conditional `isDark ? '...' : '...'` di JSX
- ✅ Semua styling pakai utility classes atau CSS variables
- ✅ Clean, readable, dan maintainable
- ✅ Otomatis responsive terhadap theme changes

```tsx
// Contoh dari settings.tsx
<div className="theme-bg-primary">
  <div className="theme-card">
    <h1 className="theme-text-primary">Settings</h1>
    <p className="theme-text-secondary">Description</p>
    <button className="theme-button theme-hover">
      Save
    </button>
  </div>
</div>
```

### Page Dashboard (Needs Refactoring)

[dashboard.tsx](src/pages/dashboard.tsx) masih menggunakan old way dengan banyak conditional:

```tsx
// Old way (line 10-11)
<div className={`flex h-screen ${isDark ? 'bg-black' : 'bg-gray-50'}`}>
  <div className={`w-64 border-r ${isDark ? 'bg-neutral-900' : 'bg-white'}`}>
```

**Bisa direfactor jadi:**

```tsx
// New way
<div className="flex h-screen theme-bg-primary">
  <div className="w-64 border-r theme-bg-sidebar theme-border">
```

---

## 🔧 Cara Extend Theme

### Menambah CSS Variable Baru:

Edit [theme.css](src/style/theme.css):

```css
:root {
  --theme-custom-color: #your-light-color;
}

.dark {
  --theme-custom-color: #your-dark-color;
}

/* Tambah utility class */
.theme-custom {
  color: var(--theme-custom-color);
}
```

### Menggunakan di Component:

```tsx
// Pakai utility class
<div className="theme-custom">Text</div>

// Atau pakai CSS variable langsung
<div style={{ color: 'var(--theme-custom-color)' }}>Text</div>
```

---

## 📊 Comparison

| Aspek | Old Way (Dashboard) | New Way (Settings) |
|-------|-------------------|-------------------|
| **Code Clarity** | ❌ Banyak conditional di JSX | ✅ Clean utility classes |
| **Maintainability** | ❌ Hard to maintain | ✅ Easy to maintain |
| **Performance** | ⚠️ Re-render saat theme change | ✅ CSS handles changes |
| **Consistency** | ❌ Bisa berbeda antar page | ✅ Konsisten di semua page |
| **Bundle Size** | ❌ Larger JSX | ✅ Smaller JSX |

---

## 🎨 Tailwind CSS Integration

Sistem ini **tidak mengganggu** Tailwind CSS. Anda masih bisa pakai:

```tsx
<div className="flex items-center gap-4 p-4 rounded-lg theme-bg-card">
  {/* Tailwind classes + theme classes works together */}
</div>
```

---

## 🚀 Next Steps

1. **Refactor Dashboard** - Update [dashboard.tsx](src/pages/dashboard.tsx) untuk pakai CSS variables
2. **Create More Pages** - Gunakan [settings.tsx](src/pages/settings.tsx) sebagai template
3. **Add More Variables** - Extend [theme.css](src/style/theme.css) sesuai kebutuhan
4. **Create Components** - Buat reusable components yang sudah theme-aware

---

## 🎯 Quick Reference

```tsx
// Import theme hook
import { useTheme } from '../contexts/ThemeContext';

// Get theme state & toggle
const { isDark, toggleTheme, theme, setTheme } = useTheme();

// Toggle button
<button onClick={toggleTheme}>
  {isDark ? <Sun /> : <Moon />}
</button>

// Styling dengan utility classes
<div className="theme-bg-card theme-shadow-md">
  <h1 className="theme-text-primary">Title</h1>
  <p className="theme-text-secondary">Description</p>
  <button className="theme-button theme-hover">Action</button>
</div>
```

---

**Kesimpulan:**
Toggle sudah global dan siap pakai! Tinggal import `useTheme()` dan gunakan utility classes dari `theme.css` untuk styling yang konsisten dan maintainable. 🎉
