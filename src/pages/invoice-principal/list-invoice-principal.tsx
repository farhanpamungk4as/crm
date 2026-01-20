// pages/InvoicePrincipal/InvoicePrincipalList.tsx

'use client'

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
  FileTextOutlined,
  SyncOutlined,
  CheckCircleOutlined,
    UserOutlined,
  ShopOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  BranchesOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchInvoicePrincipals,
  deleteInvoicePrincipal,
} from '../../store/slices/invoicePrincipalSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { useNavigate } from 'react-router-dom';
import type { InvoicePrincipal } from '../../types/invoicePrincipal';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import ModalComponent from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Column configuration
const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'invoice', title: 'Invoice', visible: true, isDefault: true },
  { key: 'customer', title: 'Customer', visible: true, isDefault: true },
  { key: 'branch_division', title: 'Branch & Division', visible: true, isDefault: true },
  { key: 'grand_total', title: 'Grand Total', visible: true, isDefault: true },
  { key: 'match_status', title: 'Match Status', visible: true, isDefault: true },
  { key: 'sync_status', title: 'Sync Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'posting_time', title: 'Posting Time', visible: false, isDefault: false },
  { key: 'reference_id', title: 'Reference ID (Principal)', visible: false, isDefault: false },
  { key: 'delivery_note_ref', title: 'Delivery Note', visible: false, isDefault: false },
  { key: 'sales_invoice_ref', title: 'Sales Invoice Ref', visible: false, isDefault: false },
  { key: 'sales_order_ref', title: 'Sales Order Ref', visible: false, isDefault: false },
  { key: 'branch_code', title: 'Branch Code', visible: false, isDefault: false },
  { key: 'gross_total', title: 'Gross Total', visible: false, isDefault: false },
  { key: 'total', title: 'Total (Before Tax)', visible: false, isDefault: false },
  { key: 'total_taxes', title: 'Total Taxes & Charges', visible: false, isDefault: false },
  { key: 'discount_amount', title: 'Total Discount', visible: false, isDefault: false },
  { key: 'item_count', title: 'Item Count', visible: false, isDefault: false },
  { key: 'promotion_count', title: 'Promotion Count', visible: false, isDefault: false },
  { key: 'is_creating_invoice', title: 'Creating Invoice', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'updated_at', title: 'Updated At', visible: false, isDefault: false },
];



// Interface sesuai backend
interface FetchInvoicePrincipalParams {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  branch_ref?: string;
  customer_ref?: string;
  division_ref?: string;
  name?: string;
}

