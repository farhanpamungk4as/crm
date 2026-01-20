import { Search, Bell, Settings, ChevronRight, Moon, Sun, ChevronDown, LogOut, Phone, MapPin, Building2, Shield, Mail, User, Palette, X, Camera } from 'lucide-react';

import { useTheme } from '../contexts/ThemeContext';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ColorCustomizerModal from './ColorCustomizerModal';
import useAccentColor from '../hooks/useAccentColor';

interface UserData {
  user_id: number;
  token: string;
  username: string;
  sales_code: string;
  full_name: string;
  email: string;
  phone_number: string;
  role: string;
  address: string;
  photo: string;
  api_key: string;
  api_secret: string;
  branch: string[];
  customPhoto?: string;
}

const fontLink = document.createElement('link');
fontLink.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap';
fontLink.rel = 'stylesheet';
if (!document.querySelector(`link[href="${fontLink.href}"]`)) {
  document.head.appendChild(fontLink);
}

const menuData = [
  {
    id: "dashboard",
    title: "Dashboard",
    hasChildren: true,
    children: [{ id: "overview", title: "Overview", path: "/dashboard" }]
  },
  {
    id: "registration",
    title: "Registration",
    path: "/dashboard/registration",
    hasChildren: true,
    children: [{ id: "master_settings", title: "User Registration", path: "/dashboard/registration" }]
  },
  {
    id: "user",
    title: "User",
    hasChildren: true,
    children: [
      { id: "user_list", title: "User List", path: "/dashboard/user/user-list" },
      { id: "employee_list", title: "Employee List", path: "/dashboard/employee/employee-list" }
    ]
  },
  {
    id: "userr",
    title: "Role & Permission",
    hasChildren: true,
    children: [{ id: "role", title: "Role", path: "/dashboard/role/role-list" }]
  },
  {
    id: "Master",
    title: "Master",
    hasChildren: true,
    children: [
      { id: "branch", title: "Branch", path: "/dashboard/branch/branch-list" },
      { id: "division", title: "Division", path: "/dashboard/division/division-list" },
      { id: "sales-person", title: "Sales Person", path: "/dashboard/sales-person/sales-person-list" },
      { id: "sales-tax", title: "Sales Tax & charges", path: "/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list" }
    ]
  },
  {
    id: "items",
    title: "Items",
    hasChildren: true,
    children: [
      { id: "item_list", title: "Item List", path: "/dashboard/item/item-list" },
      { id: "uom", title: "UOM", path: "/dashboard/uom/uom-list" }
    ]
  },
  {
    id: "e-cash",
    title: "E-Cash",
    hasChildren: true,
    children: [
      { id: "e-cash", title: "E-Cash", path: "/dashboard/e-cash/e-cash-list" },
      { id: "bank", title: "Bank", path: "/dashboard/bank/bank-list" },
      { id: "bank-account", title: "Bank Account", path: "/dashboard/bank-account/bank-account-list" }
    ]
  },
  {
    id: "customer",
    title: "Customer",
    hasChildren: true,
    children: [
      { id: "customer_list", title: "Customer List", path: "/dashboard/customer/customer-list" },
      { id: "customer_group", title: "Customer Group", path: "/dashboard/customer-group/customer-group-list" },
      { id: "address", title: "Address List", path: "/dashboard/addresss/addresss-list" }
    ]
  },
  {
    id: "quotation",
    title: "Quotation",
    hasChildren: true,
    children: [{ id: "quotation_list", title: "Quotation List", path: "/dashboard/quotation/quotation-list" }]
  },
  {
    id: "inventory",
    title: "Inventory",
    hasChildren: true,
    children: [
      { id: "item_summary", title: "Item Summary Balance", path: "/dashboard/item-summary-balance/item-summary-balance-list" },
      { id: "stock_take", title: "Stock Take", path: "/dashboard/stock-take/stock-take-list" }
    ]
  },
  {
    id: "sales-invoice",
    title: "Sales Invoice",
    hasChildren: true,
    children: [{ id: "sales_invoice", title: "Sales Invoice List", path: "/dashboard/sales-invoice/sales-invoice-list" }]
  },
  {
    id: "invoice-principal",
    title: "Invoice Principal",
    hasChildren: true,
    children: [{ id: "invoice-principal", title: "Invoice Principal List", path: "/dashboard/invoice-principal/invoice-principal-list" }]
  },
  {
    id: "pjp",
    title: "PJP",
    hasChildren: true,
    children: [
      { id: "pjp_schedules", title: "PJP Schedules", path: "/dashboard/pjp/pjp-list" },
      { id: "pjp_calls", title: "PJP Calls", path: "/dashboard/pjp-call/pjp-call-list" }
    ]
  },
  {
    id: "pricelist",
    title: "Price Management",
    hasChildren: true,
    children: [
      { id: "pricelist_management", title: "Pricelist", path: "/dashboard/price-list/price-list-list" },
      { id: "item_price", title: "Item Price", path: "/dashboard/item-price/item-price-list" }
    ]
  },
  {
    id: "customer_registration",
    title: "Registration",
    hasChildren: true,
    children: [{ id: "registration_list", title: "Customer Registration List", path: "/dashboard/customer-registration/customer-registration-list" }]
  },
  {
    id: "logs",
    title: "Log",
    hasChildren: true,
    children: [
      { id: "activity_logs", title: "Activity Logs", path: "/dashboard/activity-log/activity-log-list" },
      { id: "integration_logs", title: "Integration Logs", path: "/dashboard/integration-log/integration-log-list" }
    ]
  },
  {
    id: "return_request",
    title: "Return Request",
    hasChildren: true,
    children: [{ id: "return-request", title: "Return Request", path: "/dashboard/return-request/return-request-list" }]
  },
  {
    id: "data_import",
    title: "Data Import",
    hasChildren: true,
    children: [{ id: "data_import", title: "Import Data", path: "/dashboard/data-import/data-import-list" }]
  },
  {
    id: "user_permission",
    title: "User Permission",
    hasChildren: true,
    children: [{ id: "user-permission", title: "User Permission", path: "/dashboard/user-permission/user-permission-list" }]
  },
  {
    id: "master_settings",
    title: "Master Settings",
    hasChildren: true,
    children: [
      { id: "master_settings", title: "Master Settings", path: "/dashboard/master-settings/master-settings-list" },
      { id: "module_settings", title: "Module Settings", path: "/dashboard/module" },
      { id: "naming_series", title: "Naming Series Settings", path: "/dashboard/naming-series" }
    ]
  },
  { id: "logout", title: "Logout", hasChildren: false, path: "/login" }
];

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface NavbarProps {
  userName?: string;
  showBackButton?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

interface MenuItemFlat {
  title: string;
  path: string;
  parent: string;
}

const flattenMenu = (): MenuItemFlat[] => {
  const result: MenuItemFlat[] = [];
  menuData.forEach(parent => {
    if (parent.hasChildren && parent.children) {
      parent.children.forEach(child => {
        if (child.path) {
          result.push({ title: child.title, path: child.path, parent: parent.title });
        }
      });
    } else if (parent.path) {
      result.push({ title: parent.title, path: parent.path, parent: '' });
    }
  });
  return result;
};

export default function Navbar({
  showBackButton = true,
  breadcrumbs = []
}: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const navigate = useNavigate();
  
  // Use accent color hook - auto updates without refresh!
  const { accentColor, colorShades } = useAccentColor();
  
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const [isColorModalOpen, setIsColorModalOpen] = useState(false);
  const colorPickerButtonRef = useRef<HTMLButtonElement>(null); 
  // NEW: Photo upload states
const [hasNewPhoto, setHasNewPhoto] = useState(false);
const fileInputRef = useRef<HTMLInputElement>(null);
  
  const allMenuItems = flattenMenu();
  
  const filteredResults: MenuItemFlat[] = searchQuery.trim()
    ? allMenuItems.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.parent.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
        setSelectedIndex(0);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
  try {
    const storedUser = localStorage.getItem('user_data');
    if (storedUser) {
      setUserData(JSON.parse(storedUser));
    }
    
    // Check if there's a custom photo with NEW flag
    const photoFlag = localStorage.getItem('user_photo_new');
    if (photoFlag === 'true') {
      setHasNewPhoto(true);
    }
  } catch (error) {
    console.error('Error loading user data:', error);
  }
}, []);

  const handleLogout = () => {
    localStorage.removeItem('user_data');
    localStorage.removeItem('token');
    navigate('/login');
  };

  // NEW: Handle photo upload
