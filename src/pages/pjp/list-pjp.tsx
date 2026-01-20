// pages/PJP/PJPList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ActionDropdown from '../../components/ActionDropdown';
import {
  SendOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { Table, Tag, Button, Input, Select, message, Dropdown, DatePicker, Badge } from 'antd';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import {
  SearchOutlined,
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
  TagOutlined,
  BranchesOutlined,
  UserOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterCondition, type FilterFieldOption } from '../../components/filterfrappe';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchPJPs, deletePJP, bulkSubmitPJPs } from '../../store/slices/pjpSlice';
import { fetchSalesPersons } from '../../store/slices/salesPersonSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { useNavigate } from 'react-router-dom';
import type { PJP } from '../../types/pjp';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';
import ExcelExport, { type ExportFieldGroup } from '../../components/ExcelExport';


const STORAGE_KEYS = {
  FILTERS: 'pjp-list-filters',
  COLUMNS: 'pjp-list-columns',
  PAGE_SIZE: 'pjp-list-pagesize',
};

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

const { Search } = Input;
const { RangePicker } = DatePicker;

export interface FetchPJPParams {
  offset?: number;
  page?: number;
  limit?: number;
  name?: string;
  from_date?: string;
  to_date?: string;
  branch_ref?: string;
  customer_ref?: string;
  division_ref?: string;
  salesman_ref?: string;
  type?: string;
  docstatus?: number;
}

export interface BulkSubmitResponse {
  results: Array<{
    id: number;
    status: 'success' | 'failed';
    error?: string;
  }>;
}

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'name', title: 'PJP', visible: true, isDefault: true },
  { key: 'salesman', title: 'Salesman', visible: true, isDefault: true },
  { key: 'branch', title: 'Branch', visible: true, isDefault: true },
  { key: 'type', title: 'Type', visible: true, isDefault: true },
  { key: 'customer_stops', title: 'Customer Stops', visible: true, isDefault: true },
  { key: 'docstatus', title: 'Status', visible: true, isDefault: true },
  { key: 'created_at', title: 'Created At', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  { key: 'date', title: 'Date', visible: false, isDefault: false },
  { key: 'salesman_ref', title: 'Salesman Ref', visible: false, isDefault: false },
  { key: 'branch_ref', title: 'Branch Ref', visible: false, isDefault: false },
];

