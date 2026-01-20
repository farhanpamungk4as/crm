// pages/SalesInvoice/SalesInvoiceList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, DatePicker, Progress, Badge, } from 'antd';
import {
  SearchOutlined,
  ColumnHeightOutlined,
  FilterOutlined,
  DownloadOutlined,
  SettingOutlined,
  MoreOutlined,
  PlusOutlined,
  EditOutlined,
  EyeOutlined,
  DeleteOutlined,
  FileTextOutlined,
  CalendarOutlined,
  DollarOutlined,
  ClearOutlined,
  TagOutlined,
  BranchesOutlined,
  UserOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterCondition, type FilterFieldOption } from '../../components/filterfrappe';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchSalesInvoices, deleteSalesInvoice } from '../../store/slices/salesInvoiceSlice';
import { useNavigate } from 'react-router-dom';
import type { SalesInvoice } from '../../types/salesInvoice';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';
import { fetchBranches } from '../../store/slices/branchSlice';
import ExcelExport, { type ExportFieldGroup } from '../../components/ExcelExport';


const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Storage keys
const STORAGE_KEYS = {
  FILTERS: 'sales-invoice-list-filters',
  COLUMNS: 'sales-invoice-list-columns',
  PAGE_SIZE: 'sales-invoice-list-pagesize',
};