const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file) return;

  // Validate file type
  if (!file.type.startsWith('image/')) {
    alert('Please upload an image file');
    return;
  }

  // Validate file size (max 2MB)
  if (file.size > 2 * 1024 * 1024) {
    alert('Image size should be less than 2MB');
    return;
  }

  const reader = new FileReader();
  reader.onloadend = () => {
    const base64String = reader.result as string;
    
    // Update userData with custom photo
    if (userData) {
      const updatedUser = { ...userData, customPhoto: base64String };
      setUserData(updatedUser);
      localStorage.setItem('user_data', JSON.stringify(updatedUser));
      
      // Set NEW flag
      localStorage.setItem('user_photo_new', 'true');
      setHasNewPhoto(true);
    }
  };
  reader.readAsDataURL(file);
};

// NEW: Remove custom photo
const handleRemovePhoto = () => {
  if (userData) {
    const updatedUser = { ...userData, customPhoto: undefined };
    setUserData(updatedUser);
    localStorage.setItem('user_data', JSON.stringify(updatedUser));
    localStorage.removeItem('user_photo_new');
    setHasNewPhoto(false);
  }
};

// NEW: Dismiss NEW badge
const dismissNewBadge = () => {
  localStorage.removeItem('user_photo_new');
  setHasNewPhoto(false);
};