const PJP_EXPORT_FIELD_GROUPS: ExportFieldGroup[] = [
  {
    groupName: '📋 PJP Information',
    fields: [
      { key: 'id', label: 'ID', defaultSelected: true },
      { key: 'name', label: 'PJP Name', defaultSelected: true },
      { key: 'salesman_ref', label: 'Salesman Ref', defaultSelected: true },
      { key: 'salesman_name', label: 'Salesman Name', defaultSelected: true },
      { key: 'branch_ref', label: 'Branch Ref', defaultSelected: true },
      { key: 'branch_name', label: 'Branch Name', defaultSelected: true },
      { 
        key: 'date', 
        label: 'Date', 
        defaultSelected: true,
        render: (value : any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { key: 'type', label: 'Type', defaultSelected: true },
      { key: 'docstatus', label: 'Status', defaultSelected: true },
      { key: 'docstatus', label: 'Doc Status', defaultSelected: false },
      { 
        key: 'created_at', 
        label: 'Created At', 
        defaultSelected: false,
        render: (value : any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
      { 
        key: 'updated_at', 
        label: 'Updated At', 
        defaultSelected: false,
        render: (value : any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
    ],
  },
  {
    groupName: '🛒 Customer Stop Details',
    groupKey: 'customer_stop', // ← Ini adalah key dari nested array di data PJP
    isNestedArray: true,       // ← Menandakan ini adalah nested array
    fields: [
      { key: 'customer_ref', label: 'Customer Ref', defaultSelected: true },
      { key: 'customer_name', label: 'Customer Name', defaultSelected: true },
      { key: 'division_ref', label: 'Division Ref', defaultSelected: false },
      { key: 'branch_ref', label: 'Stop Branch Ref', defaultSelected: false },
      { key: 'address_ref', label: 'Address Ref', defaultSelected: false },
      { 
        key: 'credit_limit', 
        label: 'Credit Limit', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'longitude', label: 'Longitude', defaultSelected: false },
      { key: 'latitude', label: 'Latitude', defaultSelected: false },
      { key: 'sales_invoice_ref', label: 'Sales Invoice Ref', defaultSelected: false },
      { 
        key: 'posting_date', 
        label: 'Posting Date', 
        defaultSelected: false,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { 
        key: 'invoice_amount', 
        label: 'Invoice Amount', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'due_date', 
        label: 'Due Date', 
        defaultSelected: false,
        render: (value : any)  => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { key: 'description', label: 'Description', defaultSelected: false },
      { key: 'delivery_note_id', label: 'Delivery Note ID', defaultSelected: false },
      { key: 'remark', label: 'Remark', defaultSelected: false },
      { 
        key: 'outstanding_amount', 
        label: 'Outstanding Amount', 
        defaultSelected: true,
        render: (value : any) => value ? Number(value).toLocaleString() : '0'
      },
    ],
  },
];

const PJPList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { pjps, loading, error, pagination } = useAppSelector((state) => state.pjp);
  const { salesPersons } = useAppSelector((state) => state.salesPerson);
  const { branches } = useAppSelector((state) => state.branch);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
    const [salesPersonSearchText, setSalesPersonSearchText] = useState('');
    const [exportLoading, setExportLoading] = useState(false);
const [fullExportData, setFullExportData] = useState<any[]>([]);

    

  // Confirmation modal state
  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    type: 'submit' | null;
    count: number;
  }>({
    isOpen: false,
    type: null,
    count: 0,
  });

  // Column selector state
  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => setColumnConfig(newConfig);


const [pageSize, setPageSize] = useState(
  loadFromLocalStorage(STORAGE_KEYS.PAGE_SIZE, 10)
);

const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(() => {
  const saved = loadFromLocalStorage(STORAGE_KEYS.COLUMNS, null);
  return saved || INITIAL_COLUMN_CONFIG;
});
  // Filter state
  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>(() => {
  const saved = loadFromLocalStorage(STORAGE_KEYS.FILTERS, []);
  return Array.isArray(saved) ? saved : [];
});

const fetchAllFilteredData = async () => {
  try {
    setExportLoading(true);
    
    // Build params dengan filter yang sama tapi limit 100000
    const params = buildQueryParamsFromConditions(filterConditions);
    const exportParams = {
      ...params,
      page: 1,
      limit: 100000, // Fetch semua data dengan limit maksimal
    };
    
    // Fetch data menggunakan dispatch
    const response = await dispatch(fetchPJPs(exportParams)).unwrap();
    
    // Set data untuk export
    setFullExportData(response.data || response || []);
    
    return response.data || response || [];
  } catch (error) {
    console.error('Error fetching export data:', error);
    message.error('Failed to fetch export data');
    return [];
  } finally {
    setExportLoading(false);
  }
};

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
    payload?: any;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
    payload: undefined,
  });

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce((params: FetchPJPParams) => {
      dispatch(fetchPJPs(params));
    }, 500),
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
      navigate('/dashboard/pjp/pjp-list');
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchPJPs({ page: currentPage, limit: pageSize }));
    dispatch(fetchSalesPersons({ limit: 1000 }));
    dispatch(fetchBranches({ limit: 1000 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch when filters change
  useEffect(() => {
  const params = buildQueryParamsFromConditions(filterConditions);
  
  debouncedFetch(params);
  return () => debouncedFetch.cancel();
}, [currentPage, pageSize, searchText, filterConditions, debouncedFetch]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) message.error(error);
  }, [error]);

// Handle search
const handleSearch = (value: string) => {
  setSearchText(value);
  setCurrentPage(1);
};

// Handle pagination change
const handleTableChange = (page: number, newPageSize: number) => {
  setCurrentPage(page);
  if (newPageSize !== pageSize) {
    setPageSize(newPageSize);
    setCurrentPage(1);
  }
};
const debouncedSalesPersonSearch = useCallback(
  debounce((value: string) => {
    if (value) {
      dispatch(fetchSalesPersons({ limit: 50, name: value }));
    } else {
      dispatch(fetchSalesPersons({ limit: 50 })); // Reset ke default jika kosong
    }
  }, 500),
  [dispatch]
);

const handleSalesPersonSearch = (value: string) => {
  setSalesPersonSearchText(value);
  debouncedSalesPersonSearch(value);
};

  // Convert FilterCondition to FetchPJPParams
  const convertConditionsToParams = (conditions: FilterCondition[]): Partial<FetchPJPParams> => {
    const params: Partial<FetchPJPParams> = {};
    
    console.log('🔄 Converting conditions to params:', conditions); // ✅ DEBUG

    conditions.forEach((condition) => {
      if (condition.operator === 'equals' && condition.value) {
        const key = condition.field as keyof FetchPJPParams;
        
        // Handle date range specially
        if (condition.field === 'from_date' || condition.field === 'to_date') {
          params[key] = condition.value;
        } else {
          params[key] = condition.value as any;
        }
        
        console.log(`🔄 Setting ${condition.field} = ${condition.value}`); // ✅ DEBUG
      }
    });

    console.log('🔄 Final params:', params); // ✅ DEBUG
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
  // Calculate active filters count
  const activeFiltersCount = Array.isArray(filterConditions) ? filterConditions.length : 0;

  const handleEdit = (pjpId: number) => {
    navigate(`/dashboard/pjp/pjp-list/${pjpId}/edit-pjp`);
  };

  const handleView = (pjpId: number) => {
    navigate(`/dashboard/pjp/pjp-list/${pjpId}/view`);
  };

  const handleDelete = async (id: number) => {
    try {
      await dispatch(deletePJP(id)).unwrap();
      message.success(`PJP ${id} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'PJP Deleted Successfully',
        message: `PJP "${id}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete PJP data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  const handleBulkSubmit = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select at least one PJP to submit');
      return;
    }

    setConfirmModalConfig({
      isOpen: true,
      type: 'submit',
      count: selectedRowKeys.length,
    });
  };


const exportData = useMemo(() => {
  return fullExportData.length > 0 ? fullExportData : pjps;
}, [fullExportData, pjps]);

// Check apakah ada filter aktif
const hasActiveFilters = useMemo(() => {
  return activeFiltersCount > 0 || searchText.trim() !== '';
}, [activeFiltersCount, searchText]);

  const executeBulkSubmit = async () => {
    try {
      setIsBulkSubmitting(true);
      setConfirmModalConfig({ isOpen: false, type: null, count: 0 });
      
      const ids = selectedRowKeys.map(key => Number(key));
      
      const response = await dispatch(bulkSubmitPJPs(ids)).unwrap();
      
      const results = response?.results || [];
      
      if (results.length === 0) {
        message.warning('No results returned from server');
        return;
      }
      
      const successCount = results.filter((r: any) => r.status === 'success').length;
      const failedCount = results.filter((r: any) => r.status === 'failed').length;
      
      const successItems = results.filter((r: any) => r.status === 'success');
      const failedItems = results.filter((r: any) => r.status === 'failed');
      
      if (successCount > 0 && failedCount === 0) {
        setModalConfig({
          isOpen: true,
          type: 'success',
          title: 'Bulk Submit Successful',
          message: `All ${successCount} PJP(s) have been submitted successfully.`,
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            successItems: successItems.map((item: any) => ({ id: item.id, status: item.status })),
          },
        });
        message.success(`All ${successCount} PJP(s) submitted successfully!`);
      } else if (successCount > 0 && failedCount > 0) {
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Bulk Submit Completed with Errors',
          message: `${successCount} PJP(s) submitted successfully, but ${failedCount} failed.`,
          error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            successItems: successItems.map((item: any) => ({ id: item.id, status: item.status })),
            failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
          },
        });
        message.warning(`${successCount} submitted, ${failedCount} failed`);
      } else {
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Bulk Submit Failed',
          message: `All ${failedCount} PJP(s) failed to submit.`,
          error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
          },
        });
        message.error(`All ${failedCount} PJP(s) failed to submit`);
      }
      
      setSelectedRowKeys([]);
      dispatch(fetchPJPs({ page: currentPage, limit: pageSize }));
    } catch (err: any) {
      console.error('Bulk Submit Error:', err);
      const errorMessage = err?.message || err?.error || 'Failed to submit PJPs';
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Bulk Submit Error',
        message: 'An unexpected error occurred while submitting PJPs.',
        error: errorMessage,
      });
    } finally {
      setIsBulkSubmitting(false);
    }
  };


  // Function to build query params from filter conditions