// Helper functions for localStorage
const saveToLocalStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const loadFromLocalStorage = (key: string, defaultValue: any) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return defaultValue;
  }
};

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'invoice', title: 'Invoice', visible: true, isDefault: true },
  { key: 'delivery_note_reference', title: 'delivery_note_reference', visible: true, isDefault: true },
  { key: 'customer', title: 'Customer', visible: true, isDefault: true },
  { key: 'branch', title: 'Branch', visible: true, isDefault: true },
  { key: 'due_date', title: 'Due Date', visible: true, isDefault: true },
  { key: 'amounts', title: 'Amount', visible: true, isDefault: true },
  { key: 'outstanding', title: 'Outstanding', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'posting_date', title: 'Posting Date', visible: false, isDefault: false },
  { key: 'company', title: 'Company', visible: false, isDefault: false },
  { key: 'cost_center', title: 'Cost Center', visible: false, isDefault: false },
  { key: 'project', title: 'Project', visible: false, isDefault: false },
  { key: 'sales_person', title: 'Sales Person', visible: false, isDefault: false },
  { key: 'territory', title: 'Territory', visible: false, isDefault: false },
  { key: 'payment_terms', title: 'Payment Terms', visible: false, isDefault: false },
  { key: 'currency', title: 'Currency', visible: false, isDefault: false },
  { key: 'tax_amount', title: 'Tax Amount', visible: false, isDefault: false },
  { key: 'discount_amount', title: 'Discount', visible: false, isDefault: false },
  { key: 'paid_amount', title: 'Paid Amount', visible: false, isDefault: false },
  { key: 'remarks', title: 'Remarks', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const SALES_INVOICE_EXPORT_FIELD_GROUPS: ExportFieldGroup[] = [
  {
    groupName: '🧾 Invoice Information',
    fields: [
      { key: 'name', label: 'Invoice Number', defaultSelected: true },
      { 
        key: 'posting_date', 
        label: 'Posting Date', 
        defaultSelected: true,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { 
        key: 'due_date', 
        label: 'Due Date', 
        defaultSelected: true,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { key: 'delivery_note_reference', label: 'Delivery Note Ref', defaultSelected: true },
      { key: 'status', label: 'Status', defaultSelected: true },
      { key: 'docstatus', label: 'Doc Status', defaultSelected: false },
      { 
        key: 'created_at', 
        label: 'Created At', 
        defaultSelected: false,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
      { 
        key: 'modified_at', 
        label: 'Modified At', 
        defaultSelected: false,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
    ],
  },
  {
    groupName: '👤 Customer & Branch',
    fields: [
      { key: 'customer', label: 'Customer Code', defaultSelected: true },
      { key: 'customer_name', label: 'Customer Name', defaultSelected: true },
      { key: 'branch', label: 'Branch', defaultSelected: true },
      { key: 'company', label: 'Company', defaultSelected: false },
      { key: 'territory', label: 'Territory', defaultSelected: false },
      { key: 'sales_person', label: 'Sales Person', defaultSelected: false },
    ],
  },
  {
    groupName: '💰 Financial Details',
    fields: [
      { 
        key: 'grand_total', 
        label: 'Grand Total', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
      { 
        key: 'outstanding_amount', 
        label: 'Outstanding Amount', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
      { 
        key: 'paid_amount', 
        label: 'Paid Amount', 
        defaultSelected: true,
        render: (value: any, record: any) => {
          const paid = (record.grand_total || 0) - (record.outstanding_amount || 0);
          return paid.toLocaleString('id-ID');
        }
      },
      { 
        key: 'total_taxes_and_charges', 
        label: 'Tax Amount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
      { 
        key: 'discount_amount', 
        label: 'Discount Amount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
      { key: 'currency', label: 'Currency', defaultSelected: false },
      { key: 'payment_terms_template', label: 'Payment Terms', defaultSelected: false },
    ],
  },
  {
    groupName: '📦 Invoice Items',
    groupKey: 'items', // ← Key dari nested array items
    isNestedArray: true,
    fields: [
      { key: 'item_code', label: 'Item Code', defaultSelected: true },
      { key: 'item_name', label: 'Item Name', defaultSelected: true },
      { key: 'description', label: 'Description', defaultSelected: false },
      { 
        key: 'qty', 
        label: 'Quantity', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
      { key: 'uom', label: 'UOM', defaultSelected: true },
      { 
        key: 'rate', 
        label: 'Rate', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
      { 
        key: 'amount', 
        label: 'Amount', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
      { key: 'warehouse', label: 'Warehouse', defaultSelected: false },
      { key: 'item_group', label: 'Item Group', defaultSelected: false },
      { 
        key: 'discount_percentage', 
        label: 'Discount %', 
        defaultSelected: false,
        render: (value: any) => value ? `${Number(value).toFixed(2)}%` : '0%'
      },
      { 
        key: 'discount_amount', 
        label: 'Discount Amount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString('id-ID') : '0'
      },
    ],
  },
  {
    groupName: '📝 Additional Info',
    fields: [
      { key: 'cost_center', label: 'Cost Center', defaultSelected: false },
      { key: 'project', label: 'Project', defaultSelected: false },
      { key: 'remarks', label: 'Remarks', defaultSelected: false },
    ],
  },
];

// Interface untuk fetch params
export interface FetchSalesInvoiceParams {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  search?: string;
  branch?: string;
  status?: string;
}

const SalesInvoiceList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { salesInvoices, loading, error, pagination } = useAppSelector(
    (state) => state.salesInvoice
  );
  const { branches, loading: branchesLoading } = useAppSelector((state: any) => state.branch);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);

  // Load from localStorage
  const [pageSize, setPageSize] = useState(
    loadFromLocalStorage(STORAGE_KEYS.PAGE_SIZE, 10)
  );

  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(() => {
    const saved = loadFromLocalStorage(STORAGE_KEYS.COLUMNS, null);
    return saved || INITIAL_COLUMN_CONFIG;
  });

  // Filter state with localStorage
  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>(() => {
    const saved = loadFromLocalStorage(STORAGE_KEYS.FILTERS, []);
    return Array.isArray(saved) ? saved : [];
  });

  const selectedInvoicesData = useMemo(() => {
  return salesInvoices.filter(invoice => selectedRowKeys.includes(invoice.name));
}, [salesInvoices, selectedRowKeys]);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
  });

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce(
      (params: FetchSalesInvoiceParams) => {
        dispatch(fetchSalesInvoices(params));
      },
      500
    ),
    [dispatch]
  );

  // Clear corrupt localStorage data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FILTERS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
          console.warn('Corrupt filter data in localStorage, clearing...');
          localStorage.removeItem(STORAGE_KEYS.FILTERS);
          setFilterConditions([]);
        }
      } catch (error) {
        console.error('Error parsing filter data, clearing...', error);
        localStorage.removeItem(STORAGE_KEYS.FILTERS);
        setFilterConditions([]);
      }
    }
  }, []);

  // Save filter conditions to localStorage
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.FILTERS, filterConditions);
  }, [filterConditions]);

  // Save page size
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.PAGE_SIZE, pageSize);
  }, [pageSize]);

  // Save column config
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.COLUMNS, columnConfig);
  }, [columnConfig]);

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/sales-invoice/sales-invoice-list');
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchSalesInvoices({ page: currentPage, limit: pageSize }));
    dispatch(fetchBranches({}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params = buildQueryParamsFromConditions(filterConditions);
    
    debouncedFetch(params);
    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, filterConditions, debouncedFetch]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
    setColumnConfig(newConfig);
  };

  // Handle pagination change
  const handleTableChange = (page: number, newPageSize: number) => {
    setCurrentPage(page);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setCurrentPage(1);
    }
  };

  // Function to build query params from filter conditions
  const buildQueryParamsFromConditions = (conditions: FilterCondition[]): FetchSalesInvoiceParams => {
    const params: any = {
      page: currentPage,
      limit: pageSize,
    };

    // Add search text if present
    if (searchText) {
      params.search = searchText;
    }

    // Safety check
    if (!Array.isArray(conditions)) {
      console.warn('Filter conditions is not an array:', conditions);
      return params;
    }

    conditions.forEach((condition) => {
      const { field, operator, value } = condition;

      const isValueValid = value !== null && value !== undefined && value !== '';
      const isOperatorWithoutValue = ['is_empty', 'is_not_empty'].includes(operator);

      if (!field || !operator || (!isValueValid && !isOperatorWithoutValue)) {
        return;
      }

      // Map operator to backend format
      switch (operator) {
        case 'equals':
          params[field] = value;
          break;
        case 'between':
          if (Array.isArray(value) && value.length === 2) {
            if (field === 'date' || field.includes('date') || field === 'from_date') {
              params.from_date = value[0];
              params.to_date = value[1];
            }
          }
          break;
        // Add other operators as needed
        default:
          params[field] = value;
      }
    });

    return params;
  };

  // Handle apply filters from FilterPopover
  const handleApplyFilters = (conditions: FilterCondition[]) => {
    setFilterConditions(conditions);
    setCurrentPage(1);
    setFilterPopoverVisible(false);
    message.success('Filters applied successfully');
  };

  const handleResetFilters = () => {
    setFilterConditions([]);
    setSearchText('');
    setCurrentPage(1);
    setFilterPopoverVisible(false);
    localStorage.removeItem(STORAGE_KEYS.FILTERS);
    message.info('Filters reset successfully');
  };

  const handleResetColumns = () => {
    setColumnConfig(INITIAL_COLUMN_CONFIG);
    localStorage.removeItem(STORAGE_KEYS.COLUMNS);
    message.info('Column configuration reset to default');
  };

  // Count active filters (exclude page & limit)
  const activeFiltersCount = Array.isArray(filterConditions) ? filterConditions.length : 0;

  // Handle edit sales invoice
  const handleEdit = (invoiceName: string) => {
    navigate(`/dashboard/sales-invoice/sales-invoice-list/${invoiceName}/edit-sales-invoice`);
  };

  // Handle view sales invoice
  const handleView = (invoiceName: string) => {
    navigate(`/dashboard/sales-invoice/sales-invoice-list/${invoiceName}/view`);
  };

  // Handle delete sales invoice
  const handleDelete = async (invoiceName: string) => {
    try {
      await dispatch(deleteSalesInvoice(invoiceName)).unwrap();
      message.success(`Sales Invoice ${invoiceName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Sales Invoice Deleted Successfully',
        message: `Sales Invoice "${invoiceName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete sales invoice data.',
        error:
          backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique branches for filter
  const uniqueBranches = Array.from(new Set(salesInvoices.map((si) => si.branch)))
    .filter(Boolean)
    .sort();

  // Get unique statuses for filter
  const uniqueStatuses = Array.from(new Set(salesInvoices.map((si) => si.status)))
    .filter(Boolean)
    .sort();

  // Check if invoice is overdue
  const isOverdue = (due_date: string, outstanding: number) => {
    return new Date(due_date) < new Date() && outstanding > 0;
  };

  // Render status badge
  const renderStatus = (status: string, outstanding: number, due_date: string) => {
    const statusColors: { [key: string]: { color: string; bg: string } } = {
      Paid: { color: 'var(--theme-emerald-500)', bg: 'rgba(16, 185, 129, 0.1)' },
      Unpaid: { color: 'var(--theme-amber-500)', bg: 'rgba(245, 158, 11, 0.1)' },
      'Partially Paid': { color: 'var(--theme-blue-500)', bg: 'rgba(59, 130, 246, 0.1)' },
      Draft: { color: 'var(--theme-gray-500)', bg: 'rgba(107, 114, 128, 0.1)' },
      Cancelled: { color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
    };

    const isOverdueInvoice = isOverdue(due_date, outstanding);
    const style = statusColors[status] || statusColors['Draft'];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <Tag
          style={{
            background: style.bg,
            color: style.color,
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
          }}
        >
          {status}
        </Tag>
        {isOverdueInvoice && (
          <Tag
            color="red"
            style={{
              fontSize: '11px',
              padding: '2px 8px',
            }}
          >
            Overdue
          </Tag>
        )}
      </div>
    );
  };

  // Calculate payment progress
  const calculateProgress = (grand_total: number, outstanding: number) => {
    if (grand_total === 0) return 0;
    const paid = grand_total - outstanding;
    return Math.round((paid / grand_total) * 100);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Filter fields configuration for FilterPopover (Frappe style)
  const filterFields: FilterFieldOption[] = [
    {
      key: 'from_date',
      label: 'From Date',
      type: 'date',
      operators: ['equals'],
    },
    {
      key: 'to_date',
      label: 'To Date',
      type: 'date',
      operators: ['equals'],
    },
   // Ubah dari 'branch_ref' menjadi 'branch'
{
  key: 'branch',  // ← Ubah ini
  label: 'Branch',
  type: 'select',
  showSearch: true,
  searchPlaceholder: 'Search branch...',
  loading: branchesLoading,
  operators: ['equals'],  // ← Tambahkan ini untuk konsistensi
  options: branches?.map((b: any) => ({ 
    label: b.name, 
    value: b.name 
  })) || [],
},
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      operators: ['equals'],
      options: uniqueStatuses.map((status) => ({
        label: status,
        value: status,
      })),
    },
  ];

  // All columns definition
  const allColumns = [
    {
      title: 'Invoice',
      key: 'invoice',
      width: '20%',
      render: (text: string, record: SalesInvoice) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              background: isOverdue(record.due_date, record.outstanding_amount)
                ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                : 'linear-gradient(135deg, #6366f1, #4f46e5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
              fontWeight: 600,
            }}
          >
            <FileTextOutlined />
          </div>
          <div>
            <div
            onClick={() => handleEdit(record.name)}
              style={{
                color: 'var(--theme-text-primary)',
                fontWeight: 500,
                marginBottom: '2px',
                cursor: 'pointer',
              }}
               onMouseEnter={(e) => {
            e.currentTarget.style.textDecoration = 'underline';
            e.currentTarget.style.color = 'var(--theme-blue-700)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = 'none';
            e.currentTarget.style.color = 'var(--theme-blue-600)';
          }}
            >
              {record.name}
            </div>
            <div
              style={{
                color: 'var(--theme-text-tertiary)',
                fontSize: '13px',
              }}
            >
              {dayjs(record.posting_date).format('DD MMM YYYY')}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Delivery Note Reference',
      key: 'delivery_note_reference',
      width: '18%',
      render: (text: string, record: SalesInvoice) => (
        <div>
          <div style={{ 
            color: 'var(--theme-text-primary)', 
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <FileTextOutlined style={{ color: 'var(--theme-blue-500)' }} />
            {record.delivery_note_reference}
          </div>
        </div>
      ),
    },
    {
      title: 'Customer',
      key: 'customer',
      width: '18%',
      render: (text: string, record: SalesInvoice) => (
        <div>
          <div style={{ 
            color: 'var(--theme-text-primary)', 
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <UserOutlined style={{ color: 'var(--theme-blue-500)' }} />
            {record.customer_name}
          </div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
            {record.customer}
          </div>
        </div>
      ),
    },
    {
      title: 'Branch',
      dataIndex: 'branch',
      key: 'branch',
      width: '10%',
      render: (text: string) => (
        <Tag
          style={{
            background: 'rgba(59, 130, 246, 0.1)',
            color: 'var(--theme-blue-500)',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 500,
            padding: '4px 12px',
          }}
        >
          {text}
        </Tag>
      ),
    },
    {
      title: 'Due Date',
      dataIndex: 'due_date',
      key: 'due_date',
      width: '12%',
      render: (date: string, record: SalesInvoice) => {
        const isOverdueInvoice = isOverdue(date, record.outstanding_amount);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isOverdueInvoice ? (
              <WarningOutlined style={{ color: 'var(--theme-red-500)' }} />
            ) : (
              <ClockCircleOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
            )}
            <span
              style={{
                color: isOverdueInvoice ? 'var(--theme-red-500)' : 'var(--theme-text-primary)',
                fontWeight: isOverdueInvoice ? 600 : 400,
              }}
            >
              {dayjs(date).format('DD MMM YYYY')}
            </span>
          </div>
        );
      },
    },
    {
      title: 'Amount',
      key: 'amounts',
      width: '15%',
      render: (_: any, record: SalesInvoice) => {
        const progress = calculateProgress(record.grand_total, record.outstanding_amount);
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <DollarOutlined style={{ color: 'var(--theme-emerald-500)' }} />
              <span
                style={{
                  color: 'var(--theme-text-primary)',
                  fontWeight: 600,
                  fontFamily: 'monospace',
                }}
              >
                {formatCurrency(record.grand_total)}
              </span>
            </div>
            <Progress
              percent={progress}
              size="small"
              strokeColor={{
                '0%': '#10b981',
                '100%': '#059669',
              }}
              format={(percent) => `${percent}% paid`}
            />
          </div>
        );
      },
    },
    {
      title: 'Outstanding',
      dataIndex: 'outstanding_amount',
      key: 'outstanding',
      width: '12%',
      render: (amount: number) => (
        <span
          style={{
            color: amount > 0 ? 'var(--theme-amber-500)' : 'var(--theme-emerald-500)',
            fontWeight: 600,
            fontFamily: 'monospace',
          }}
        >
          {formatCurrency(amount)}
        </span>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: '10%',
      render: (_: any, record: SalesInvoice) =>
        renderStatus(record.status, record.outstanding_amount, record.due_date),
    },
    
    // Additional columns
    {
      title: 'Posting Date',
      dataIndex: 'posting_date',
      key: 'posting_date',
      width: '13%',
      render: (date: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CalendarOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>
            {dayjs(date).format('DD MMM YYYY')}
          </span>
        </div>
      ),
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
      width: '15%',
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Cost Center',
      dataIndex: 'cost_center',
      key: 'cost_center',
      width: '15%',
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Project',
      dataIndex: 'project',
      key: 'project',
      width: '15%',
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Sales Person',
      dataIndex: 'sales_person',
      key: 'sales_person',
      width: '15%',
      render: (text: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <UserOutlined style={{ color: 'var(--theme-purple-500)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>
            {text || '-'}
          </span>
        </div>
      ),
    },
    {
      title: 'Territory',
      dataIndex: 'territory',
      key: 'territory',
      width: '12%',
      render: (text: string) => (
        <Tag
          style={{
            background: 'rgba(245, 158, 11, 0.1)',
            color: 'var(--theme-amber-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
          }}
        >
          {text || '-'}
        </Tag>
      ),
    },
    {
      title: 'Payment Terms',
      dataIndex: 'payment_terms_template',
      key: 'payment_terms',
      width: '15%',
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Currency',
      dataIndex: 'currency',
      key: 'currency',
      width: '10%',
      render: (text: string) => (
        <Tag
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            color: 'var(--theme-emerald-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
        >
          {text || 'IDR'}
        </Tag>
      ),
    },
    {
      title: 'Tax Amount',
      dataIndex: 'total_taxes_and_charges',
      key: 'tax_amount',
      width: '13%',
      render: (amount: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {formatCurrency(amount || 0)}
        </span>
      ),
    },
    {
      title: 'Discount',
      dataIndex: 'discount_amount',
      key: 'discount_amount',
      width: '13%',
      render: (amount: number) => (
        <span style={{ color: 'var(--theme-orange-500)', fontFamily: 'monospace' }}>
          {formatCurrency(amount || 0)}
        </span>
      ),
    },
    {
      title: 'Paid Amount',
      key: 'paid_amount',
      width: '13%',
      render: (_: any, record: SalesInvoice) => {
        const paidAmount = record.grand_total - record.outstanding_amount;
        return (
          <span style={{ color: 'var(--theme-emerald-500)', fontFamily: 'monospace', fontWeight: 500 }}>
            {formatCurrency(paidAmount)}
          </span>
        );
      },
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      width: '20%',
      ellipsis: true,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      width: '16%',
      render: (date: string) => (
        <span style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
          {date ? dayjs(date).format('DD MMM YYYY HH:mm') : '-'}
        </span>
      ),
    },
    {
      title: 'Modified At',
      dataIndex: 'modified_at',
      key: 'modified_at',
      width: '16%',
      render: (date: string) => (
        <span style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
          {date ? dayjs(date).format('DD MMM YYYY HH:mm') : '-'}
        </span>
      ),
    },
    
    // Actions column (always last)
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      fixed: 'right' as const,
      render: (_: any, record: SalesInvoice) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleView(record.name),
          },
          {
            key: 'edit',
            label: 'Edit Invoice',
            icon: <EditOutlined />,
            onClick: () => handleEdit(record.name),
          },
          {
            type: 'divider',
          },
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => handleDelete(record.name),
          },
        ];

        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record.name)}
              style={{
                borderColor: 'var(--theme-border-primary)',
                background: 'var(--theme-bg-secondary)',
                color: 'var(--theme-emerald-500)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              Edit
            </Button>
            <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
              <Button
                type="text"
                icon={<MoreOutlined />}
                style={{ color: 'var(--theme-text-secondary)' }}
              />
            </Dropdown>
          </div>
        );
      },
    },
  ];

  // Visible columns based on config
  const visibleColumns = useMemo(() => {
    const visibleKeys = columnConfig
      .filter((col) => col.visible)
      .map((col) => col.key);
    
    const filtered = allColumns.filter((col) => visibleKeys.includes(col.key as string));
    
    // Ensure action column is always last
    const actionColumn = filtered.find((col) => col.key === 'action');
    const otherColumns = filtered.filter((col) => col.key !== 'action');
    
    return actionColumn ? [...otherColumns, actionColumn] : otherColumns;
  }, [columnConfig]);

  return (
    <div className="flex h-screen theme-bg-primary">
      <Sidebar />

      <div className="flex-1 overflow-auto flex flex-col">
        <Navbar />

        {/* Content Area */}
        <div
          style={{
            flex: 1,
            padding: '24px',
            background: 'var(--theme-bg-primary)',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '24px',
            }}
          >
            <div>
              <h1
                style={{
                  color: 'var(--theme-text-primary)',
                  fontSize: '32px',
                  fontWeight: 600,
                  margin: '16px 0 8px 0',
                }}
              >
                Sales Invoice List
              </h1>
              <div
                style={{
                  color: 'var(--theme-text-tertiary)',
                  fontSize: '14px',
                  display: 'flex',
                  gap: '8px',
                }}
              >
                <span>Dashboard</span>
                <span>•</span>
                <span>Sales Invoice</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/sales-invoice/sales-invoice-list/add-sales-invoice')}
              style={{
                background: '#ffffff',
                borderColor: '#ffffff',
                color: '#000000',
                height: '40px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 500,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              }}
              className="add-product-btn"
            >
              Add Invoice
            </Button>
          </div>

          {/* Filters & Table Card */}
          <div
            style={{
              background: 'var(--theme-bg-card)',
              border: '1px solid var(--theme-border-primary)',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: 'var(--theme-shadow-sm)',
            }}
          >
            {/* Filter Bar */}
            <div
              style={{
                display: 'flex',
                gap: '12px',
                marginBottom: '16px',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <Search
                placeholder="Search invoice..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '200px' }}
                className="theme-input"
                onChange={(e) => handleSearch(e.target.value)}
                allowClear
                value={searchText}
              />

              <ColumnSelector
                columns={columnConfig}
                onChange={handleColumnConfigChange}
                storageKey="sales-invoice-list-columns"
                maxHeight={320}
              />

              <Button
                icon={<ClearOutlined />}
                onClick={handleResetColumns}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-secondary)',
                }}
                title="Reset columns to default"
              >
                Reset Columns
              </Button>
              
              {/* Using FilterPopover Component (Frappe style) */}
              <FilterPopover
                fields={filterFields}
                visible={filterPopoverVisible}
                onVisibleChange={setFilterPopoverVisible}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                activeFiltersCount={activeFiltersCount}
                width={680}
                placement="bottomRight"
                initialConditions={filterConditions}
              />
              
              <ExcelExport
  data={selectedInvoicesData}
  fieldGroups={SALES_INVOICE_EXPORT_FIELD_GROUPS}
  filename="Sales_Invoice_Export"
  sheetName="Sales Invoice Data"
  disabled={selectedRowKeys.length === 0}
  buttonText={selectedRowKeys.length > 0 ? `Export (${selectedRowKeys.length})` : 'Export'}
  modalTitle="Export Sales Invoice to Excel"
/>

              <Badge
                count="SOON"
                offset={[-10, -1]}
                style={{
                  backgroundColor: '#999',
                  fontSize: '10px',
                }}
              >
                <Button
                  icon={<SettingOutlined />}
                  className="theme-button"
                  disabled
                  style={{
                    border: '1px solid var(--theme-border-primary)',
                    background: 'var(--theme-bg-secondary)',
                    color: 'var(--theme-text-primary)',
                    cursor: 'not-allowed',
                  }}
                >
                  Settings
                </Button>
              </Badge>
            </div>

            {/* Table */}
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              columns={visibleColumns}
              dataSource={salesInvoices}
              loading={loading}
              rowKey="name"
              pagination={{
                total: pagination?.total || 0,
                current: currentPage,
                pageSize: pageSize,
                showSizeChanger: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                onChange: handleTableChange,
                onShowSizeChange: (_, size) => handleTableChange(1, size),
              }}
              style={{
                background: 'transparent',
              }}
              scroll={{ x: 'max-content' }}
            />
          </div>
        </div>

        <Footer />
      </div>
      <Modal
        isOpen={modalConfig.isOpen}
        onClose={handleModalClose}
        type={modalConfig.type}
        title={modalConfig.title}
        message={modalConfig.message}
        confirmText="OK"
        error={modalConfig.error}
      />
    </div>
  );
};

export default SalesInvoiceList;