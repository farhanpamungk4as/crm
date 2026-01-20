import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  ChevronRight, 
  ChevronDown, 
  LayoutDashboard, 
  Users, 
  UserCircle, 
  Settings, 
  Package, 
  DollarSign, 
  ShoppingCart, 
  MapPin, 
  FileText, 
  Warehouse, 
  Receipt, 
  Tag, 
  UserPlus, 
  FileBarChart, 
  Wrench,
  Search,
  X,
  LogOut,
  Crown
} from 'lucide-react';
import React from 'react';
import useAccentColor from '../hooks/useAccentColor'; // Import the hook

import UDN from '../assets/ChatGPT Image Jan 15, 2026, 11_20_17 PM.png';

type MenuChild = {
  id: string;
  title: string;
  path: string;
  enabled?: boolean;
};

type MenuItem = {
  id: string;
  title: string;
  hasChildren: boolean;
  path?: string;
  enabled?: boolean;
  enable?: boolean;
  children?: MenuChild[];
};

const menuData: MenuItem[] = [
  {
    "id": "dashboard",
    "title": "Dashboard",
    "hasChildren": true,
    "enabled": false,
    "children": [
      { "id": "overview", "title": "Overview", "path": "/dashboard","enabled": false, }
    ]
  },
  {
    "id": "user",
    "title": "User",
    "hasChildren": true,
    "children": [
      { "id": "user_list", "title": "User List", "path": "/dashboard/user/user-list" },
      { "id": "employee_list", "title": "Employee List", "path": "/dashboard/employee/employee-list" },
      { "id": "master_settings", "title": "User Registration", "path": "/dashboard/registration" },
    ]
  },
  {
    "id": "userr",
    "title": "Role & Permission",
    "hasChildren": true,
    "children": [
      { "id": "role", "title": "Role", "path": "/dashboard/role/role-list" }
    ]
  },
  {
    "id": "Master",
    "title": "Master",
    "hasChildren": true,
    "enabled": false,
    "children": [
      { "id": "branch", "title": "Branch", "path": "/dashboard/branch/branch-list" },
      { "id": "division", "title": "Division", "path": "/dashboard/division/division-list" },
      { "id": "sales-person", "title": "Sales Person", "path": "/dashboard/sales-person/sales-person-list" },
      { "id": "sales-tax", "title": "Sales Tax & charges", "path": "/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list" },
    ]
  },
  {
    "id": "items",
    "title": "Items",
    "hasChildren": true,
    "children": [
      { "id": "item_list", "title": "Item List", "path": "/dashboard/item/item-list" },
      { "id": "uom", "title": "UOM", "path": "/dashboard/uom/uom-list" }
    ]
  },
  {
    "id": "e-cash",
    "title": "E-Cash",
    "hasChildren": true,
    "enable": false,
    "children": [
      { "id": "e-cash", "title": "E-Cash", "path": "/dashboard/e-cash/e-cash-list" }, 
      { "id": "bank", "title": "Bank", "path": "/dashboard/bank/bank-list" },
      { "id": "bank-account", "title": "Bank Account", "path": "/dashboard/bank-account/bank-account-list" }
    ]
  },
  {
    "id": "customer",
    "title": "Customer",
    "hasChildren": true,
    "enable": false,
    "children": [
      { "id": "customer_list", "title": "Customer List", "path": "/dashboard/customer/customer-list" },
      { "id": "customer_group", "title": "Customer Group", "path": "/dashboard/customer-group/customer-group-list" },
      { "id": "address", "title": "Address list", "path": "/dashboard/addresss/addresss-list" }
    ]
  },
  {
    "id": "quotation",
    "title": "Quotation",
    "hasChildren": true,
    "enable": false,
    "children": [
      { "id": "quotation_list", "title": "Quotation List", "path": "/dashboard/quotation/quotation-list" }, 
    ]
  },
  {
    "id": "inventory",
    "title": "Inventory",
    "hasChildren": true,
    "children": [
      { "id": "item_summary", "title": "Item Summary Balance", "path": "/dashboard/item-summary-balance/item-summary-balance-list" },
    ]
  },
  {
    "id": "sales-invoice",
    "title": "Sales Invoice",
    "hasChildren": true,
    "children": [
      { "id": "sales_invoice", "title": "Sales Invoice List", "path": "/dashboard/sales-invoice/sales-invoice-list" },
    ]
  },
  {
    "id": "invoice-principal",
    "title": "Invoice Principal",
    "hasChildren": true,
    "children": [
      { "id": "invoice-principal", "title": "Invoice Principal List", "path": "/dashboard/invoice-principal/invoice-principal-list" },
    ]
  },
  {
    "id": "pjp",
    "title": "PJP",
    "hasChildren": true,
    "children": [
      { "id": "pjp_schedules", "title": "PJP Schedules", "path": "/dashboard/pjp/pjp-list" },
      { "id": "pjp_calls", "title": "PJP Calls", "path": "/dashboard/pjp-call/pjp-call-list" },
    ]
  },
  {
    "id": "pricelist",
    "title": "Price Management",
    "hasChildren": true,
    "children": [
      { "id": "pricelist_management", "title": "Pricelist", "path": "/dashboard/price-list/price-list-list" },
      { "id": "item_price", "title": "Item Price", "path": "/dashboard/item-price/item-price-list" }
    ]
  },
  {
    "id": "customer_registration",
    "title": "Registration",
    "hasChildren": true,
    "children": [
      { "id": "registration_list", "title": "Customer Registration List", "path": "/dashboard/customer-registration/customer-registration-list" },
    ]
  },
  {
    "id": "logs",
    "title": "Log",
    "hasChildren": true,
    "children": [
      { "id": "activity_logs", "title": "Activity Logs", "path": "/dashboard/activity-log/activity-log-list" },
      { "id": "integration_logs", "title": "Integration Logs", "path": "/dashboard/integration-log/integration-log-list" },
    ]
  },
  {
    id: "return_request",
    title: "Return Request",
    hasChildren: true,
    children: [
      { id: "return-request", "title": "Return Request", "path": "/dashboard/return-request/return-request-list" },
    ]
  },
  {
    "id": "data_import",
    "title": "Data Import",
    "hasChildren": true,
    "children": [
      { "id": "data_import", "title": "Import Data", "path": "/dashboard/data-import/data-import-list" },
    ]
  },
  {
    "id": "comment",
    "title": "Comment",
    "hasChildren": true,
    "children": [
      { "id": "comment_list", "title": "Comment List", "path": "/dashboard/comment/comment-list" },
    ]
  },
  {
    id: "user_permission",
    title: "User Permission",
    hasChildren: true,
    children: [
      { id: "user-permission", "title": "User Permission", "path": "/dashboard/user-permission/user-permission-list" },
    ]
  },
  {
    "id": "master_settings",
    "title": "Master Settings",
    "hasChildren": true,
    "children": [
      { "id": "master_settings", "title": "Master Settings", "path": "/dashboard/master-settings/master-settings-list" },
      { "id": "module_settings", "title": "Module Settings", "path": "/dashboard/module" },
      { "id": "naming_series", "title": "Naming Series Settings", "path": "/dashboard/naming-series" }
    ]
  },
];