const buildQueryParamsFromConditions = (conditions: FilterCondition[]): FetchPJPParams => {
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
          if (field === 'date' || field.includes('date')) {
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
  const bulkActionItems: MenuProps['items'] = [
    {
      key: 'bulk-submit',
      label: 'Submit Selected',
      icon: <SendOutlined />,
      onClick: handleBulkSubmit,
      disabled: selectedRowKeys.length === 0 || isBulkSubmitting,
    },
  ];

  // Get unique types and statuses from current data
  const uniqueTypes = Array.from(new Set(pjps.map((p) => p.type))).filter(Boolean).sort();
  const uniqueStatuses = Array.from(new Set(pjps.map((p) => p.docstatus))).filter(Boolean).sort();

const renderStatus = (docstatus: number | string) => {
  // Mapping dari number/string ke display status
  let displayStatus: string;
  
  if (typeof docstatus === 'number' || !isNaN(Number(docstatus))) {
    const statusNum = Number(docstatus);
    const statusMap: { [key: number]: string } = {
      0: 'Draft',
      1: 'Submitted',
      2: 'Cancelled',
    };
    displayStatus = statusMap[statusNum] || 'Unknown';
  } else {
    displayStatus = docstatus; // Sudah string dari backend
  }

  const statusColors: { [key: string]: { color: string; bg: string } } = {
    Draft: { color: 'var(--theme-slate-600)', bg: 'rgba(100, 116, 139, 0.1)' },
    Submitted: { color: 'var(--theme-blue-500)', bg: 'rgba(59, 130, 246, 0.1)' },
    Cancelled: { color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
    Active: { color: 'var(--theme-emerald-500)', bg: 'rgba(16, 185, 129, 0.1)' },
    Inactive: { color: 'var(--theme-gray-500)', bg: 'rgba(107, 114, 128, 0.1)' },
    Completed: { color: 'var(--theme-blue-500)', bg: 'rgba(59, 130, 246, 0.1)' },
  };

  const style = statusColors[displayStatus] || statusColors['Draft'];

  return (
    <Tag
      style={{
        background: style.bg,
        color: style.color,
        border: 'none',
        borderRadius: '6px',
        padding: '4px 12px',
        fontWeight: 500,
      }}
    >
      {displayStatus}
    </Tag>
  );
};
  const renderType = (type: string) => {
    const typeColors: { [key: string]: string } = {
      Collection: 'blue',
      Delivery: 'green',
      Visit: 'orange',
      Survey: 'purple',
    };

    return (
      <Tag
        color={typeColors[type] || 'default'}
        style={{
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 12px',
        }}
      >
        {type}
      </Tag>
    );
  };

  // Filter fields configuration for FilterPopover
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
    {
      key: 'branch_ref',
      label: 'Branch',
      type: 'select',
      operators: ['equals'],
      options: branches.map((branch) => ({
        label: branch.name,
        value: branch.name,
      })),
    },
   {
  key: 'type',
  label: 'Type',
  type: 'select',
  operators: ['equals'],
  options: [
    { label: 'Sales', value: 'sales' },
    { label: 'Collection', value: 'collection' },
  ],
},
 {
    key: 'salesman_ref',
    label: 'Salesman',
    type: 'select',
    showSearch: true,                          // ✅ Enable search
    searchPlaceholder: 'Search sales person...', // ✅ Placeholder
    onSearch: handleSalesPersonSearch,         // ✅ Handler search
    loading: false,                            // ✅ Loading state (bisa ditambahkan state terpisah jika perlu)
    options: salesPersons?.map((sp: any) => ({ 
      label: `${sp.sales_person} (${sp.name})`, // Tampilkan nama + code
      value: sp.name 
    })) || [],
  },
    {
      key: 'docstatus',
      label: 'Status',
      type: 'select',
      operators: ['equals'],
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
  title: 'PJP',
  dataIndex: 'name',
  key: 'name',
  width: '20%',
  render: (text: string, record: PJP) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '8px',
          background:
            record.docstatus === 0
              ? 'linear-gradient(135deg, #10b981, #059669)'
              : 'linear-gradient(135deg, #6b7280, #4b5563)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          color: '#fff',
          fontWeight: 600,
        }}
      >
        <EnvironmentOutlined />
      </div>
      <div>
        <div 
          onClick={() => handleEdit(record.id)}
          style={{ 
            color: 'var(--theme-blue-600)', 
            fontWeight: 500, 
            marginBottom: '2px',
            cursor: 'pointer',
            textDecoration: 'none',
            transition: 'all 0.2s ease',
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
          {text}
        </div>
        <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
          {record.date ? dayjs(record.date).format('DD MMM YYYY') : '-'}
        </div>
      </div>
    </div>
  ),
},
    {
      title: 'Salesman',
      key: 'salesman',
      width: '18%',
      render: (_: any, record: PJP) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>{record.salesman_name}</div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>{record.salesman_ref}</div>
        </div>
      ),
    },
    {
      title: 'Branch',
      key: 'branch',
      width: '15%',
      render: (_: any, record: PJP) => (
        <div>
          <Tag color="blue" style={{ borderRadius: '6px', fontWeight: 500, padding: '4px 12px' }}>
            {record.branch_name}
          </Tag>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px', marginTop: '4px' }}>
            {record.branch_ref}
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: '12%',
      render: (type: string) => renderType(type),
    },
    {
      title: 'Customer Stops',
      key: 'customer_stops',
      width: '12%',
      render: (_: any, record: PJP) => {
        const stopsCount = record.customer_stop?.length || 0;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                color: '#fff',
                fontWeight: 600,
              }}
            >
              {stopsCount}
            </div>
            <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
              {stopsCount === 1 ? 'stop' : 'stops'}
            </span>
          </div>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'docstatus',
      key: 'docstatus',
      width: '10%',
      render: (status: string) => renderStatus(status),
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      width: '13%',
      render: (date: string) => (
        <div style={{ color: 'var(--theme-text-primary)' }}>
          {date ? dayjs(date).format('DD MMM YYYY HH:mm') : '-'}
        </div>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: '12%',
      render: (date: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {date ? dayjs(date).format('YYYY-MM-DD') : '-'}
        </span>
      ),
    },
    {
      title: 'Salesman Ref',
      dataIndex: 'salesman_ref',
      key: 'salesman_ref',
      width: '12%',
      render: (v: string) => <span style={{ fontFamily: 'monospace' }}>{v || '-'}</span>,
    },
    {
      title: 'Branch Ref',
      dataIndex: 'branch_ref',
      key: 'branch_ref',
      width: '12%',
      render: (v: string) => <span style={{ fontFamily: 'monospace' }}>{v || '-'}</span>,
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      fixed: 'right' as const,
      render: (_: any, record: PJP) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => record.id && handleView(record.id),
          },
          {
            key: 'edit',
            label: 'Edit PJP',
            icon: <EditOutlined />,
            onClick: () => record.id && handleEdit(record.id),
          },
          { type: 'divider' },
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => record.id && handleDelete(record.id),
          },
        ];

        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"
              size="small"
              icon={<EditOutlined />}
              onClick={() => record.id && handleEdit(record.id)}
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
              <Button type="text" icon={<MoreOutlined />} style={{ color: 'var(--theme-text-secondary)' }} />
            </Dropdown>
          </div>
        );
      },
    },
  ];

  // Visible columns based on ColumnSelector config
  const visibleColumns = useMemo(() => {
    const visibleKeys = columnConfig.filter((c) => c.visible).map((c) => c.key);
    const filtered = allColumns.filter((col) => visibleKeys.includes(col.key as string));

    const actionColumn = filtered.find((col) => col.key === 'action');
    const otherColumns = filtered.filter((col) => col.key !== 'action');

    return actionColumn ? [...otherColumns, actionColumn] : otherColumns;
  }, [columnConfig, allColumns]);

  return (
    <div className="flex h-screen theme-bg-primary">
      <Sidebar />

      <div className="flex-1 overflow-auto flex flex-col">
        <Navbar />

        <div style={{ flex: 1, padding: '24px', background: 'var(--theme-bg-primary)' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
            <div>
              <h1 style={{ color: 'var(--theme-text-primary)', fontSize: '32px', fontWeight: 600, margin: '16px 0 8px 0' }}>
                Permanent Journey Plan List
              </h1>
              <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '14px', display: 'flex', gap: '8px' }}>
                <span>Dashboard</span>
                <span>•</span>
                <span>PJP</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <ActionDropdown
                items={bulkActionItems}
                buttonText={
                  selectedRowKeys.length > 0
                    ? `Bulk Actions (${selectedRowKeys.length})`
                    : 'Bulk Actions'
                }
                buttonIcon={<CheckCircleOutlined />}
                loading={isBulkSubmitting}
                disabled={selectedRowKeys.length === 0}
              />

              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate('/dashboard/pjp/pjp-list/add-pjp')}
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
                Add PJP
              </Button>
            </div>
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
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
              <Search
                placeholder="Search PJP..."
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
                storageKey="pjp-list-columns"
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

