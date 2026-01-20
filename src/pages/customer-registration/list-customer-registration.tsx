// pages/CustomerRegistration/CustomerRegistrationList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  TagOutlined,
  BranchesOutlined,
  UserOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  ShopOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterCondition, type FilterFieldOption } from '../../components/filterfrappe';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import ExcelExport, { type ExportFieldGroup } from '../../components/ExcelExport';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchCustomerRegistrations,
  deleteCustomerRegistration,
} from '../../store/slices/customerRegistrationSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { useNavigate } from 'react-router-dom';
import type { CustomerRegistration } from '../../types/customerRegistration';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';

const { Search } = Input;
const { RangePicker } = DatePicker;

// Storage keys
const STORAGE_KEYS = {
  FILTERS: 'customer-registration-list-filters',
  COLUMNS: 'customer-registration-list-columns',
  PAGE_SIZE: 'customer-registration-list-pagesize',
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

// Interface untuk fetch params
export interface FetchCustomerRegistrationParams {
  page?: number;
  limit?: number;
  name?: string;
  branch_ref?: string;
  customer_type?: string;
  customer_group?: string;
  territory?: string;
  workflow_state?: string;
  registration_date_from?: string;
  registration_date_to?: string;
}

// Initial column configuration
const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'name', title: 'Customer Registration', visible: true, isDefault: true },
  { key: 'customer', title: 'Customer', visible: true, isDefault: true },
  { key: 'branch', title: 'Branch', visible: true, isDefault: true },
  { key: 'customer_type', title: 'Type', visible: true, isDefault: true },
  { key: 'territory', title: 'Territory', visible: true, isDefault: true },
  { key: 'grand_total', title: 'Grand Total', visible: true, isDefault: true },
  { key: 'workflow_state', title: 'Workflow State', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  { key: 'customer_group', title: 'Customer Group', visible: false, isDefault: false },
  { key: 'registration_date', title: 'Registration Date', visible: false, isDefault: false },
];

