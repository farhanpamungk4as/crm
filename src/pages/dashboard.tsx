// Dashboard.tsx - FIXED COLORS VERSION
// Tidak terpengaruh accent color customization

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  FileText, 
  ArrowRight, 
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Ban,
  Loader2,
  ShoppingCart,
  AlertOctagon,
  FileWarning,
  TrendingUp,
  PieChart
} from 'lucide-react';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchQuotations } from '../store/slices/quotationSlice';
import type { AppDispatch, RootState } from '../store';
import type { Quotation } from '../types/quotation';

// ===================================================================
// FIXED COLORS - Tidak akan berubah walaupun accent color diubah
// ===================================================================
const FIXED_COLORS = {
  emerald: '#10b981',     // Success/Submitted
  red: '#ef4444',         // Error/Sync Error
  orange: '#f97316',      // Warning/Expired
  amber: '#f59e0b',       // Awaiting Stock
  purple: '#8b5cf6',      // Over Limit
  slate: '#64748b',       // Draft/Neutral
  blue: '#3b82f6',        // Info (if needed)
  yellow: '#eab308',      // Caution (if needed)
};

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
}

export default function Dashboard() {
  // Get today's date - must be before useState
  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Date filter states
  const [startDate, setStartDate] = useState(getTodayDate());
  const [endDate, setEndDate] = useState(getTodayDate());

  // Separate states for different filters
  const [submittedQuotations, setSubmittedQuotations] = useState<Quotation[]>([]);
  const [syncErrorQuotations, setSyncErrorQuotations] = useState<Quotation[]>([]);
  const [expiredQuotations, setExpiredQuotations] = useState<Quotation[]>([]);
  const [waitingStockQuotations, setWaitingStockQuotations] = useState<Quotation[]>([]);
  const [draftQuotations, setDraftQuotations] = useState<Quotation[]>([]);
  const [overLimitQuotations, setOverLimitQuotations] = useState<Quotation[]>([]);

  const [loadingSubmitted, setLoadingSubmitted] = useState(false);
  const [loadingSyncError, setLoadingSyncError] = useState(false);
  const [loadingExpired, setLoadingExpired] = useState(false);
  const [loadingWaitingStock, setLoadingWaitingStock] = useState(false);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [loadingOverLimit, setLoadingOverLimit] = useState(false);

  // Load user data
  useEffect(() => {
    const loadUserData = () => {
      try {
        const storedUser = localStorage.getItem('user_data');
        if (storedUser) {
          setUserData(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      }
    };
    loadUserData();
  }, []);

  // Fetch all quotation data with different filters
  const fetchAllData = async () => {
    setIsRefreshing(true);

    try {
      // 1. Submitted quotations (docstatus_id = 1) - Using date filter
      setLoadingSubmitted(true);
      const submittedRes = await dispatch(fetchQuotations({ 
        from_date: startDate, 
        to_date: endDate,
        docstatus_id: 1,
        limit: 10000 
      })).unwrap();
      setSubmittedQuotations(submittedRes.data || []);
      setLoadingSubmitted(false);

      // 2. Sync Error quotations
      setLoadingSyncError(true);
      const syncErrorRes = await dispatch(fetchQuotations({ 
        from_date: startDate, 
        to_date: endDate,
        sync_status: 'Sync Error',
        limit: 10000 
      })).unwrap();
      setSyncErrorQuotations(syncErrorRes.data || []);
      setLoadingSyncError(false);

      // 3. Expired quotations
      setLoadingExpired(true);
      const expiredRes = await dispatch(fetchQuotations({ 
        from_date: startDate, 
        to_date: endDate,
        docstatus_id: 1,
        sales_order_status: 'Expired',
        limit: 10000 
      })).unwrap();
      setExpiredQuotations(expiredRes.data || []);
      setLoadingExpired(false);

      // 4. Waiting for Stock
      setLoadingWaitingStock(true);
      const waitingStockRes = await dispatch(fetchQuotations({ 
        from_date: startDate, 
        to_date: endDate,
        stock_status: 'Awaiting for Stock',
        limit: 10000 
      })).unwrap();
      setWaitingStockQuotations(waitingStockRes.data || []);
      setLoadingWaitingStock(false);

      // 5. Draft quotations
      setLoadingDraft(true);
      const draftRes = await dispatch(fetchQuotations({ 
        from_date: startDate, 
        to_date: endDate,
        docstatus_id: 0,
        limit: 10000 
      })).unwrap();
      setDraftQuotations(draftRes.data || []);
      setLoadingDraft(false);

      // 6. Over Limit quotations
      setLoadingOverLimit(true);
      const overLimitRes = await dispatch(fetchQuotations({ 
        from_date: startDate, 
        to_date: endDate,
        sales_order_status: 'Over Limit',
        limit: 10000 
      })).unwrap();
      setOverLimitQuotations(overLimitRes.data || []);
      setLoadingOverLimit(false);

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [dispatch, startDate, endDate]); // Re-fetch when dates change

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatShortDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  // Navigate to quotation list with filter - UPDATED: Store filter in localStorage
  const navigateToList = (filterParams: Record<string, any>) => {
    // Convert filter params to FilterCondition format
    const filterConditions = Object.entries(filterParams).map(([key, value], index) => {
      let operator = 'equals';
      let filterValue = value;
      
      // Handle special cases
      if (key === 'from_date' || key === 'to_date') {
        // Date range filter
        if (filterParams.from_date && filterParams.to_date) {
          return {
            id: `filter_${index}`,
            field: 'transaction_date',
            operator: 'between',
            value: [filterParams.from_date, filterParams.to_date]
          };
        }
        return null;
      }
      
      return {
        id: `filter_${index}`,
        field: key,
        operator,
        value: filterValue
      };
    }).filter(Boolean); // Remove null values

    // Save to localStorage
    localStorage.setItem('quotation-list-filters', JSON.stringify(filterConditions));
    
    // Navigate to list
    navigate('/dashboard/quotation/quotation-list');
  };

  // Navigate to specific quotation
  const navigateToQuotation = (id: number) => {
    navigate(`/dashboard/quotation/quotation-list/${id}/view`);
  };

  const isLoading = loadingSubmitted || loadingSyncError || loadingExpired || 
                    loadingWaitingStock || loadingDraft || loadingOverLimit;

  // Card component for issues - WITH FIXED COLORS
  const IssueCard = ({ 
    title, 
    subtitle,
    icon: Icon, 
    count, 
    totalAmount,
    items, 
    loading, 
    colorClass,
    iconColor,  // <- This is now a FIXED color from FIXED_COLORS
    onViewAll,
    emptyMessage
  }: {
    title: string;
    subtitle: string;
    icon: any;
    count: number;
    totalAmount: number;
    items: Quotation[];
    loading: boolean;
    colorClass: string;
    iconColor: string;  // <- FIXED color value
    onViewAll: () => void;
    emptyMessage: string;
  }) => (
    <div 
      className="rounded-xl p-5 transition-all duration-200 hover:shadow-md"
      style={{ 
        background: 'var(--theme-bg-card)', 
        border: '1px solid var(--theme-border-primary)' 
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg ${colorClass}`}>
            <Icon className="w-5 h-5" style={{ color: iconColor }} />
          </div>
          <div>
            <h3 className="font-semibold mb-0.5" style={{ color: 'var(--theme-text-primary)' }}>
              {title}
            </h3>
            <p className="text-xs" style={{ color: 'var(--theme-text-tertiary)' }}>
              {subtitle}
            </p>
          </div>
        </div>
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--theme-text-tertiary)' }} />
        ) : (
          <span className="text-2xl font-bold" style={{ color: 'var(--theme-text-primary)' }}>
            {count}
          </span>
        )}
      </div>

      {/* Amount */}
      <div className="mb-4 pb-4" style={{ borderBottom: '1px solid var(--theme-border-primary)' }}>
        <p className="text-lg font-semibold" style={{ color: FIXED_COLORS.emerald }}>
          {formatCurrency(totalAmount)}
        </p>
      </div>

      {/* Quick Links */}
      <div className="space-y-2 mb-4">
        {loading ? (
          <div className="flex items-center justify-center h-[80px]">
            <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--theme-text-tertiary)' }} />
          </div>
        ) : items.length === 0 ? (
          <div 
            className="flex items-center justify-center h-[80px] rounded-lg"
            style={{ background: 'var(--theme-bg-secondary)' }}
          >
            <p className="text-sm" style={{ color: 'var(--theme-text-tertiary)' }}>
              {emptyMessage}
            </p>
          </div>
        ) : (
          items.slice(0, 3).map((item) => (
            <div 
              key={item.id}
              onClick={() => navigateToQuotation(item.id)}
              className="flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all duration-150"
              style={{ background: 'var(--theme-bg-secondary)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--theme-bg-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--theme-bg-secondary)';
              }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--theme-text-primary)' }}>
                  {item.name}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                  {item.customer_name}
                </p>
              </div>
              <span className="text-xs font-medium ml-3" style={{ color: 'var(--theme-text-secondary)' }}>
                {formatCurrency(item.grand_total || 0)}
              </span>
            </div>
          ))
        )}
      </div>

      {/* View All Button - Using FIXED color */}
      <button
        onClick={onViewAll}
        disabled={count === 0}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{
          background: count > 0 ? 'var(--theme-bg-tertiary)' : 'transparent',
          color: 'var(--theme-text-secondary)',
          border: '1px solid var(--theme-border-primary)',
        }}
        onMouseEnter={(e) => {
          if (count > 0) {
            e.currentTarget.style.background = iconColor;  // <- FIXED color
            e.currentTarget.style.color = 'white';
            e.currentTarget.style.borderColor = iconColor;  // <- FIXED color
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = count > 0 ? 'var(--theme-bg-tertiary)' : 'transparent';
          e.currentTarget.style.color = 'var(--theme-text-secondary)';
          e.currentTarget.style.borderColor = 'var(--theme-border-primary)';
        }}
      >
        <span>View All</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="flex h-screen" style={{ background: 'var(--theme-bg-primary)' }}>
      <Sidebar activeMenu="App" />

      <div className="flex-1 overflow-auto">
        <Navbar
          userName="J"
          showBackButton={true}
          breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }]}
        />

        <div className="p-6 max-w-[1600px] mx-auto">
          {/* Dashboard Title */}
          <div className="mb-4">
            <h1 className="text-3xl font-bold" style={{ color: 'var(--theme-text-primary)' }}>
              Quotation Dashboard
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--theme-text-tertiary)' }}>
              Monitor and manage your quotations
            </p>
          </div>

          {/* Welcome Card */}
          <div 
            className="rounded-xl p-6 mb-4"
            style={{ 
              background: 'var(--theme-bg-card)',
              border: '1px solid var(--theme-border-primary)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-1" style={{ color: 'var(--theme-text-tertiary)' }}>
                  {formatDate(new Date())}
                </p>
                <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--theme-text-primary)' }}>
                  {getGreeting()}, {userData?.full_name?.split(' ')[0] || 'User'}
                </h1>
                <p className="text-sm" style={{ color: 'var(--theme-text-secondary)' }}>
                  Monitor quotation issues and track daily activities
                </p>
              </div>
              
              <button
                onClick={fetchAllData}
                disabled={isLoading || isRefreshing}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50"
                style={{
                  background: FIXED_COLORS.emerald,  // <- FIXED color
                  color: 'white',
                }}
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Date Filter Section */}
          <div 
            className="rounded-xl p-5 mb-4"
            style={{ 
              background: 'var(--theme-bg-card)',
              border: '1px solid var(--theme-border-primary)',
            }}
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5" style={{ color: 'var(--theme-text-tertiary)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--theme-text-secondary)' }}>
                  Filter Period:
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm border"
                  style={{
                    background: 'var(--theme-bg-secondary)',
                    color: 'var(--theme-text-primary)',
                    borderColor: 'var(--theme-border-primary)',
                  }}
                />
                <span style={{ color: 'var(--theme-text-tertiary)' }}>to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm border"
                  style={{
                    background: 'var(--theme-bg-secondary)',
                    color: 'var(--theme-text-primary)',
                    borderColor: 'var(--theme-border-primary)',
                  }}
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const today = getTodayDate();
                    setStartDate(today);
                    setEndDate(today);
                  }}
                  className="px-3 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: startDate === getTodayDate() && endDate === getTodayDate() 
                      ? FIXED_COLORS.emerald   // <- FIXED color
                      : 'var(--theme-bg-tertiary)',
                    color: startDate === getTodayDate() && endDate === getTodayDate()
                      ? 'white'
                      : 'var(--theme-text-secondary)',
                    border: '1px solid var(--theme-border-primary)',
                  }}
                >
                  Today
                </button>

                <button
                  onClick={() => {
                    const today = new Date();
                    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                    setStartDate(firstDay.toISOString().split('T')[0]);
                    setEndDate(getTodayDate());
                  }}
                  className="px-3 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: 'var(--theme-bg-tertiary)',
                    color: 'var(--theme-text-secondary)',
                    border: '1px solid var(--theme-border-primary)',
                  }}
                >
                  This Month
                </button>

                <button
                  onClick={() => {
                    const today = new Date();
                    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                    const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
                    setStartDate(lastMonth.toISOString().split('T')[0]);
                    setEndDate(lastMonthEnd.toISOString().split('T')[0]);
                  }}
                  className="px-3 py-2 rounded-lg text-sm font-medium transition-all"
                  style={{
                    background: 'var(--theme-bg-tertiary)',
                    color: 'var(--theme-text-secondary)',
                    border: '1px solid var(--theme-border-primary)',
                  }}
                >
                  Last Month
                </button>
              </div>
            </div>
          </div>

          {/* Period Overview - 2 Pie Charts - WITH FIXED COLORS */}
          <div 
            className="rounded-xl p-6 mb-6"
            style={{ 
              background: 'var(--theme-bg-card)', 
              border: '1px solid var(--theme-border-primary)' 
            }}
          >
            <div className="flex items-center gap-2 mb-5">
              <PieChart className="w-5 h-5" style={{ color: FIXED_COLORS.emerald }} />
              <h3 className="text-sm font-semibold" style={{ color: 'var(--theme-text-secondary)' }}>
                Period Overview
              </h3>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center h-[300px]">
                <Loader2 className="w-6 h-6 animate-spin" style={{ color: 'var(--theme-text-tertiary)' }} />
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Activity Pie Chart - WITH FIXED COLORS */}
                <div>
                  <h4 className="text-sm font-semibold mb-3 text-center" style={{ color: 'var(--theme-text-secondary)' }}>
                    Activity
                  </h4>
                  <div className="flex flex-col items-center">
                    <ResponsiveContainer width="100%" height={280}>
                      <RechartsPie>
                        <Pie
                          data={[
                            { name: 'Submitted', value: submittedQuotations.length, color: FIXED_COLORS.emerald },
                            { name: 'Draft', value: draftQuotations.length, color: FIXED_COLORS.slate },
                          ].filter(item => item.value > 0)}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent as any * 100).toFixed(0)}%`}
                        >
                          {[
                            { name: 'Submitted', value: submittedQuotations.length, color: FIXED_COLORS.emerald },
                            { name: 'Draft', value: draftQuotations.length, color: FIXED_COLORS.slate },
                          ].filter(item => item.value > 0).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--theme-bg-card)',
                            border: '1px solid var(--theme-border-primary)',
                            borderRadius: '8px',
                            color: 'var(--theme-text-primary)',
                          }}
                        />
                      </RechartsPie>
                    </ResponsiveContainer>

                    {/* Activity Stats - WITH FIXED COLORS */}
                    <div className="grid grid-cols-2 gap-3 w-full mt-3">
                      <div 
                        className="p-3 rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer"
                        style={{ background: 'var(--theme-bg-secondary)' }}
                        onClick={() => navigateToList({ 
                          docstatus_id: 1, 
                          from_date: startDate, 
                          to_date: endDate 
                        })}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ background: FIXED_COLORS.emerald }} />
                          <p className="text-xs font-medium" style={{ color: 'var(--theme-text-tertiary)' }}>
                            Submitted
                          </p>
                        </div>
                        <p className="text-xl font-bold" style={{ color: FIXED_COLORS.emerald }}>
                          {submittedQuotations.length}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                          {formatCurrency(submittedQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0))}
                        </p>
                      </div>

                      <div 
                        className="p-3 rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer"
                        style={{ background: 'var(--theme-bg-secondary)' }}
                        onClick={() => navigateToList({ 
                          docstatus_id: 0, 
                          from_date: startDate, 
                          to_date: endDate 
                        })}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ background: FIXED_COLORS.slate }} />
                          <p className="text-xs font-medium" style={{ color: 'var(--theme-text-tertiary)' }}>
                            Draft
                          </p>
                        </div>
                        <p className="text-xl font-bold" style={{ color: FIXED_COLORS.slate }}>
                          {draftQuotations.length}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                          {formatCurrency(draftQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0))}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Issues Pie Chart - WITH FIXED COLORS */}
                <div>
                  <h4 className="text-sm font-semibold mb-3 text-center" style={{ color: 'var(--theme-text-secondary)' }}>
                    Issues
                  </h4>
                  <div className="flex flex-col items-center">
                    <ResponsiveContainer width="100%" height={280}>
                      <RechartsPie>
                        <Pie
                          data={[
                            { name: 'Sync Error', value: syncErrorQuotations.length, color: FIXED_COLORS.red },
                            { name: 'Expired', value: expiredQuotations.length, color: FIXED_COLORS.orange },
                            { name: 'Awaiting Stock', value: waitingStockQuotations.length, color: FIXED_COLORS.amber },
                            { name: 'Over Limit', value: overLimitQuotations.length, color: FIXED_COLORS.purple },
                          ].filter(item => item.value > 0)}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent as any * 100).toFixed(0)}%`}
                        >
                          {[
                            { name: 'Sync Error', value: syncErrorQuotations.length, color: FIXED_COLORS.red },
                            { name: 'Expired', value: expiredQuotations.length, color: FIXED_COLORS.orange },
                            { name: 'Awaiting Stock', value: waitingStockQuotations.length, color: FIXED_COLORS.amber },
                            { name: 'Over Limit', value: overLimitQuotations.length, color: FIXED_COLORS.purple },
                          ].filter(item => item.value > 0).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--theme-bg-card)',
                            border: '1px solid var(--theme-border-primary)',
                            borderRadius: '8px',
                            color: 'var(--theme-text-primary)',
                          }}
                        />
                      </RechartsPie>
                    </ResponsiveContainer>

                    {/* Issues Stats - WITH FIXED COLORS */}
                    <div className="grid grid-cols-2 gap-3 w-full mt-3">
                      <div 
                        className="p-3 rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer"
                        style={{ background: 'var(--theme-bg-secondary)' }}
                        onClick={() => navigateToList({ 
                          sync_status: 'Sync Error',
                          from_date: startDate, 
                          to_date: endDate 
                        })}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ background: FIXED_COLORS.red }} />
                          <p className="text-xs font-medium" style={{ color: 'var(--theme-text-tertiary)' }}>
                            Sync Error
                          </p>
                        </div>
                        <p className="text-xl font-bold" style={{ color: FIXED_COLORS.red }}>
                          {syncErrorQuotations.length}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                          {formatCurrency(syncErrorQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0))}
                        </p>
                      </div>

                      <div 
                        className="p-3 rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer"
                        style={{ background: 'var(--theme-bg-secondary)' }}
                        onClick={() => navigateToList({ 
                          sales_order_status: 'Expired',
                          from_date: startDate, 
                          to_date: endDate 
                        })}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ background: FIXED_COLORS.orange }} />
                          <p className="text-xs font-medium" style={{ color: 'var(--theme-text-tertiary)' }}>
                            Expired
                          </p>
                        </div>
                        <p className="text-xl font-bold" style={{ color: FIXED_COLORS.orange }}>
                          {expiredQuotations.length}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                          {formatCurrency(expiredQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0))}
                        </p>
                      </div>

                      <div 
                        className="p-3 rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer"
                        style={{ background: 'var(--theme-bg-secondary)' }}
                        onClick={() => navigateToList({ 
                          stock_status: 'Awaiting for Stock',
                          from_date: startDate, 
                          to_date: endDate 
                        })}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ background: FIXED_COLORS.amber }} />
                          <p className="text-xs font-medium" style={{ color: 'var(--theme-text-tertiary)' }}>
                            Awaiting Stock
                          </p>
                        </div>
                        <p className="text-xl font-bold" style={{ color: FIXED_COLORS.amber }}>
                          {waitingStockQuotations.length}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                          {formatCurrency(waitingStockQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0))}
                        </p>
                      </div>

                      <div 
                        className="p-3 rounded-lg transition-all duration-200 hover:shadow-md cursor-pointer"
                        style={{ background: 'var(--theme-bg-secondary)' }}
                        onClick={() => navigateToList({ 
                          sales_order_status: 'Over Limit',
                          from_date: startDate, 
                          to_date: endDate 
                        })}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ background: FIXED_COLORS.purple }} />
                          <p className="text-xs font-medium" style={{ color: 'var(--theme-text-tertiary)' }}>
                            Over Limit
                          </p>
                        </div>
                        <p className="text-xl font-bold" style={{ color: FIXED_COLORS.purple }}>
                          {overLimitQuotations.length}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                          {formatCurrency(overLimitQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0))}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section Title - Critical Issues */}
          <div className="flex items-center gap-2 mb-4">
            <AlertOctagon className="w-5 h-5" style={{ color: FIXED_COLORS.red }} />
            <h2 className="font-semibold" style={{ color: 'var(--theme-text-primary)' }}>
              Critical Issues
            </h2>
          </div>

          {/* Critical Issue Cards - WITH FIXED COLORS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <IssueCard
              title="Sync Error"
              subtitle="Quotations with sync errors"
              icon={XCircle}
              count={syncErrorQuotations.length}
              totalAmount={syncErrorQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0)}
              items={syncErrorQuotations}
              loading={loadingSyncError}
              colorClass="bg-red-500/10"
              iconColor={FIXED_COLORS.red}  // <- FIXED color
              onViewAll={() => navigateToList({ 
                sync_status: 'Sync Error',
                from_date: startDate,
                to_date: endDate
              })}
              emptyMessage="No sync errors 🎉"
            />

            <IssueCard
              title="Expired"
              subtitle="Expired quotations"
              icon={Clock}
              count={expiredQuotations.length}
              totalAmount={expiredQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0)}
              items={expiredQuotations}
              loading={loadingExpired}
              colorClass="bg-orange-500/10"
              iconColor={FIXED_COLORS.orange}  // <- FIXED color
              onViewAll={() => navigateToList({ 
                sales_order_status: 'Expired',
                from_date: startDate,
                to_date: endDate
              })}
              emptyMessage="No expired quotations"
            />

            <IssueCard
              title="Over Limit"
              subtitle="Over credit limit"
              icon={Ban}
              count={overLimitQuotations.length}
              totalAmount={overLimitQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0)}
              items={overLimitQuotations}
              loading={loadingOverLimit}
              colorClass="bg-purple-500/10"
              iconColor={FIXED_COLORS.purple}  // <- FIXED color
              onViewAll={() => navigateToList({ 
                sales_order_status: 'Over Limit',
                from_date: startDate,
                to_date: endDate
              })}
              emptyMessage="No over limit quotations"
            />
          </div>

          {/* Section Title - Other Issues */}
          <div className="flex items-center gap-2 mb-4">
            <FileWarning className="w-5 h-5" style={{ color: FIXED_COLORS.amber }} />
            <h2 className="font-semibold" style={{ color: 'var(--theme-text-primary)' }}>
              Other Issues
            </h2>
          </div>

          {/* Other Issue Cards - WITH FIXED COLORS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <IssueCard
              title="Awaiting Stock"
              subtitle="Waiting for stock"
              icon={ShoppingCart}
              count={waitingStockQuotations.length}
              totalAmount={waitingStockQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0)}
              items={waitingStockQuotations}
              loading={loadingWaitingStock}
              colorClass="bg-amber-500/10"
              iconColor={FIXED_COLORS.amber}  // <- FIXED color
              onViewAll={() => navigateToList({ 
                stock_status: 'Awaiting for Stock',
                from_date: startDate,
                to_date: endDate
              })}
              emptyMessage="No items waiting for stock"
            />
          </div>

          {/* Section Title - Today's Activity */}
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5" style={{ color: FIXED_COLORS.emerald }} />
            <h2 className="font-semibold" style={{ color: 'var(--theme-text-primary)' }}>
              Period Activity
            </h2>
          </div>

          {/* Submitted & Draft Cards - WITH FIXED COLORS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <IssueCard
              title="Submitted"
              subtitle="Successfully submitted quotations"
              icon={CheckCircle2}
              count={submittedQuotations.length}
              totalAmount={submittedQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0)}
              items={submittedQuotations}
              loading={loadingSubmitted}
              colorClass="bg-emerald-500/10"
              iconColor={FIXED_COLORS.emerald}  // <- FIXED color
              onViewAll={() => navigateToList({ 
                docstatus_id: 1, 
                from_date: startDate, 
                to_date: endDate 
              })}
              emptyMessage="No submitted quotations in this period"
            />

            <IssueCard
              title="Draft"
              subtitle="Draft quotations created"
              icon={FileText}
              count={draftQuotations.length}
              totalAmount={draftQuotations.reduce((sum, q) => sum + (q.grand_total || 0), 0)}
              items={draftQuotations}
              loading={loadingDraft}
              colorClass="bg-slate-500/10"
              iconColor={FIXED_COLORS.slate}  // <- FIXED color
              onViewAll={() => navigateToList({ 
                docstatus_id: 0, 
                from_date: startDate, 
                to_date: endDate 
              })}
              emptyMessage="No draft quotations in this period"
            />
          </div>
        </div>

        <Footer />
      </div>
    </div>
  );
}