// Get current display photo
const getDisplayPhoto = () => {
  return userData?.customPhoto || userData?.photo;
};



  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user_data');
      if (storedUser) setUserData(JSON.parse(storedUser));
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }, []);

  const getInitials = (name: string): string => {
    if (!name) return 'U';
    const words = name.trim().split(' ');
    return words.length >= 2 ? (words[0][0] + words[1][0]).toUpperCase() : name[0].toUpperCase();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchFocused(true);
      }
      if (e.key === 'Escape') {
        setIsSearchFocused(false);
        setSearchQuery('');
        setSelectedIndex(0);
        searchInputRef.current?.blur();
      }
      if (isSearchFocused && filteredResults.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex(prev => prev < filteredResults.length - 1 ? prev + 1 : prev);
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex(prev => prev > 0 ? prev - 1 : 0);
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          if (filteredResults[selectedIndex]) handleSelectItem(filteredResults[selectedIndex]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchFocused, filteredResults, selectedIndex]);

  useEffect(() => { setSelectedIndex(0); }, [searchQuery]);

  const handleSelectItem = (item: MenuItemFlat) => {
    navigate(item.path);
    setIsSearchFocused(false);
    setSearchQuery('');
    setSelectedIndex(0);
    searchInputRef.current?.blur();
  };

  return (
    /* ==========================================
     * NAVBAR HEIGHT & PADDING ADJUSTMENT
     * ==========================================
     * Untuk mengubah tinggi/panjang navbar, edit nilai berikut:
     * 
     * - py-4  → Padding vertical (tinggi navbar)
     *          py-2 = lebih pendek
     *          py-4 = default (current)
     *          py-6 = lebih tinggi
     * 
     * - px-8  → Padding horizontal (lebar dari kiri-kanan)
     *          px-4 = lebih sempit
     *          px-8 = default (current)
     *          px-12 = lebih lebar
     * 
     * Contoh: className="... px-6 py-3 ..." untuk navbar lebih compact
     */
    <div 
      className="sticky top-0 z-50 border-b px-8 py-4 flex items-center justify-between theme-bg-card backdrop-blur-md bg-opacity-90 relative overflow-visible"
      style={{
        borderBottomColor: 'var(--theme-border-primary)'
      }}
    >
      {/* Accent Strip on Left - Matches Sidebar Header */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-1.5"
        style={{
          background: colorShades.gradient
        }}
      />
      
      {/* Decorative corner accent */}
      <div 
        className="absolute left-0 top-0 w-20 h-20 opacity-15 rounded-br-full pointer-events-none"
        style={{
          background: colorShades.gradient
        }}
      />

      {/* Left Section */}
      <div className="flex items-center gap-4 flex-shrink-0 relative z-10 ml-3">
        {showBackButton && <button className="p-1 rounded-lg theme-hover transition-colors" />}
        {breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-2">
            {breadcrumbs.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                {index > 0 && (
                  <ChevronRight 
                    className="w-4 h-4" 
                    style={{ color: accentColor, opacity: 0.4 }}
                  />
                )}
                {item.path ? (
                  <a
                    href={item.path}
                    className="font-medium transition-all duration-200 px-2 py-1 rounded-lg"
                    style={{ fontSize: '14px', color: 'var(--theme-text-secondary)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = accentColor;
                      e.currentTarget.style.backgroundColor = colorShades.light;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--theme-text-secondary)';
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {item.label}
                  </a>
                ) : (
                  <span 
                    className="font-semibold px-3 py-1.5 rounded-lg"
                    style={{ 
                      fontSize: '14px', 
                      color: accentColor,
                      backgroundColor: colorShades.light,
                      border: `1px solid ${colorShades.medium}`
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </div>
            ))}
          </nav>
        )}
      </div>

      {/* Center - Search */}
      <div className="flex-1 max-w-2xl mx-8 relative" ref={searchContainerRef}>
        <div 
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl theme-bg-secondary border-2 transition-all duration-200"
          style={{
            borderColor: isSearchFocused ? accentColor : 'var(--theme-border-primary)',
            boxShadow: isSearchFocused ? `0 0 0 3px ${colorShades.light}` : 'none'
          }}
        >
          <Search 
            className="w-5 h-5 flex-shrink-0 transition-colors"
            style={{ color: isSearchFocused ? accentColor : 'var(--theme-text-tertiary)' }}
          />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            placeholder="Search menus..."
            className="flex-1 bg-transparent outline-none theme-text-primary placeholder:theme-text-tertiary"
            style={{ fontSize: '13px' }}
          />
          <div 
            className="flex items-center gap-1 px-2 py-1 rounded-md border flex-shrink-0 transition-colors"
            style={{
              backgroundColor: isSearchFocused ? colorShades.light : 'var(--theme-bg-tertiary)',
              borderColor: isSearchFocused ? accentColor : 'var(--theme-border-primary)'
            }}
          >
            <span 
              className="font-semibold text-xs"
              style={{ color: isSearchFocused ? accentColor : 'var(--theme-text-tertiary)' }}
            >
              Ctrl K
            </span>
          </div>
        </div>

        {/* Search Dropdown */}
        {isSearchFocused && searchQuery.trim() && (
          <div 
            className="absolute top-full left-0 right-0 mt-2 theme-bg-card rounded-xl border-2 overflow-hidden z-50 theme-shadow-xl"
            style={{ borderColor: accentColor }}
          >
            <div className="max-h-96 overflow-y-auto py-2">
              {filteredResults.length > 0 ? (
                filteredResults.map((item, index) => (
                  <button
                    key={`${item.path}-${index}`}
                    onClick={() => handleSelectItem(item)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className="w-full text-left px-4 py-3 flex items-center gap-3 transition-colors"
                    style={{ backgroundColor: selectedIndex === index ? colorShades.light : 'transparent' }}
                  >
                    <div className="flex-1">
                      <div 
                        className="font-medium mb-1"
                        style={{ fontSize: '14px', color: selectedIndex === index ? accentColor : 'var(--theme-text-primary)' }}
                      >
                        {item.title}
                      </div>
                      {item.parent && <div className="text-xs theme-text-tertiary">{item.parent}</div>}
                    </div>
                    {selectedIndex === index && (
                      <div 
                        className="text-xs font-semibold px-2 py-1 rounded"
                        style={{ backgroundColor: accentColor, color: 'white' }}
                      >
                        ↵
                      </div>
                    )}
                  </button>
                ))
              ) : (
                <div className="px-4 py-8 text-center">
                  <div className="theme-text-tertiary mb-2" style={{ fontSize: '14px' }}>No results found</div>
                  <div className="text-xs theme-text-tertiary">Try searching with different keywords</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 flex-shrink-0 relative z-10">
        {/* Color Picker Button - Enhanced */}
        <button 
  ref={colorPickerButtonRef}  // <- TAMBAHKAN INI
  onClick={() => setIsColorModalOpen(true)}
  className="relative p-2 rounded-lg transition-all duration-200"
  title="Customize Colors"
  style={{
    backgroundColor: colorShades.light
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.backgroundColor = colorShades.medium;
    e.currentTarget.style.transform = 'scale(1.05)';
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.backgroundColor = colorShades.light;
    e.currentTarget.style.transform = 'scale(1)';
  }}
>
  <Palette className="w-5.5 h-5.5" style={{ color: accentColor }} />
  {/* Current color indicator dot */}
  <span 
    className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 shadow-lg"
    style={{ 
      backgroundColor: accentColor, 
      borderColor: isDark ? 'var(--theme-neutral-900)' : 'white' 
    }}
  />
  {/* NEW Badge */}
  <span 
    className="absolute -top-1 -left-1 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide rounded shadow-sm"
    style={{
      backgroundColor: '#10b981',
      color: 'white',
      lineHeight: '1'
    }}
  >
    NEW
  </span>
</button>

        {/* Theme Toggle - Enhanced with accent color */}
        <div 
          className="flex items-center rounded-lg overflow-hidden"
          style={{
            border: `2px solid ${colorShades.medium}`
          }}
        >
          <button
            onClick={() => toggleTheme('dark')}
            className="flex items-center gap-2 px-3 py-2 transition-all duration-200 relative"
            style={{
              backgroundColor: theme === 'dark' ? accentColor : 'transparent',
              color: theme === 'dark' ? 'white' : 'var(--theme-text-secondary)'
            }}
            onMouseEnter={(e) => {
              if (theme !== 'dark') {
                e.currentTarget.style.backgroundColor = colorShades.light;
              }
            }}
            onMouseLeave={(e) => {
              if (theme !== 'dark') {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <Moon className="w-4 h-4" />
            <span className="font-medium" style={{ fontSize: '13px' }}>Dark</span>
            {/* TRIAL Badge */}

          </button>
          <div className="w-px h-6" style={{ backgroundColor: colorShades.medium }} />
          <button
            onClick={() => toggleTheme('light')}
            className="flex items-center gap-2 px-3 py-2 transition-all duration-200"
            style={{
              backgroundColor: theme === 'light' ? accentColor : 'transparent',
              color: theme === 'light' ? 'white' : 'var(--theme-text-secondary)'
            }}
            onMouseEnter={(e) => {
              if (theme !== 'light') {
                e.currentTarget.style.backgroundColor = colorShades.light;
              }
            }}
            onMouseLeave={(e) => {
              if (theme !== 'light') {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <Sun className="w-4 h-4" />
            <span className="font-medium" style={{ fontSize: '13px' }}>Light</span>
          </button>
          <div className="w-px h-6" style={{ backgroundColor: colorShades.medium }} />
          <button
            onClick={() => toggleTheme('sepia')}
            className="flex items-center gap-2 px-3 py-2 transition-all duration-200 relative"
            style={{
              backgroundColor: theme === 'sepia' ? accentColor : 'transparent',
              color: theme === 'sepia' ? 'white' : 'var(--theme-text-secondary)'
            }}
            onMouseEnter={(e) => {
              if (theme !== 'sepia') {
                e.currentTarget.style.backgroundColor = colorShades.light;
              }
            }}
            onMouseLeave={(e) => {
              if (theme !== 'sepia') {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <Palette className="w-4 h-4" />
            <span className="font-medium" style={{ fontSize: '13px' }}>Sepia</span>
            {/* TRIAL Badge */}

          </button>
        </div>

        {/* Notification - Enhanced */}
        <button 
          className="relative p-2 rounded-lg transition-all duration-200"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = colorShades.light;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <Bell className="w-5 h-5 theme-text-secondary" />

          <span 
            className="absolute top-1 right-1 w-3 h-3 rounded-full border-2 animate-pulse"
            style={{ 
              backgroundColor: accentColor, 
              borderColor: isDark ? 'var(--theme-neutral-900)' : 'white' 
            }}
          />
        </button>

        {/* Settings - Enhanced */}
        <button 
          className="p-2 rounded-lg transition-all duration-200"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = colorShades.light;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <Settings className="w-5 h-5 theme-text-secondary" />
        </button>

        {/* Profile - Enhanced */}
<div className="relative" ref={profileRef}>
  <button
    onClick={() => setIsProfileOpen(!isProfileOpen)}
    className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 relative"
    style={{
      border: `2px solid ${isProfileOpen ? accentColor : 'transparent'}`,
      backgroundColor: isProfileOpen ? colorShades.light : 'transparent'
    }}
    onMouseEnter={(e) => {
      if (!isProfileOpen) {
        e.currentTarget.style.backgroundColor = colorShades.light;
      }
    }}
    onMouseLeave={(e) => {
      if (!isProfileOpen) {
        e.currentTarget.style.backgroundColor = 'transparent';
      }
    }}
  >
    {/* NEW Badge for uploaded photo - OUTSIDE the avatar */}
    {hasNewPhoto && (
      <div
        className="absolute -top-2 -right-2 px-2 py-1 rounded-md text-[10px] font-bold shadow-lg z-10 flex items-center gap-1"
        style={{
          backgroundColor: accentColor,
          color: 'white'
        }}
      >
        <span>NEW</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            dismissNewBadge();
          }}
          className="hover:opacity-70 transition-opacity"
          title="Dismiss"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    )}

    {getDisplayPhoto() ? (
      <img 
        src={getDisplayPhoto()} 
        alt={userData?.full_name}
        className="w-10 h-10 rounded-full object-cover"
        style={{ 
          border: `3px solid ${accentColor}`,
          boxShadow: `0 0 0 2px ${colorShades.light}`
        }}
      />
    ) : (
      <div 
        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold shadow-lg"
        style={{ 
          background: colorShades.gradient
        }}
      >
        {userData ? getInitials(userData.full_name) : 'U'}
      </div>
    )}
    <div className="hidden xl:flex flex-col items-start">
      <span className="font-semibold theme-text-primary text-sm">{userData?.full_name || 'Loading...'}</span>
      <span className="text-xs theme-text-tertiary">{userData?.role || userData?.username || '-'}</span>
    </div>
    <ChevronDown 
      className="w-4 h-4 transition-all duration-200"
      style={{ 
        color: isProfileOpen ? accentColor : 'var(--theme-text-tertiary)',
        transform: isProfileOpen ? 'rotate(180deg)' : 'rotate(0deg)'
      }}
    />
  </button>

  {/* Profile Dropdown - Enhanced */}
  {isProfileOpen && (
    <div 
      className="absolute right-0 top-full mt-2 w-80 theme-bg-card rounded-xl overflow-hidden z-50"
      style={{ 
        minWidth: '320px', 
        boxShadow: isDark ? '0 20px 40px rgba(0,0,0,0.5)' : '0 20px 40px rgba(0,0,0,0.15)',
        border: `2px solid ${accentColor}`
      }}
    >
      {/* Profile Header with Gradient */}
      <div 
        className="p-4 border-b relative overflow-hidden"
        style={{ 
          background: colorShades.gradientLight,
          borderBottomColor: accentColor
        }}
      >
        {/* Decorative circles */}
        <div 
          className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-20"
          style={{ backgroundColor: 'white' }}
        />
        <div 
          className="absolute -left-4 -bottom-4 w-24 h-24 rounded-full opacity-10"
          style={{ backgroundColor: 'white' }}
        />
        
        <div className="flex items-center gap-4 relative z-10">
          {/* Photo Upload Section */}
          <div className="relative inline-block">
            {getDisplayPhoto() ? (
              <img 
                src={getDisplayPhoto()} 
                alt={userData?.full_name} 
                className="w-14 h-14 rounded-full object-cover shadow-lg"
                style={{ 
                  border: `3px solid white`
                }} 
              />
            ) : (
              <div 
                className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg"
                style={{ 
                  backgroundColor: 'white',
                  color: accentColor
                }}
              >
                {userData ? getInitials(userData.full_name) : 'U'}
              </div>
            )}
            
            {/* Camera button for upload */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 p-1.5 rounded-full shadow-lg transition-transform hover:scale-110"
              style={{
                backgroundColor: 'white',
                color: accentColor
              }}
              title="Upload Photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
            
            {/* Remove photo button (only if custom photo exists) */}
            {userData?.customPhoto && (
              <button
                onClick={handleRemovePhoto}
                className="absolute top-0 right-0 p-1 rounded-full shadow-lg transition-transform hover:scale-110"
                style={{
                  backgroundColor: '#ef4444',
                  color: 'white'
                }}
                title="Remove Photo"
              >
                <X className="w-3 h-3" />
              </button>
            )}
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-white text-base truncate drop-shadow-md">
              {userData?.full_name || 'Guest User'}
            </h4>
            <p className="text-sm truncate" style={{ color: 'rgba(255,255,255,0.9)' }}>
              @{userData?.username || '-'}
            </p>
            {userData?.role && (
              <span 
                className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-medium shadow-sm"
                style={{ 
                  backgroundColor: 'white',
                  color: accentColor
                }}
              >
                <Shield className="w-3 h-3" />
                {userData.role}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="p-3 space-y-1">
        {userData?.email && (
          <div 
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--theme-bg-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colorShades.light}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-bg-secondary)'}
          >
            <Mail className="w-4 h-4 flex-shrink-0" style={{ color: accentColor }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs theme-text-tertiary">Email</p>
              <p className="text-sm font-medium theme-text-primary truncate">{userData.email}</p>
            </div>
          </div>
        )}
        {userData?.phone_number && (
          <div 
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--theme-bg-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colorShades.light}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-bg-secondary)'}
          >
            <Phone className="w-4 h-4 flex-shrink-0" style={{ color: accentColor }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs theme-text-tertiary">Phone</p>
              <p className="text-sm font-medium theme-text-primary">{userData.phone_number}</p>
            </div>
          </div>
        )}
        {userData?.sales_code && (
          <div 
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--theme-bg-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colorShades.light}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-bg-secondary)'}
          >
            <User className="w-4 h-4 flex-shrink-0" style={{ color: accentColor }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs theme-text-tertiary">Sales Code</p>
              <p className="text-sm font-medium theme-text-primary">{userData.sales_code}</p>
            </div>
          </div>
        )}
        {userData?.branch && userData.branch.length > 0 && (
          <div 
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--theme-bg-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colorShades.light}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-bg-secondary)'}
          >
            <Building2 className="w-4 h-4 flex-shrink-0" style={{ color: accentColor }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs theme-text-tertiary">Branch</p>
              <p className="text-sm font-medium theme-text-primary">{userData.branch.join(', ')}</p>
            </div>
          </div>
        )}
        {userData?.address && (
          <div 
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'var(--theme-bg-secondary)' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colorShades.light}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-bg-secondary)'}
          >
            <MapPin className="w-4 h-4 flex-shrink-0" style={{ color: accentColor }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs theme-text-tertiary">Address</p>
              <p className="text-sm font-medium theme-text-primary truncate">{userData.address}</p>
            </div>
          </div>
        )}
      </div>

      {/* Logout Button */}
      <div className="border-t" style={{ borderColor: accentColor }} />
      <div className="p-2">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200"
          style={{ color: 'var(--theme-red-500)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            e.currentTarget.style.transform = 'translateX(4px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.transform = 'translateX(0)';
          }}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  )}
</div>
      </div>

      <ColorCustomizerModal 
  isOpen={isColorModalOpen} 
  onClose={() => setIsColorModalOpen(false)}
  buttonRef={colorPickerButtonRef as any}  // <- TAMBAHKAN INI
/>
    </div>
  );
}