// Icon mapping
const menuIcons: { [key: string]: any } = {
  dashboard: LayoutDashboard,
  registration: UserPlus,
  user: Users,
  userr: UserCircle,
  Master: Settings,
  items: Package,
  "e-cash": DollarSign,
  customer: ShoppingCart,
  quotation: FileText,
  inventory: Warehouse,
  "sales-invoice": Receipt,
  "invoice-principal": Receipt,
  pjp: MapPin,
  pricelist: Tag,
  customer_registration: UserPlus,
  logs: FileBarChart,
  master_settings: Wrench,
  data_import: FileBarChart,
  comment: Tag,
  return_request: FileText,
  user_permission: FileText
};

interface SidebarProps {
  activeMenu?: string;
}

export default function Sidebar({ activeMenu }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = activeMenu || location.pathname;
  
  const [expandedMenus, setExpandedMenus] = useState<{ [key: string]: boolean }>({});
  const [isHovered, setIsHovered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showContent, setShowContent] = useState(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Use the accent color hook - auto updates without refresh!
  const { accentColor, colorShades } = useAccentColor();

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  // Keyboard shortcut: Cmd+K (Mac) / Ctrl+K (Windows/Linux)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (!isHovered) {
          setIsHovered(true);
        }
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 100);
      }

      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHovered, searchQuery]);

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('user_data');
    navigate('/login');
  };

  const isActiveChild = (menu: MenuItem) => {
    if (menu.path === currentPath) return true;
    if (menu.children) {
      return menu.children.some(child => child.path === currentPath);
    }
    return false;
  };

  // Filter menu based on search
  const filteredMenuData = menuData.filter(menu => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    
    if (menu.title.toLowerCase().includes(query)) return true;
    
    if (menu.children?.some(child => 
      child.title.toLowerCase().includes(query)
    )) return true;
    
    return false;
  });

  // Auto-expand menu if child matches search
  useEffect(() => {
    if (searchQuery) {
      const newExpanded: { [key: string]: boolean } = {};
      filteredMenuData.forEach(menu => {
        if (menu.children?.some(child => 
          child.title.toLowerCase().includes(searchQuery.toLowerCase())
        )) {
          newExpanded[menu.id] = true;
        }
      });
      setExpandedMenus(newExpanded);
    }
  }, [searchQuery]);

  // Smoother content visibility timing
  useEffect(() => {
    if (isHovered) {
      const timer = setTimeout(() => setShowContent(true), 200);
      return () => clearTimeout(timer);
    } else {
      setShowContent(false);
    }
  }, [isHovered]);

  return (
    <div 
      className={`border-r theme-bg-card theme-border flex flex-col h-screen relative overflow-hidden ${
        isHovered ? 'w-72' : 'w-20'
      }`}
      style={{
        transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ===================== HEADER SECTION WITH DYNAMIC COLOR ===================== */}
      <div className="flex-shrink-0">
        {/* Part 1: Brand Header with Accent Color Background */}
        <div 
          className="relative overflow-hidden"
          style={{
            background: colorShades.gradient,
            borderBottom: `1px solid ${colorShades.medium}`
          }}
        >
          {/* Decorative Elements */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3) 0%, transparent 50%),
                               radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 40%)`
            }}
          />
          
          <div className={`relative p-4 ${!isHovered ? 'flex justify-center' : ''}`}>
            <div className={`flex items-center gap-3 ${!isHovered ? 'justify-center' : ''}`}>
              {/* Logo Container */}
<div 
  className="w-12 h-12 flex items-center justify-center rounded-xl font-bold text-xl flex-shrink-0 shadow-lg overflow-hidden"
  style={{
    backgroundColor: 'rgba(255,255,255,0.95)',
    boxShadow: `0 4px 15px ${colorShades.dark}`
  }}
>
  <img 
    src={UDN} 
    alt="UDN Logo" 
    className="w-full h-full object-contain p-1.5"
  />
</div>
              
              {showContent && (
                <div 
                  className="flex flex-col"
                  style={{
                    animation: 'fadeInSlide 0.3s ease-out forwards',
                    opacity: 0
                  }}
                >
                  <span 
                    className="text-lg font-bold tracking-wide whitespace-nowrap"
                    style={{ color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.1)' }}
                  >
                    CRM Panel
                  </span>
                  <span 
                    className="text-xs font-medium whitespace-nowrap"
                    style={{ color: 'rgba(255,255,255,0.8)' }}
                  >
                    Unirama Duta Niaga
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Part 2: Search Section with Lighter Accent */}
        <div 
          className="relative"
          style={{
            background: colorShades.light,
            borderBottom: `1px solid ${colorShades.medium}`
          }}
        >
          <div className={`p-4 ${!isHovered ? 'flex justify-center' : ''}`}>
            {/* Search Bar - Only visible when expanded */}
            {showContent ? (
              <div 
                className="relative"
                style={{
                  animation: 'fadeInSlide 0.3s ease-out 0.1s forwards',
                  opacity: 0
                }}
              >
                <Search 
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
                  style={{ color: accentColor }}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search menu... (⌘K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-8 py-2.5 rounded-lg text-sm focus:outline-none transition-all"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.9)',
                    border: `2px solid ${colorShades.medium}`,
                    color: '#1f2937'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = accentColor;
                    e.target.style.boxShadow = `0 0 0 3px ${colorShades.light}`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = colorShades.medium;
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 transition-colors"
                    style={{ color: accentColor }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              /* Collapsed state - Just show search icon */
              <button
                onClick={() => {
                  setIsHovered(true);
                  setTimeout(() => searchInputRef.current?.focus(), 300);
                }}
                className="p-2 rounded-lg transition-all"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.8)',
                  color: accentColor
                }}
                title="Search (⌘K)"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ===================== SCROLLABLE MENU AREA ===================== */}
      <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar">
        <div className="space-y-2">
          {/* Core Section */}
          {showContent && (
            <div 
              className="text-xs font-semibold uppercase tracking-wider mb-3 theme-text-tertiary px-2"
              style={{
                animation: 'fadeInSlide 0.3s ease-out 0.15s forwards',
                opacity: 0
              }}
            >
              Core
            </div>
          )}

          {filteredMenuData.slice(0, 1).map((menu) => (
            <div key={menu.id}>
              {menu.hasChildren ? (
                <div>
                  <button
                    onClick={() => isHovered && toggleMenu(menu.id)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg transition-all duration-200 font-medium group relative ${
                      !isHovered ? 'justify-center' : ''
                    }`}
                    style={{ 
                      fontSize: '15px',
                      backgroundColor: isActiveChild(menu) ? colorShades.light : 'transparent',
                      color: isActiveChild(menu) ? accentColor : 'var(--theme-text-secondary)',
                      borderLeft: isActiveChild(menu) ? `3px solid ${accentColor}` : '3px solid transparent'
                    }}
                    onMouseEnter={(e) => {
                      if (!isActiveChild(menu)) {
                        e.currentTarget.style.backgroundColor = 'var(--theme-bg-hover)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActiveChild(menu)) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                    title={!isHovered ? menu.title : ''}
                  >
                    <div className="flex items-center gap-3">
                      {menuIcons[menu.id] && (
                        React.createElement(menuIcons[menu.id], { 
                          className: !isHovered ? "w-5 h-5 flex-shrink-0" : "w-4 h-4 flex-shrink-0",
                          strokeWidth: !isHovered ? 2.5 : 2
                        })
                      )}
                      {showContent && (
                        <span 
                          style={{
                            animation: 'fadeInSlide 0.3s ease-out 0.2s forwards',
                            opacity: 0
                          }}
                        >
                          {menu.title}
                        </span>
                      )}
                    </div>
                    {showContent && (
                      <span
                        style={{
                          animation: 'fadeInSlide 0.3s ease-out 0.2s forwards',
                          opacity: 0
                        }}
                      >
                        {expandedMenus[menu.id] ? (
                          <ChevronDown className="w-4 h-4 transition-transform" />
                        ) : (
                          <ChevronRight className="w-4 h-4 transition-transform" />
                        )}
                      </span>
                    )}
                  </button>

                  {/* Children */}
                  {showContent && expandedMenus[menu.id] && menu.children && (
                    <div 
                      className="ml-4 mt-1 space-y-1"
                      style={{
                        animation: 'slideDown 0.3s ease-out'
                      }}
                    >
                      {menu.children.map((child: MenuChild) => (
                        <button
                          key={child.id}
                          onClick={() => handleNavigation(child.path)}
                          className="w-full text-left px-4 py-2 rounded-lg transition-all duration-200 hover:translate-x-0.5"
                          style={{ 
                            fontSize: '14px',
                            backgroundColor: currentPath === child.path ? colorShades.light : 'transparent',
                            color: currentPath === child.path ? accentColor : 'var(--theme-text-secondary)'
                          }}
                          onMouseEnter={(e) => {
                            if (currentPath !== child.path) {
                              e.currentTarget.style.backgroundColor = 'var(--theme-bg-hover)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (currentPath !== child.path) {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }
                          }}
                        >
                          {child.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => menu.path && handleNavigation(menu.path)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg transition-all duration-200 font-medium group relative ${
                    !isHovered ? 'flex justify-center' : ''
                  }`}
                  style={{ 
                    fontSize: '15px',
                    backgroundColor: currentPath === menu.path ? colorShades.light : 'transparent',
                    color: currentPath === menu.path ? accentColor : 'var(--theme-text-secondary)',
                    borderLeft: currentPath === menu.path ? `3px solid ${accentColor}` : '3px solid transparent'
                  }}
                  title={!isHovered ? menu.title : ''}
                >
                  <div className="flex items-center gap-3">
                    {menuIcons[menu.id] && (
                      React.createElement(menuIcons[menu.id], { 
                        className: !isHovered ? "w-5 h-5 flex-shrink-0" : "w-4 h-4 flex-shrink-0",
                        strokeWidth: !isHovered ? 2.5 : 2
                      })
                    )}
                    {showContent && (
                      <span
                        style={{
                          animation: 'fadeInSlide 0.3s ease-out 0.2s forwards',
                          opacity: 0
                        }}
                      >
                        {menu.title}
                      </span>
                    )}
                  </div>
                </button>
              )}
            </div>
          ))}

          {/* Management Section */}
          {showContent && (
            <div 
              className="text-xs font-semibold uppercase tracking-wider mb-3 mt-6 theme-text-tertiary px-2"
              style={{
                animation: 'fadeInSlide 0.3s ease-out 0.25s forwards',
                opacity: 0
              }}
            >
              Management
            </div>
          )}

          {filteredMenuData.slice(1).map((menu, index) => {
            const isDisabledParent =
              menu.id !== "dashboard" && 
              menu.id !== "registration" && 
              menu.id !== "Master" && 
              menu.id !== "userr" && 
              menu.id !== "items" && 
              menu.id !== "e-cash" && 
              menu.id !== "customer" && 
              menu.id !== "quotation" && 
              menu.id !== "sales-invoice" && 
              menu.id !== "invoice-principal" && 
              menu.id !== "pjp" && 
              menu.id !== "pricelist" && 
              menu.id !== "customer_registration" && 
              menu.id !== "user" && 
              menu.id !== "inventory" && 
              menu.id !== "logs" &&
              menu.id !== "data_import" &&
              menu.id !== "comment" &&
              menu.id !== "return_request" &&
              menu.id !== "user_permission";

            const Icon = menuIcons[menu.id];

            return (
              <div key={menu.id} className="mb-1">
                <button
                  onClick={() => {
                    if (!isDisabledParent && isHovered) toggleMenu(menu.id);
                  }}
                  disabled={isDisabledParent}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg font-medium transition-all duration-200 group relative ${
                    !isHovered ? 'justify-center' : ''
                  }`}
                  style={{
                    fontSize: '15px',
                    backgroundColor: isActiveChild(menu) ? colorShades.light : 'transparent',
                    color: isActiveChild(menu) 
                      ? accentColor 
                      : isDisabledParent 
                        ? 'var(--theme-text-tertiary)'
                        : 'var(--theme-text-secondary)',
                    borderLeft: isActiveChild(menu) ? `3px solid ${accentColor}` : '3px solid transparent',
                    opacity: isDisabledParent ? 0.6 : 1,
                    cursor: isDisabledParent ? 'not-allowed' : 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActiveChild(menu) && !isDisabledParent) {
                      e.currentTarget.style.backgroundColor = 'var(--theme-bg-hover)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActiveChild(menu) && !isDisabledParent) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                  title={!isHovered ? menu.title : (isDisabledParent ? 'Coming Soon' : '')}
                >
                  <div className="flex items-center gap-3">
                    {Icon && React.createElement(Icon, { 
                      className: !isHovered ? "w-5 h-5 flex-shrink-0" : "w-4 h-4 flex-shrink-0",
                      strokeWidth: !isHovered ? 2.5 : 2
                    })}
                    {showContent && (
                      <span
                        style={{
                          animation: `fadeInSlide 0.3s ease-out ${0.3 + (index * 0.02)}s forwards`,
                          opacity: 0
                        }}
                      >
                        {menu.title}
                      </span>
                    )}
                  </div>
                  {showContent && !isDisabledParent && (
                    <span
                      style={{
                        animation: `fadeInSlide 0.3s ease-out ${0.3 + (index * 0.02)}s forwards`,
                        opacity: 0
                      }}
                    >
                      {expandedMenus[menu.id] ? (
                        <ChevronDown className="w-4 h-4 transition-transform" />
                      ) : (
                        <ChevronRight className="w-4 h-4 transition-transform" />
                      )}
                    </span>
                  )}
                </button>

                {showContent && !isDisabledParent && expandedMenus[menu.id] && menu.children && (
                  <div 
                    className="ml-4 mt-1 space-y-1"
                    style={{
                      animation: 'slideDown 0.3s ease-out'
                    }}
                  >
                    {menu.children.map((child: any) => (
                      <button
                        key={child.id}
                        onClick={() => handleNavigation(child.path)}
                        className="w-full text-left px-4 py-2 rounded-lg transition-all duration-200 hover:translate-x-0.5"
                        style={{
                          fontSize: '14px',
                          backgroundColor: currentPath === child.path ? colorShades.light : 'transparent',
                          color: currentPath === child.path ? accentColor : 'var(--theme-text-secondary)'
                        }}
                        onMouseEnter={(e) => {
                          if (currentPath !== child.path) {
                            e.currentTarget.style.backgroundColor = 'var(--theme-bg-hover)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (currentPath !== child.path) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }
                        }}
                      >
                        {child.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ===================== LOGOUT BUTTON - FIXED AT BOTTOM ===================== */}
      <div 
        className="px-4 py-4 border-t theme-border flex-shrink-0 relative overflow-hidden"
      >
        {/* Creative Branching Lines Pattern */}
        <svg 
          className="absolute inset-0 w-full h-full" 
          xmlns="http://www.w3.org/2000/svg"
          style={{ opacity: 0.4 }}
        >
          {/* Main branch from left */}
          <path 
            d="M -10,25 L 30,25 L 40,15 M 40,35 L 30,25" 
            stroke={accentColor} 
            strokeWidth="3" 
            fill="none"
            strokeLinecap="round"
          />
          {/* Secondary branches */}
          <path 
            d="M 40,15 L 60,10 M 40,35 L 60,40" 
            stroke={accentColor} 
            strokeWidth="2.5" 
            fill="none"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Tertiary fine branches */}
          <path 
            d="M 60,10 L 75,8 M 60,10 L 70,5 M 60,40 L 75,42 M 60,40 L 70,45" 
            stroke={accentColor} 
            strokeWidth="2" 
            fill="none"
            strokeLinecap="round"
            opacity="0.5"
          />
          
          {/* Mirror pattern from right */}
          <path 
            d="M 310,25 L 270,25 L 260,15 M 260,35 L 270,25" 
            stroke={accentColor} 
            strokeWidth="3" 
            fill="none"
            strokeLinecap="round"
          />
          <path 
            d="M 260,15 L 240,10 M 260,35 L 240,40" 
            stroke={accentColor} 
            strokeWidth="2.5" 
            fill="none"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path 
            d="M 240,10 L 225,8 M 240,10 L 230,5 M 240,40 L 225,42 M 240,40 L 230,45" 
            stroke={accentColor} 
            strokeWidth="2" 
            fill="none"
            strokeLinecap="round"
            opacity="0.5"
          />
          
          {/* Bottom organic branches */}
          <path 
            d="M 50,55 Q 80,50 110,55 T 170,55" 
            stroke={accentColor} 
            strokeWidth="2" 
            fill="none"
            opacity="0.4"
          />
          <path 
            d="M 70,60 L 75,65 M 90,58 L 95,63 M 130,58 L 135,63" 
            stroke={accentColor} 
            strokeWidth="1.5" 
            fill="none"
            strokeLinecap="round"
            opacity="0.35"
          />
          
          {/* Small decorative dots at branch ends */}
          <circle cx="75" cy="8" r="2.5" fill={accentColor} opacity="0.35" />
          <circle cx="70" cy="5" r="2" fill={accentColor} opacity="0.4" />
          <circle cx="75" cy="42" r="2.5" fill={accentColor} opacity="0.35" />
          <circle cx="225" cy="8" r="2.5" fill={accentColor} opacity="0.35" />
          <circle cx="230" cy="5" r="2" fill={accentColor} opacity="0.4" />
        </svg>

        {/* Center the logout button with 75% width */}
        <div className="flex justify-center">
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 px-6 py-2.5 rounded-lg transition-all duration-200 font-semibold relative z-10 ${
              !isHovered ? 'justify-center' : ''
            }`}
            style={{ 
              fontSize: '15px',
              backgroundColor: `${accentColor}15`,
              color: accentColor,
              border: `1.5px solid ${accentColor}40`,
              width: isHovered ? '75%' : '48px',
              boxShadow: `0 0 0 0 ${accentColor}20`
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = `${accentColor}25`;
              e.currentTarget.style.borderColor = `${accentColor}60`;
              e.currentTarget.style.boxShadow = `0 0 12px ${accentColor}30`;
              e.currentTarget.style.transform = 'scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = `${accentColor}15`;
              e.currentTarget.style.borderColor = `${accentColor}40`;
              e.currentTarget.style.boxShadow = `0 0 0 0 ${accentColor}20`;
              e.currentTarget.style.transform = 'scale(1)';
            }}
            title={!isHovered ? 'Logout' : ''}
          >
            <LogOut 
              className={!isHovered ? "w-5 h-5 flex-shrink-0" : "w-4 h-4 flex-shrink-0"}
              strokeWidth={!isHovered ? 3 : 2.5}
            />
            {showContent && (
              <span
                className="whitespace-nowrap"
                style={{
                  animation: 'fadeInSlide 0.3s ease-out 0.2s forwards',
                  opacity: 0
                }}
              >
                Logout
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ===================== CUSTOM CSS ===================== */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            max-height: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            max-height: 500px;
            transform: translateY(0);
          }
        }

        @keyframes fadeInSlide {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        /* Hide scrollbar completely */
        .custom-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .custom-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}