// Export field groups
const CUSTOMER_REGISTRATION_EXPORT_FIELD_GROUPS: ExportFieldGroup[] = [
  {
    groupName: '📋 Customer Registration Information',
    fields: [
      { key: 'id', label: 'ID', defaultSelected: true },
      { key: 'name', label: 'Name', defaultSelected: true },
      { key: 'customer_name', label: 'Customer Name', defaultSelected: true },
      { key: 'registered_customer_id', label: 'Customer ID', defaultSelected: true },
      { key: 'branch_code', label: 'Branch Code', defaultSelected: true },
      { key: 'branch_name', label: 'Branch Name', defaultSelected: true },
      { key: 'customer_type', label: 'Customer Type', defaultSelected: true },
      { key: 'customer_group', label: 'Customer Group', defaultSelected: true },
      { key: 'territory', label: 'Territory', defaultSelected: true },
      { key: 'workflow_state', label: 'Workflow State', defaultSelected: true },
      { 
        key: 'grand_total', 
        label: 'Grand Total', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'registration_date', 
        label: 'Registration Date', 
        defaultSelected: true,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { 
        key: 'created_at', 
        label: 'Created At', 
        defaultSelected: false,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
      { 
        key: 'updated_at', 
        label: 'Updated At', 
        defaultSelected: false,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
    ],
  },
];

const CustomerRegistrationList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { customerRegistrations, loading, error, pagination } = useAppSelector(
    (state) => state.customerRegistration
  );
  const { branches } = useAppSelector((state) => state.branch);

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

  // Filter state
  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>(() => {
    const saved = loadFromLocalStorage(STORAGE_KEYS.FILTERS, []);
    return Array.isArray(saved) ? saved : [];
  });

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
    debounce((params: FetchCustomerRegistrationParams) => {
      dispatch(fetchCustomerRegistrations(params));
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

  // Save to localStorage
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.FILTERS, filterConditions);
  }, [filterConditions]);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.PAGE_SIZE, pageSize);
  }, [pageSize]);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.COLUMNS, columnConfig);
  }, [columnConfig]);

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/customer-registration/customer-registration-list', {replace: true});
      window.location.reload();
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchCustomerRegistrations({ page: currentPage, limit: pageSize }));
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
    if (error) {
      message.error(error);
    }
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

  // Function to build query params from filter conditions
  const buildQueryParamsFromConditions = (conditions: FilterCondition[]): FetchCustomerRegistrationParams => {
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
            if (field === 'registration_date' || field.includes('date')) {
              params.registration_date_from = value[0];
              params.registration_date_to = value[1];
            }
          }
          break;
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

  // Calculate active filters count
  const activeFiltersCount = Array.isArray(filterConditions) ? filterConditions.length : 0;

  // Handle edit Customer Registration
  const handleEdit = (id: number) => {
    navigate(`/dashboard/customer-registration/customer-registration-list/${id}/edit-customer-registration`);
  };

  // Handle view Customer Registration
  const handleView = (id: number) => {
    navigate(`/dashboard/customer-registration/customer-registration-list/${id}/view`);
  };

  // Handle delete Customer Registration
  const handleDelete = async (name: string, id: number) => {
    try {
      await dispatch(deleteCustomerRegistration(id.toString())).unwrap();
      message.success(`Customer Registration ${name} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Customer Registration Deleted Successfully',
        message: `Customer Registration "${name}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete Customer Registration data.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Column selector handler
  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => setColumnConfig(newConfig);

  // Get unique values for filters
  const uniqueBranches = Array.from(
    new Set(customerRegistrations.map((cr) => cr.branch_name))
  )
    .filter(Boolean)
    .sort();

  const uniqueCustomerTypes = Array.from(
    new Set(customerRegistrations.map((cr) => cr.customer_type))
  )
    .filter(Boolean)
    .sort();

  const uniqueCustomerGroups = Array.from(
    new Set(customerRegistrations.map((cr) => cr.customer_group))
  )
    .filter(Boolean)
    .sort();

  const uniqueTerritories = Array.from(
    new Set(customerRegistrations.map((cr) => cr.territory))
  )
    .filter(Boolean)
    .sort();

  const uniqueWorkflowStates = Array.from(
    new Set(customerRegistrations.map((cr) => cr.workflow_state))
  )
    .filter(Boolean)
    .sort();

  // Render workflow state badge
  const renderWorkflowState = (state: string) => {
    const stateColors: { [key: string]: { color: string; bg: string } } = {
      Draft: { color: 'var(--theme-gray-500)', bg: 'rgba(107, 114, 128, 0.1)' },
      'Pending Approval': {
        color: 'var(--theme-orange-500)',
        bg: 'rgba(251, 146, 60, 0.1)',
      },
      Approved: { color: 'var(--theme-emerald-500)', bg: 'rgba(16, 185, 129, 0.1)' },
      Rejected: { color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
      Completed: { color: 'var(--theme-blue-500)', bg: 'rgba(59, 130, 246, 0.1)' },
    };

    const style = stateColors[state] || stateColors['Draft'];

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
        {state}
      </Tag>
    );
  };

  // Render customer type badge
  const renderCustomerType = (type: string) => {
    const typeColors: { [key: string]: string } = {
      'Modern Trade': 'blue',
      'General Trade': 'green',
      Horeca: 'orange',
      Wholesale: 'purple',
      Retail: 'cyan',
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

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Filter fields configuration for FilterPopover
  const filterFields: FilterFieldOption[] = [
    {
      key: 'registration_date',
      label: 'Registration Date',
      type: 'date',
      operators: ['between'],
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
      key: 'workflow_state',
      label: 'Workflow State',
      type: 'select',
      operators: ['equals'],
      options: uniqueWorkflowStates.map((state) => ({
        label: state,
        value: state,
      })),
    },
  ];

  // Selected data for export
  const selectedCustomerRegistrationsData = useMemo(() => {
    return customerRegistrations.filter(cr => selectedRowKeys.includes(cr.id || cr.name));
  }, [customerRegistrations, selectedRowKeys]);

  // All columns definition
  const allColumns = [
    {
      title: 'Customer Registration',
      dataIndex: 'name',
      key: 'name',
      width: '20%',
      render: (text: string, record: CustomerRegistration) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              background:
                record.workflow_state === 'Approved'
                  ? 'linear-gradient(135deg, #10b981, #059669)'
                  : record.workflow_state === 'Draft'
                    ? 'linear-gradient(135deg, #6b7280, #4b5563)'
                    : 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
              fontWeight: 600,
            }}
          >
            <UserOutlined />
          </div>
          <div>
            <div
              onClick={() => handleEdit(record.id as any)}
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
            <div
              style={{
                color: 'var(--theme-text-tertiary)',
                fontSize: '13px',
              }}
            >
              {dayjs(record.registration_date).format('DD MMM YYYY')}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Customer',
      key: 'customer',
      width: '18%',
      render: (_: any, record: CustomerRegistration) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {record.customer_name}
          </div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
            {record.registered_customer_id}
          </div>
        </div>
      ),
    },
    {
      title: 'Branch',
      key: 'branch',
      width: '15%',
      render: (_: any, record: CustomerRegistration) => (
        <div>
          <Tag
            color="blue"
            style={{
              borderRadius: '6px',
              fontWeight: 500,
              padding: '4px 12px',
            }}
          >
            {record.branch_name}
          </Tag>
          <div
            style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px', marginTop: '4px' }}
          >
            {record.branch_code}
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'customer_type',
      key: 'customer_type',
      width: '12%',
      render: (type: string) => renderCustomerType(type),
    },
    {
      title: 'Customer Group',
      dataIndex: 'customer_group',
      key: 'customer_group',
      width: '12%',
      render: (group: string) => (
        <Tag
          style={{
            background: 'rgba(147, 51, 234, 0.1)',
            color: 'var(--theme-purple-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
        >
          {group}
        </Tag>
      ),
    },
    {
      title: 'Territory',
      dataIndex: 'territory',
      key: 'territory',
      width: '10%',
      render: (territory: string) => (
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
          {territory}
        </Tag>
      ),
    },
    {
      title: 'Grand Total',
      dataIndex: 'grand_total',
      key: 'grand_total',
      width: '12%',
      render: (amount: number) => (
        <div
          style={{
            color: 'var(--theme-text-primary)',
            fontWeight: 600,
          }}
        >
          {formatCurrency(amount)}
        </div>
      ),
    },
    {
      title: 'Registration Date',
      dataIndex: 'registration_date',
      key: 'registration_date',
      width: '12%',
      render: (date: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {date ? dayjs(date).format('DD MMM YYYY') : '-'}
        </span>
      ),
    },
    {
      title: 'Workflow State',
      dataIndex: 'workflow_state',
      key: 'workflow_state',
      width: '10%',
      render: (state: string) => renderWorkflowState(state),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      fixed: 'right' as const,
      render: (_: any, record: CustomerRegistration) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => record.id && handleView(record.id),
          },
          {
            key: 'edit',
            label: 'Edit Registration',
            icon: <EditOutlined />,
            onClick: () => record.id && handleEdit(record.id),
          },
          {
            type: 'divider',
          },
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => record.id && handleDelete(record.name, record.id),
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
                Customer Registration List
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
                <span>Customer Registration</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/customer-registration/customer-registration-list/add-customer-registration')}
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
              Add Customer Registration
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
                placeholder="Search Customer Registration..."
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
                storageKey="customer-registration-list-columns"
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

              <ExcelExport
                data={selectedCustomerRegistrationsData}
                fieldGroups={CUSTOMER_REGISTRATION_EXPORT_FIELD_GROUPS}
                filename="Customer_Registration_Export"
                sheetName="Customer Registration"
                disabled={selectedRowKeys.length === 0}
                buttonText={selectedRowKeys.length > 0 ? `Export (${selectedRowKeys.length})` : 'Export'}
                modalTitle="Export Customer Registration Data to Excel"
              />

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
              <div
                style={{
                  marginBottom: '16px',
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                  border: '1px solid #BFDBFE',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ color: '#1E40AF', fontWeight: 600 }}>
                  ✓ {selectedRowKeys.length} Customer Registration(s) selected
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
              dataSource={customerRegistrations}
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

export default CustomerRegistrationList;