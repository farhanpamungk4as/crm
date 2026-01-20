// pages/ECash/ECashList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import { Table, Tag, Button, Input, Select, message, Dropdown, DatePicker, Badge } from 'antd';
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
  CalendarOutlined,
  ClearOutlined,
  BankOutlined,
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
  SyncOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterFieldOption, type FilterCondition } from '../../components/filterfrappe';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchECashes, deleteECash } from '../../store/slices/eCashSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { useNavigate } from 'react-router-dom';
import type { ECash } from '../../types/eCash';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import ModalComponent from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';
import { fetchSalesPersons } from '../../store/slices/salesPersonSlice';


const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Storage keys for localStorage
const STORAGE_KEYS = {
  FILTERS: 'e-cash-list-filters',
  COLUMNS: 'e-cash-list-columns',
  PAGE_SIZE: 'e-cash-list-pagesize',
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
  { key: 'e_cash_code', title: 'E-Cash Code', visible: true, isDefault: true },
  { key: 'branch', title: 'Branch', visible: true, isDefault: true },
  { key: 'collector', title: 'Collector', visible: true, isDefault: true },
  { key: 'grand_total', title: 'Grand Total', visible: true, isDefault: true },
  { key: 'doc_status', title: 'Doc Status', visible: true, isDefault: true },
  { key: 'sync_status', title: 'Sync Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'posting_date', title: 'Posting Date', visible: false, isDefault: false },
  { key: 'branch_code', title: 'Branch Code', visible: false, isDefault: false },
  { key: 'company', title: 'Company', visible: false, isDefault: false },
  { key: 'remarks', title: 'Remarks', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

// Interface sesuai backend
interface FetchECashParams {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  name?: string;
  branch_ref?: string;
  collector_ref?: string;
}

const ECashList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { eCashes, loading, error, pagination } = useAppSelector((state: any) => state.eCash);
  const { branches, loading: branchesLoading } = useAppSelector((state: any) => state.branch);
  const { salesPersons, loading: salesPersonsLoading } = useAppSelector((state: any) => state.salesPerson);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  
  // Initialize states from localStorage
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(
    loadFromLocalStorage(STORAGE_KEYS.PAGE_SIZE, 10)
  );
  
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [collectorSearchText, setCollectorSearchText] = useState('');
  
  // Column visibility state - load from localStorage
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(() => {
    const saved = loadFromLocalStorage(STORAGE_KEYS.COLUMNS, null);
    return saved || INITIAL_COLUMN_CONFIG;
  });
  
  // Filter states - load from localStorage
const [filterConditions, setFilterConditions] = useState<FilterCondition[]>(() => {
  const saved = loadFromLocalStorage(STORAGE_KEYS.FILTERS, []);
  return Array.isArray(saved) ? saved : [];
});

const [branchSearchText, setBranchSearchText] = useState('');

const debouncedBranchSearch = useCallback(
  debounce((value: string) => {
    if (value) {
      dispatch(fetchBranches({ limit: 50, name: value }));
    } else {
      dispatch(fetchBranches({ limit: 50 })); // Reset ke default jika kosong
    }
  }, 500),
  [dispatch]
);

const handleBranchSearch = (value: string) => {
  setBranchSearchText(value);
  debouncedBranchSearch(value);
};

  // Temporary filter state untuk modal (sebelum apply)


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
      (params: FetchECashParams) => {
        dispatch(fetchECashes(params));
      },
      500
    ),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/e-cash/e-cash-list');
    }
  };

  

  const debouncedCollectorSearch = useCallback(
  debounce((value: string) => {
    if (value) {
      dispatch(fetchSalesPersons({ limit: 50, name: value }));
    } else {
      dispatch(fetchSalesPersons({ limit: 50 })); // Reset ke default jika kosong
    }
  }, 500),
  [dispatch]
);