{!hasActiveFilters ? (
  <Button
    icon={<DownloadOutlined />}
    disabled
    style={{
      border: '1px solid var(--theme-border-primary)',
      background: 'var(--theme-bg-secondary)',
      color: 'var(--theme-text-tertiary)',
      opacity: 0.5,
      cursor: 'not-allowed',
    }}
    title="⚠️ Please apply filters first to export data"
  >
    Export (Filter Required)
  </Button>
) : (
  <ExcelExport
    data={[]} // ✅ Data kosong, akan di-fetch via onBeforeExport
    fieldGroups={PJP_EXPORT_FIELD_GROUPS}
    filename={`PJP_Export_${dayjs().format('YYYYMMDD_HHmmss')}`}
    sheetName="PJP Data"
    disabled={false}
    buttonText={exportLoading ? 'Fetching Data...' : `Export (${pagination?.total || 0} records)`}
    modalTitle="Export Filtered PJP Data to Excel"
    loading={exportLoading} // ✅ Tambahkan loading prop
    onBeforeExport={async () => { // ✅ Tambahkan onBeforeExport callback
      // Fetch semua data sebelum export
      const params = buildQueryParamsFromConditions(filterConditions);
      const exportParams = {
        ...params,
        page: 1,
        limit: 100000,
      };
      
      const response = await dispatch(fetchPJPs(exportParams)).unwrap();
      
      return response.data || response || [];
    }}
  />
)}

              <Badge count="SOON" offset={[-10, -1]} style={{ backgroundColor: '#999', fontSize: '10px' }}>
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

            {/* Selected Items Info */}
            {selectedRowKeys.length > 0 && (
              <div style={{ 
                marginBottom: '16px', 
                padding: '12px 16px', 
                background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', 
                border: '1px solid #BFDBFE',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <span style={{ color: '#1E40AF', fontWeight: 600 }}>
                  ✓ {selectedRowKeys.length} PJP(s) selected
                </span>
                <Button 
                  type="link" 
                  size="small" 
                  onClick={() => setSelectedRowKeys([])}
                  style={{ color: '#DC2626', fontWeight: 500 }}
                >
                  Clear Selection
                </Button>
              </div>
            )}

            {/* Table */}
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
                preserveSelectedRowKeys: true,
              }}
              columns={visibleColumns as any}
              dataSource={pjps}
              loading={loading}
              rowKey={(record: any) => record?.id ?? record?.name}
              pagination={{
                total: pagination?.total || 0,
                current: currentPage,
                pageSize: pageSize,
                showSizeChanger: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                onChange: handleTableChange,
                onShowSizeChange: (_, size) => handleTableChange(1, size),
              }}
              style={{ background: 'transparent' }}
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
        payload={modalConfig.payload}
      />

      <Modal
        isOpen={confirmModalConfig.isOpen}
        onClose={() => setConfirmModalConfig({ isOpen: false, type: null, count: 0 })}
        type="success"
        title="Confirm Bulk Submit"
        message={`Are you sure you want to submit ${confirmModalConfig.count} PJP(s)?`}
        confirmText="Yes, Submit"
        onConfirm={executeBulkSubmit}
      />
    </div>
  );
};

export default PJPList;