const InvoicePrincipalList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { invoicePrincipals, loading, error, pagination } = useAppSelector(
    (state: any) => state.invoicePrincipal
  );
  const { branches, loading: branchesLoading } = useAppSelector((state: any) => state.branch);
  const { divisions, loading: divisionsLoading } = useAppSelector((state: any) => state.division);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);

  // Filter states sesuai interface backend
  const [filters, setFilters] = useState<FetchInvoicePrincipalParams>({
    page: 1,
    limit: 10,
    from_date: '',
    to_date: '',
    name: '',
    branch_ref: '',
    customer_ref: '',
    division_ref: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchInvoicePrincipalParams>({ ...filters });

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
    debounce((params: FetchInvoicePrincipalParams) => {
      dispatch(fetchInvoicePrincipals(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/invoice-principal/invoice-principal-list', {replace: true});
      window.location.reload()
    }
  };

  // Initial fetch - Fetch branches, divisions, and invoice principals
  useEffect(() => {
    dispatch(fetchBranches({}));
    dispatch(fetchDivisions({}));
    dispatch(fetchInvoicePrincipals({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchInvoicePrincipalParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (dateRange[0] && dateRange[1]) {
      params.from_date = dateRange[0].format('YYYY-MM-DD');
      params.to_date = dateRange[1].format('YYYY-MM-DD');
    }

    if (filters.branch_ref) {
      params.branch_ref = filters.branch_ref;
    }

    if (filters.customer_ref) {
      params.customer_ref = filters.customer_ref;
    }

    if (filters.division_ref) {
      params.division_ref = filters.division_ref;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, dateRange, filters, debouncedFetch]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setFilters((prev) => ({ ...prev, name: value }));
    setCurrentPage(1);
  };

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
};

  // Handle date range change
  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    setDateRange(dates || [null, null]);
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

  // Open filter popover
  const handleOpenFilterPopover = () => {
    setTempFilters({
      ...filters,
      from_date: dateRange[0]?.format('YYYY-MM-DD') || '',
      to_date: dateRange[1]?.format('YYYY-MM-DD') || '',
      name: searchText,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchInvoicePrincipalParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Handle date range change di popover
  const handlePopoverDateRangeChange = (dates: any) => {
    if (dates && dates.length === 2) {
      setTempFilters((prev) => ({
        ...prev,
        from_date: dates[0]?.format('YYYY-MM-DD') || '',
        to_date: dates[1]?.format('YYYY-MM-DD') || '',
      }));
    } else {
      setTempFilters((prev) => ({
        ...prev,
        from_date: '',
        to_date: '',
      }));
    }
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');

    if (tempFilters.from_date && tempFilters.to_date) {
      setDateRange([dayjs(tempFilters.from_date), dayjs(tempFilters.to_date)]);
    } else {
      setDateRange([null, null]);
    }

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchInvoicePrincipalParams = {
      page: 1,
      limit: pageSize,
      from_date: '',
      to_date: '',
      name: '',
      branch_ref: '',
      customer_ref: '',
      division_ref: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setDateRange([null, null]);
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.info('Filters reset successfully');
  };

  // Count active filters (exclude page & limit)
  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) =>
      key !== 'page' && key !== 'limit' && value !== '' && value !== null && value !== undefined
  ).length;

  // Handle edit invoice principal
  const handleEdit = (id: number) => {
    navigate(`/dashboard/invoice-principal/invoice-principal-list/${id}/edit-invoice-principal`);
  };

  // Handle view invoice principal
  const handleView = (id: number) => {
    navigate(`/dashboard/invoice-principal/invoice-principal-list/${id}/view`);
  };

  // Handle delete invoice principal
  const handleDelete = async (invoicePrincipalName: number) => {
    try {
      await dispatch(deleteInvoicePrincipal(invoicePrincipalName)).unwrap();
      message.success(`Invoice Principal ${invoicePrincipalName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Invoice Principal Deleted Successfully',
        message: `Invoice Principal "${invoicePrincipalName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete invoice principal data.',
        error:
          backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Render match status badge
  const renderMatchStatus = (status: string) => {
    const statusMap: { [key: string]: { color: string; bg: string; icon: any } } = {
      Matched: {
        color: 'var(--theme-emerald-500)',
        bg: 'rgba(16, 185, 129, 0.1)',
        icon: <CheckCircleOutlined />,
      },
      Pending: {
        color: 'var(--theme-amber-500)',
        bg: 'rgba(245, 158, 11, 0.1)',
        icon: <SyncOutlined />,
      },
      'Not Matched': {
        color: 'var(--theme-red-500)',
        bg: 'rgba(239, 68, 68, 0.1)',
        icon: <FileTextOutlined />,
      },
    };

    const statusStyle = statusMap[status] || statusMap['Pending'];

    return (
      <Tag
        icon={statusStyle.icon}
        style={{
          background: statusStyle.bg,
          color: statusStyle.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          width: 'fit-content',
        }}
      >
        {status}
      </Tag>
    );
  };

  // Render sync status badges
  const renderSyncStatus = (record: InvoicePrincipal) => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {record.is_synchronized_to_erp === 1 && (
          <Tag
            color="success"
            style={{
              fontSize: '11px',
              padding: '2px 8px',
            }}
          >
            Synced to ERP
          </Tag>
        )}
        {record.is_synchronizing_to_erp === 1 && record.is_synchronized_to_erp === 0 && (
          <Tag
            color="processing"
            style={{
              fontSize: '11px',
              padding: '2px 8px',
            }}
          >
            Syncing...
          </Tag>
        )}
        {record.is_reconciliation_in_progress === 1 && (
          <Tag
            color="warning"
            style={{
              fontSize: '11px',
              padding: '2px 8px',
            }}
          >
            Reconciling
          </Tag>
        )}
      </div>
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

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'date_range',
      label: 'Posting Date Range',
      icon: <CalendarOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <RangePicker
          style={{
            width: '100%',
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
          placeholder={['Start Date', 'End Date']}
          onChange={handlePopoverDateRangeChange}
          format="YYYY-MM-DD"
          value={
            tempFilters.from_date && tempFilters.to_date
              ? [dayjs(tempFilters.from_date), dayjs(tempFilters.to_date)]
              : null
          }
          suffixIcon={<CalendarOutlined style={{ color: 'var(--theme-text-secondary)' }} />}
          popupClassName="theme-date-picker-dropdown"
        />
      ),
      helpText: 'Filter by invoice posting date range',
    },
    {
      key: 'branch',
      label: 'Branch Location',
      component: (
        <Select
          placeholder="All branches"
          style={{ width: '100%' }}
          value={tempFilters.branch_ref || undefined}
          onChange={(value) => handleTempFilterChange('branch_ref', value)}
          allowClear
          showSearch
          loading={branchesLoading}
          filterOption={(input, option) =>
            (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {branches && branches.length > 0 ? (
            branches.map((branch: any) => (
              <Option key={branch.name} value={branch.name}>
                {branch.name}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No branches available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Select specific branch office',
    },
    {
      key: 'division',
      label: 'Division',
      component: (
        <Select
          placeholder="All divisions"
          style={{ width: '100%' }}
          value={tempFilters.division_ref || undefined}
          onChange={(value) => handleTempFilterChange('division_ref', value)}
          allowClear
          showSearch
          loading={divisionsLoading}
          filterOption={(input, option) =>
            (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {divisions && divisions.length > 0 ? (
            divisions.map((division: any) => (
              <Option key={division.name} value={division.name}>
                {division.division_name || division.name}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No divisions available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by division',
    },
    {
      key: 'customer',
      label: 'Customer Reference',
      component: (
        <Input
          placeholder="Enter customer code"
          style={{ width: '100%' }}
          value={tempFilters.customer_ref || ''}
          onChange={(e) => handleTempFilterChange('customer_ref', e.target.value)}
          allowClear
        />
      ),
      helpText: 'Filter by customer reference code',
    },
  ];

  // All columns definition
const allColumns = [
  {
    title: 'Invoice',
    key: 'invoice',
    width: '18%',
    render: (text: string, record: InvoicePrincipal) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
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
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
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
    title: 'Customer',
    key: 'customer',
    width: '16%',
    render: (text: string, record: InvoicePrincipal) => (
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
          {record.customer_ref}
        </div>
      </div>
    ),
  },
  {
    title: 'Branch & Division',
    key: 'branch_division',
    width: '15%',
    render: (_: any, record: InvoicePrincipal) => (
      <div>
        <div style={{ 
          color: 'var(--theme-text-primary)', 
          fontWeight: 500,
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <BranchesOutlined style={{ color: 'var(--theme-emerald-500)' }} />
          {record.branch_ref}
        </div>
        <div style={{ 
          color: 'var(--theme-text-tertiary)', 
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <ApartmentOutlined style={{ fontSize: '11px' }} />
          {record.division_ref}
        </div>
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
            fontWeight: 600,
            fontFamily: 'monospace',
          }}
        >
          {formatCurrency(amount)}
        </span>
      </div>
    ),
  },
  {
    title: 'Match Status',
    dataIndex: 'sales_invoice_match_status',
    key: 'match_status',
    width: '12%',
    render: (status: string) => renderMatchStatus(status),
  },
  {
    title: 'Sync Status',
    key: 'sync_status',
    width: '12%',
    render: (_: any, record: InvoicePrincipal) => renderSyncStatus(record),
  },
  
  // Additional columns
  {
    title: 'Posting Time',
    dataIndex: 'posting_time',
    key: 'posting_time',
    width: '12%',
    render: (time: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <ClockCircleOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {time || '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Reference ID (Principal)',
    dataIndex: 'reference_id_principal_app',
    key: 'reference_id',
    width: '18%',
    render: (text: string) => (
      <span style={{ 
        color: 'var(--theme-text-primary)', 
        fontFamily: 'monospace',
        fontSize: '13px'
      }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Delivery Note',
    dataIndex: 'delivery_note_ref',
    key: 'delivery_note_ref',
    width: '15%',
    render: (text: string) => (
      <Tag
        style={{
          background: 'rgba(139, 92, 246, 0.1)',
          color: 'var(--theme-violet-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {text || '-'}
      </Tag>
    ),
  },
  {
    title: 'Sales Invoice Ref',
    dataIndex: 'sales_invoice_ref',
    key: 'sales_invoice_ref',
    width: '15%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Sales Order Ref',
    dataIndex: 'sales_order_ref',
    key: 'sales_order_ref',
    width: '15%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Branch Code',
    dataIndex: 'branch_code',
    key: 'branch_code',
    width: '12%',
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
        {text || '-'}
      </Tag>
    ),
  },
  {
    title: 'Gross Total',
    dataIndex: 'gross_total',
    key: 'gross_total',
    width: '13%',
    render: (amount: number) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {formatCurrency(amount || 0)}
      </span>
    ),
  },
  {
    title: 'Total (Before Tax)',
    dataIndex: 'total',
    key: 'total',
    width: '13%',
    render: (amount: number) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {formatCurrency(amount || 0)}
      </span>
    ),
  },
  {
    title: 'Total Taxes & Charges',
    dataIndex: 'total_taxes_and_charges',
    key: 'total_taxes',
    width: '15%',
    render: (amount: number) => (
      <span style={{ color: 'var(--theme-orange-500)', fontFamily: 'monospace', fontWeight: 500 }}>
        {formatCurrency(amount || 0)}
      </span>
    ),
  },
  {
    title: 'Total Discount',
    key: 'discount_amount',
    width: '13%',
    render: (_: any, record: InvoicePrincipal) => {
      // Calculate total discount from items if available
      const totalDiscount = record.items?.reduce((sum, item) => sum + (item.discount_amount || 0), 0) || 0;
      return (
        <span style={{ color: 'var(--theme-red-500)', fontFamily: 'monospace' }}>
          {formatCurrency(totalDiscount)}
        </span>
      );
    },
  },
  {
    title: 'Item Count',
    key: 'item_count',
    width: '10%',
    render: (_: any, record: InvoicePrincipal) => (
      <Tag
        style={{
          background: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--theme-emerald-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 600,
        }}
      >
        {record.items?.length || 0} items
      </Tag>
    ),
  },
  {
    title: 'Promotion Count',
    key: 'promotion_count',
    width: '12%',
    render: (_: any, record: InvoicePrincipal) => (
      <Tag
        style={{
          background: 'rgba(245, 158, 11, 0.1)',
          color: 'var(--theme-amber-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 600,
        }}
      >
        {record.promotions?.length || 0} promos
      </Tag>
    ),
  },
  {
    title: 'Creating Invoice',
    dataIndex: 'is_creating_sales_invoice',
    key: 'is_creating_invoice',
    width: '13%',
    render: (value: number) => (
      <Tag
        icon={value === 1 ? <SyncOutlined spin /> : <CheckCircleOutlined />}
        style={{
          background: value === 1 ? 'rgba(245, 158, 11, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value === 1 ? 'var(--theme-amber-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {value === 1 ? 'In Progress' : 'Completed'}
      </Tag>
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
    title: 'Updated At',
    dataIndex: 'updated_at',
    key: 'updated_at',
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
    render: (_: any, record: InvoicePrincipal) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.id),
        },
        {
          key: 'edit',
          label: 'Edit Invoice',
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
              <h1
                style={{
                  color: 'var(--theme-text-primary)',
                  fontSize: '32px',
                  fontWeight: 600,
                  margin: '16px 0 8px 0',
                }}
              >
                Invoice Principal List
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
                <span>Invoice Principal</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() =>
                navigate('/dashboard/invoice-principal/invoice-principal-list/add-invoice-principal')
              }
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
              Add Invoice Principal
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
              <RangePicker
                style={{
                  width: 280,
                  backgroundColor: 'var(--theme-bg-secondary)',
                  borderColor: 'var(--theme-border-primary)',
                }}
                className="theme-input"
                placeholder={['From Date', 'To Date']}
                onChange={handleDateRangeChange}
                format="YYYY-MM-DD"
                value={dateRange[0] && dateRange[1] ? [dateRange[0], dateRange[1]] : null}
                suffixIcon={<CalendarOutlined style={{ color: 'var(--theme-text-secondary)' }} />}
                popupClassName="theme-date-picker-dropdown"
              />

              <Search
                placeholder="Search invoice code..."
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
    storageKey="invoice-principal-list-columns"
    maxHeight={320}
  />

              {/* Using FilterPopover Component */}
              <FilterPopover
                fields={filterFields}
                visible={filterPopoverVisible}
                onVisibleChange={setFilterPopoverVisible}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                activeFiltersCount={activeFiltersCount}
                width={420}
                placement="bottomRight"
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

            {/* Active Filters Display */}
            {activeFiltersCount > 0 && (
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
                {filters.name && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, name: '' }));
                      setSearchText('');
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Name: {filters.name}
                  </Tag>
                )}
                {filters.branch_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, branch_ref: '' }));
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Branch: {filters.branch_ref}
                  </Tag>
                )}
                {filters.customer_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, customer_ref: '' }));
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Customer: {filters.customer_ref}
                  </Tag>
                )}
                {filters.division_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, division_ref: '' }));
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Division: {filters.division_ref}
                  </Tag>
                )}
                {(filters.from_date || filters.to_date) && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, from_date: '', to_date: '' }));
                      setDateRange([null, null]);
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Date: {filters.from_date} → {filters.to_date}
                  </Tag>
                )}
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
            )}

            {/* Table */}
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              columns={visibleColumns}
              dataSource={invoicePrincipals}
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

export default InvoicePrincipalList;