const handleCollectorSearch = (value: string) => {
  setCollectorSearchText(value);
  debouncedCollectorSearch(value);
};

  // Save filters to localStorage whenever they change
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

  // Save page size to localStorage
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.PAGE_SIZE, pageSize);
  }, [pageSize]);

  // Save column config to localStorage
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.COLUMNS, columnConfig);
  }, [columnConfig]);

  // Initial fetch - Fetch branches and e-cashes
  useEffect(() => {
    dispatch(fetchBranches({})); // Fetch all branches
    dispatch(fetchSalesPersons({})); 
    dispatch(fetchECashes({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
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

  // Handle column config change
  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
    setColumnConfig(newConfig);
  };

  // Handle date range change


  // Handle pagination change
  const handleTableChange = (page: number, newPageSize: number) => {
  setCurrentPage(page);
  if (newPageSize !== pageSize) {
    setPageSize(newPageSize);
    setCurrentPage(1);
  }
};

// Apply filters
const handleApplyFilters = (conditions: FilterCondition[]) => {
  setFilterConditions(conditions);
  setCurrentPage(1);
  setFilterPopoverVisible(false);
  message.success('Filters applied successfully');
};

// Reset filters
const handleResetFilters = () => {
  setFilterConditions([]);
  setSearchText('');
  setCurrentPage(1);
  setFilterPopoverVisible(false);
  localStorage.removeItem(STORAGE_KEYS.FILTERS);
  message.info('Filters reset successfully');
};

  // Open filter popover


  // Handle temp filter change
  
  // Handle date range change di popover
  
  // Function to build query params from filter conditions
const buildQueryParamsFromConditions = (conditions: FilterCondition[]): FetchECashParams => {
  const params: any = {
    page: currentPage,
    limit: pageSize,
  };

  // Add search text if present
  if (searchText) {
    params.name = searchText;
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
          if (field === 'posting_date' || field.includes('date')) {
            params.from_date = value[0];
            params.to_date = value[1];
          }
        }
        break;
      case 'not_equals':
        params[`${field}_ne`] = value;
        break;
      case 'contains':
        params[`${field}_like`] = value;
        break;
      case 'greater_than':
        params[`${field}_gt`] = value;
        break;
      case 'less_than':
        params[`${field}_lt`] = value;
        break;
      default:
        params[field] = value;
    }
  });

  return params;
};

  // Apply filters dari popover
 

  // Reset filters
 

  // Reset columns to default
  const handleResetColumns = () => {
    setColumnConfig(INITIAL_COLUMN_CONFIG);
    localStorage.removeItem(STORAGE_KEYS.COLUMNS);
    message.info('Column configuration reset to default');
  };

  const activeFiltersCount = Array.isArray(filterConditions) ? filterConditions.length : 0;

  // Handle edit e-cash
  const handleEdit = (id: number) => {
    navigate(`/dashboard/e-cash/e-cash-list/${id}/edit-e-cash`);
  };

  // Handle view e-cash
  const handleView = (id: number) => {
    navigate(`/dashboard/e-cash/e-cash-list/${id}/view`);
  };

  // Handle delete e-cash
  const handleDelete = async (eCashName: number) => {
    try {
      await dispatch(deleteECash(eCashName)).unwrap();
      message.success(`E-Cash ${eCashName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'E-Cash Deleted Successfully',
        message: `E-Cash "${eCashName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete e-cash data.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Render doc status badge
  const renderDocStatus = (docstatus_id: number) => {
    const statusMap: { [key: number]: { label: string; color: string; bg: string } } = {
      0: { label: 'Draft', color: 'var(--theme-gray-500)', bg: 'rgba(107, 114, 128, 0.1)' },
      1: { label: 'Submitted', color: 'var(--theme-blue-500)', bg: 'rgba(59, 130, 246, 0.1)' },
      2: { label: 'Cancelled', color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
    };

    const status = statusMap[docstatus_id] || statusMap[0];

    return (
      <Tag
        style={{
          background: status.bg,
          color: status.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {status.label}
      </Tag>
    );
  };

  // Render sync status badge
  const renderSyncStatus = (sync_status: string) => {
    const isSynced = sync_status === '1';
    return (
      <Tag
        style={{
          background: isSynced
            ? 'rgba(16, 185, 129, 0.1)'
            : 'rgba(245, 158, 11, 0.1)',
          color: isSynced ? 'var(--theme-emerald-500)' : 'var(--theme-amber-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {isSynced ? 'Synced' : 'Pending'}
      </Tag>
    );
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const renderActiveFilters = () => {
  if (!Array.isArray(filterConditions) || filterConditions.length === 0) return null;

  const operatorLabels: { [key: string]: string } = {
    equals: 'Equals',
    between: 'Between',
    contains: 'Contains',
    greater_than: 'Greater Than',
    less_than: 'Less Than',
  };

  return (
    <div
      style={{
        marginBottom: '16px',
        padding: '12px 16px',
        background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
        border: '1px solid #BBF7D0',
        borderRadius: '8px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        alignItems: 'center',
      }}
    >
      <span style={{ color: '#166534', fontWeight: 600, marginRight: '4px' }}>
        🎯 Active Filters:
      </span>
      {filterConditions.map((condition) => {
        const fieldConfig = filterFieldOptions.find((f) => f.key === condition.field);
        const operatorLabel = operatorLabels[condition.operator] || condition.operator;
        let valueDisplay = condition.value;

        if (Array.isArray(condition.value)) {
          if (fieldConfig?.type === 'daterange' || fieldConfig?.type === 'date') {
            const [start, end] = condition.value;
            valueDisplay = `${dayjs(start).format('DD MMM YYYY')} - ${dayjs(end).format('DD MMM YYYY')}`;
          } else {
            valueDisplay = condition.value.join(' - ');
          }
        } else if (fieldConfig?.type === 'select') {
          const option = fieldConfig.options?.find((o) => o.value === condition.value);
          valueDisplay = option?.label || condition.value;
        }

        return (
          <Tag
            key={condition.id}
            closable
            onClose={() => {
              setFilterConditions(filterConditions.filter((c) => c.id !== condition.id));
            }}
            style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
          >
            {fieldConfig?.label}: {operatorLabel === 'Between' ? '' : operatorLabel} {valueDisplay}
          </Tag>
        );
      })}
      <Button
        type="link"
        size="small"
        onClick={handleResetFilters}
        icon={<ClearOutlined />}
        style={{ color: '#DC2626', fontWeight: 500, marginLeft: '4px' }}
      >
        Clear All
      </Button>
    </div>
  );
};

  // Define filter fields for FilterPopover
  const filterFieldOptions: FilterFieldOption[] = [
  {
    key: 'posting_date',
    label: 'Posting Date',
    type: 'daterange',
  },
  {
    key: 'name',
    label: 'E-Cash Code',
    type: 'text',
  },
    {
    key: 'branch_code',
    label: 'Branch Code',
    type: 'select',
    showSearch: true,
    searchPlaceholder: 'Search branch code...',
    onSearch: handleBranchSearch, // Tambahkan ini
    loading: branchesLoading,
    options: branches?.map((b: any) => ({ 
      label: `${b.code} - ${b.name}`, // Tampilkan code dan name
      value: b.code
    })) || [],
  },
  {
    key: 'branch_ref',
    label: 'Branch Name',
    type: 'select',
    showSearch: true,
    searchPlaceholder: 'Search branch name...',
    onSearch: handleBranchSearch, // Tambahkan ini
    loading: branchesLoading,
    options: branches?.map((b: any) => ({ 
      label: `${b.name || b.ref || 'N/A'}${b.code ? ` (${b.code})` : ''}`,
      value: b.name
    })) || [],
  },
  
  {
    key: 'collector_ref',
    label: 'Collector',
    type: 'select',
    showSearch: true,
    searchPlaceholder: 'Search collector...',
    onSearch: handleCollectorSearch,
    loading: salesPersonsLoading,
    options: salesPersons?.map((sp: any) => ({ 
      label: `${sp.sales_person} (${sp.name})`,
      value: sp.name 
    })) || [],
  },
  {
    key: 'grand_total',
    label: 'Grand Total',
    type: 'number',
  },
  {
    key: 'docstatus_id',
    label: 'Document Status',
    type: 'select',
    options: [
      { label: 'Draft', value: 0 },
      { label: 'Submitted', value: 1 },
      { label: 'Cancelled', value: 2 },
    ],
  },
];

  // All columns definition
  const allColumns = [
    {
      title: 'E-Cash Code',
      key: 'e_cash_code',
      width: '20%',
      render: (text: string, record: ECash) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
              fontWeight: 600,
            }}
          >
            EC
          </div>
          <div>
            <div
            onClick={() => handleEdit(record.id)}
              style={{
                cursor: 'pointer',
                color: 'var(--theme-text-primary)',
                fontWeight: 500,
                marginBottom: '2px',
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
      title: 'Branch',
      key: 'branch',
      width: '15%',
      render: (text: string, record: ECash) => (
        <div>
          <div style={{ 
            color: 'var(--theme-text-primary)', 
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <BankOutlined style={{ color: 'var(--theme-blue-500)' }} />
            {record.branch_ref}
          </div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
            {record.branch_code}
          </div>
        </div>
      ),
    },
    {
      title: 'Collector',
      dataIndex: 'collector_ref',
      key: 'collector',
      width: '15%',
      render: (text: string | undefined) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <UserOutlined style={{ color: 'var(--theme-purple-500)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
        </div>
      ),
    },
    {
      title: 'Grand Total',
      dataIndex: 'grand_total',
      key: 'grand_total',
      width: '13%',
      render: (amount: number) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <DollarOutlined style={{ color: 'var(--theme-emerald-500)' }} />
          <span
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              fontFamily: 'monospace',
            }}
          >
            {formatCurrency(amount)}
          </span>
        </div>
      ),
    },
    {
      title: 'Doc Status',
      dataIndex: 'docstatus_id',
      key: 'doc_status',
      width: '12%',
      render: (docstatus_id: number) => renderDocStatus(docstatus_id),
    },
    {
      title: 'Sync Status',
      dataIndex: 'sync_status',
      key: 'sync_status',
      width: '12%',
      render: (sync_status: string) => renderSyncStatus(sync_status),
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
      title: 'Branch Code',
      dataIndex: 'branch_code',
      key: 'branch_code',
      width: '13%',
      render: (text: string) => (
        <Tag
          style={{
            background: 'rgba(59, 130, 246, 0.1)',
            color: 'var(--theme-blue-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
        >
          {text}
        </Tag>
      ),
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
      width: '15%',
      render: (text: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <BankOutlined style={{ color: 'var(--theme-indigo-500)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
        </div>
      ),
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
      width: '13%',
      fixed: 'right' as const,
      render: (_: any, record: ECash) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleView(record.id),
          },
          {
            key: 'edit',
            label: 'Edit E-Cash',
            icon: <EditOutlined />,
            onClick: () => handleEdit(record.id),
          },
          {
            type: 'divider',
          },
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => handleDelete(record.id),
          },
        ];

        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record.id)}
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                }}
              ></div>
              <h1
                style={{
                  color: 'var(--theme-text-primary)',
                  fontSize: '32px',
                  fontWeight: 600,
                  margin: '16px 0 8px 0',
                }}
              >
                E-Cash List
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
                <span>E-Cash</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/e-cash/e-cash-list/add-e-cash')}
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
              Add E-Cash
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
                placeholder="Search e-cash code..."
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
                storageKey={STORAGE_KEYS.COLUMNS}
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
              
              {/* Using FilterPopover Component */}
              <FilterPopover
  fields={filterFieldOptions}
  visible={filterPopoverVisible}
  onVisibleChange={setFilterPopoverVisible}
  onApply={handleApplyFilters}
  onReset={handleResetFilters}
  activeFiltersCount={activeFiltersCount}
  width={520}
  placement="bottomRight"
  initialConditions={filterConditions}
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
                  icon={<DownloadOutlined />}
                  className="theme-button"
                  disabled
                  style={{
                    border: '1px solid var(--theme-border-primary)',
                    background: 'var(--theme-bg-secondary)',
                    color: 'var(--theme-text-primary)',
                    cursor: 'not-allowed',
                  }}
                >
                  Export
                </Button>
              </Badge>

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

        {renderActiveFilters()}

            {/* Table */}
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              columns={visibleColumns}
              dataSource={eCashes}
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

      <ModalComponent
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

export default ECashList;