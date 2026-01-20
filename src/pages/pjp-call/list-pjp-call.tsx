// pages/PJPCall/PJPCallList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import { Table, Tag, Button, Input, Select, message, Dropdown, DatePicker, Badge } from 'antd';
import {
  SearchOutlined,
  ColumnHeightOutlined,
  DownloadOutlined,
  SettingOutlined,
  MoreOutlined,
  PlusOutlined,
  EditOutlined,
  EyeOutlined,
  DeleteOutlined,
  CalendarOutlined,
  ClearOutlined,
  BranchesOutlined,
  UserOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  ShopOutlined,
  TagsOutlined,
  CommentOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchPJPCalls, deletePJPCall } from '../../store/slices/pjpCallSlice';
import { useNavigate } from 'react-router-dom';
import type { PJPCall } from '../../types/pjpCall';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Column configuration
const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'customer', title: 'Customer', visible: true, isDefault: true },
  { key: 'branch_ref', title: 'Branch', visible: true, isDefault: true },
  { key: 'sales_person', title: 'Sales Person', visible: true, isDefault: true },
  { key: 'check_in_time', title: 'Check-in Time', visible: true, isDefault: true },
  { key: 'check_out_time', title: 'Check-out Time', visible: true, isDefault: true },
  { key: 'duration', title: 'Duration', visible: true, isDefault: true },
  { key: 'quotation', title: 'Quotation', visible: true, isDefault: true },
  { key: 'remark', title: 'Remark', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'pjp_plan_id', title: 'PJP Plan ID', visible: false, isDefault: false },
  { key: 'pjp_stop_id', title: 'PJP Stop ID', visible: false, isDefault: false },
  { key: 'customer_address', title: 'Customer Address', visible: false, isDefault: false },
  { key: 'customer_phone', title: 'Customer Phone', visible: false, isDefault: false },
  { key: 'check_in_location', title: 'Check-in Location', visible: false, isDefault: false },
  { key: 'check_out_location', title: 'Check-out Location', visible: false, isDefault: false },
  { key: 'distance_from_customer', title: 'Distance (Check-in)', visible: false, isDefault: false },
  { key: 'check_out_distance', title: 'Distance (Check-out)', visible: false, isDefault: false },
  { key: 'visit_purpose', title: 'Visit Purpose', visible: false, isDefault: false },
  { key: 'visit_result', title: 'Visit Result', visible: false, isDefault: false },
  { key: 'next_action', title: 'Next Action', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'updated_at', title: 'Updated At', visible: false, isDefault: false },
];



// Interface untuk fetch params
export interface FetchPJPCallParams {
  page?: number;
  limit?: number;
  branch_ref?: string;
  customer_ref?: string;
  permanent_journey_plan_id?: number;
  permanent_journey_plan_stop_id?: number;
  is_quotation_created?: boolean;
  check_in_date_from?: string;
  check_in_date_to?: string;
}

const PJPCallList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { pjpCalls, loading, error, pagination } = useAppSelector(
    (state) => state.pjpCall
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [branchFilter, setBranchFilter] = useState<string>('');
  const [customerFilter, setCustomerFilter] = useState<string>('');
  const [quotationFilter, setQuotationFilter] = useState<boolean | undefined>(undefined);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchPJPCallParams>({
    page: 1,
    limit: 10,
    branch_ref: '',
    customer_ref: '',
    is_quotation_created: undefined,
    check_in_date_from: '',
    check_in_date_to: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchPJPCallParams>({ ...filters });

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
    debounce((params: FetchPJPCallParams) => {
      dispatch(fetchPJPCalls(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/pjp/pjp-call-list');
    }
  };

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
};
const formatDistance = (meters: number | null): string => {
  if (!meters) return '-';
  if (meters < 1000) {
    return `${meters.toFixed(0)}m`;
  } else {
    return `${(meters / 1000).toFixed(2)}km`;
  }
};

  // Initial fetch
  useEffect(() => {
    dispatch(fetchPJPCalls({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchPJPCallParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (dateRange[0] && dateRange[1]) {
      params.check_in_date_from = dateRange[0].format('YYYY-MM-DD');
      params.check_in_date_to = dateRange[1].format('YYYY-MM-DD');
    }

    if (branchFilter) {
      params.branch_ref = branchFilter;
    }

    if (customerFilter) {
      params.customer_ref = customerFilter;
    }

    if (quotationFilter !== undefined) {
      params.is_quotation_created = quotationFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    dateRange,
    branchFilter,
    customerFilter,
    quotationFilter,
    debouncedFetch,
  ]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCustomerFilter(value);
    setCurrentPage(1);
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
      check_in_date_from: dateRange[0]?.format('YYYY-MM-DD') || '',
      check_in_date_to: dateRange[1]?.format('YYYY-MM-DD') || '',
      branch_ref: branchFilter,
      customer_ref: customerFilter,
      is_quotation_created: quotationFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchPJPCallParams, value: any) => {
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
        check_in_date_from: dates[0]?.format('YYYY-MM-DD') || '',
        check_in_date_to: dates[1]?.format('YYYY-MM-DD') || '',
      }));
    } else {
      setTempFilters((prev) => ({
        ...prev,
        check_in_date_from: '',
        check_in_date_to: '',
      }));
    }
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setBranchFilter(tempFilters.branch_ref || '');
    setCustomerFilter(tempFilters.customer_ref || '');
    setQuotationFilter(tempFilters.is_quotation_created);

    if (tempFilters.check_in_date_from && tempFilters.check_in_date_to) {
      setDateRange([
        dayjs(tempFilters.check_in_date_from),
        dayjs(tempFilters.check_in_date_to),
      ]);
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
    const resetFilters: FetchPJPCallParams = {
      page: 1,
      limit: pageSize,
      branch_ref: '',
      customer_ref: '',
      is_quotation_created: undefined,
      check_in_date_from: '',
      check_in_date_to: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setBranchFilter('');
    setCustomerFilter('');
    setQuotationFilter(undefined);
    setDateRange([null, null]);
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.info('Filters reset successfully');
  };

  // Count active filters (exclude page & limit)
  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) =>
      key !== 'page' &&
      key !== 'limit' &&
      value !== '' &&
      value !== null &&
      value !== undefined
  ).length;

  // Handle edit PJP Call
  const handleEdit = (id: number) => {
    navigate(`/dashboard/pjp-call/pjp-call-list/${id}/edit-pjp-call`);
  };

  // Handle view PJP Call
  const handleView = (id: number) => {
    navigate(`/dashboard/pjp/pjp-call-list/${id}/view`);
  };

  // Handle delete PJP Call
  const handleDelete = async (id: number) => {
    try {
      await dispatch(deletePJPCall(id.toString())).unwrap();
      message.success(`PJP Call deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'PJP Call Deleted Successfully',
        message: `PJP Call has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete PJP Call data.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique branches for filter
  const uniqueBranches = Array.from(new Set(pjpCalls.map((pc) => pc.branch_ref)))
    .filter(Boolean)
    .sort();

  // Get unique customers for filter
  const uniqueCustomers = Array.from(
    new Set(
      pjpCalls.map((pc) => ({ ref: pc.customer_ref, name: pc.customer_name })).map((c) => c.ref)
    )
  )
    .map((ref) => pjpCalls.find((pc) => pc.customer_ref === ref))
    .filter(Boolean)
    .sort((a, b) => a!.customer_name.localeCompare(b!.customer_name));

  // Calculate call duration
  const calculateDuration = (checkIn: string, checkOut: string): string => {
    const start = dayjs(checkIn);
    const end = dayjs(checkOut);
    const diff = end.diff(start, 'minute');

    if (diff < 60) {
      return `${diff}m`;
    } else {
      const hours = Math.floor(diff / 60);
      const minutes = diff % 60;
      return `${hours}h ${minutes}m`;
    }
  };

  // Render quotation status badge
  const renderQuotationStatus = (isCreated: boolean) => {
    return isCreated ? (
      <Tag
        style={{
          background: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--theme-emerald-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
        icon={<CheckCircleOutlined />}
      >
        Created
      </Tag>
    ) : (
      <Tag
        style={{
          background: 'rgba(239, 68, 68, 0.1)',
          color: 'var(--theme-red-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        No Quotation
      </Tag>
    );
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'date_range',
      label: 'Check-in Date Range',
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
            tempFilters.check_in_date_from && tempFilters.check_in_date_to
              ? [
                  dayjs(tempFilters.check_in_date_from),
                  dayjs(tempFilters.check_in_date_to),
                ]
              : null
          }
          suffixIcon={<CalendarOutlined style={{ color: 'var(--theme-text-secondary)' }} />}
          popupClassName="theme-date-picker-dropdown"
        />
      ),
      helpText: 'Filter by check-in date range',
    },
    {
      key: 'branch_ref',
      label: 'Branch',
      icon: <BranchesOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All branches"
          style={{ width: '100%' }}
          value={tempFilters.branch_ref || undefined}
          onChange={(value) => handleTempFilterChange('branch_ref', value)}
          allowClear
          showSearch
          filterOption={(input, option) =>
            (option?.children as unknown as string)
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueBranches && uniqueBranches.length > 0 ? (
            uniqueBranches.map((branch) => (
              <Option key={branch} value={branch}>
                {branch}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No branches available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Select specific branch',
    },
    {
      key: 'customer_ref',
      label: 'Customer',
      icon: <UserOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All customers"
          style={{ width: '100%' }}
          value={tempFilters.customer_ref || undefined}
          onChange={(value) => handleTempFilterChange('customer_ref', value)}
          allowClear
          showSearch
          filterOption={(input, option) =>
            (option?.children as unknown as string)
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueCustomers && uniqueCustomers.length > 0 ? (
            uniqueCustomers.map((customer) => (
              <Option key={customer!.customer_ref} value={customer!.customer_ref}>
                {customer!.customer_name}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No customers available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Select specific customer',
    },
    {
      key: 'is_quotation_created',
      label: 'Quotation Status',
      icon: <FileTextOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All statuses"
          style={{ width: '100%' }}
          value={tempFilters.is_quotation_created}
          onChange={(value) => handleTempFilterChange('is_quotation_created', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={true}>Quotation Created</Option>
          <Option value={false}>No Quotation</Option>
        </Select>
      ),
      helpText: 'Filter by quotation creation status',
    },
  ];

  // All columns definition
const allColumns = [
  {
    title: 'Customer',
    key: 'customer',
    width: '20%',
    render: (_: any, record: PJPCall) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background: record.is_quotation_created
              ? 'linear-gradient(135deg, #10b981, #059669)'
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
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.customer_name}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '13px',
            }}
          >
            {record.customer_ref}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Branch',
    dataIndex: 'branch_ref',
    key: 'branch_ref',
    width: '10%',
    render: (branch: string) => (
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
        {branch}
      </Tag>
    ),
  },
  {
    title: 'Sales Person',
    key: 'sales_person',
    width: '15%',
    render: (_: any, record: PJPCall) => (
      <div>
        {record.sales_person ? (
          <>
            <div style={{ 
              color: 'var(--theme-text-primary)', 
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <UserOutlined style={{ color: 'var(--theme-purple-500)' }} />
              {record.sales_person}
            </div>
            <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
              {record.sales_ref}
            </div>
          </>
        ) : (
          <span style={{ color: 'var(--theme-text-tertiary)', fontStyle: 'italic' }}>
            Not assigned
          </span>
        )}
      </div>
    ),
  },
  {
    title: 'Check-in Time',
    dataIndex: 'check_in_time',
    key: 'check_in_time',
    width: '13%',
    render: (time: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <ClockCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {dayjs(time).format('HH:mm')}
          </div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px' }}>
            {dayjs(time).format('DD MMM YYYY')}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Check-out Time',
    dataIndex: 'check_out_time',
    key: 'check_out_time',
    width: '13%',
    render: (time: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <ClockCircleOutlined style={{ color: 'var(--theme-orange-500)' }} />
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {dayjs(time).format('HH:mm')}
          </div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px' }}>
            {dayjs(time).format('DD MMM YYYY')}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Duration',
    key: 'duration',
    width: '8%',
    render: (_: any, record: PJPCall) => (
      <Tag
        style={{
          background: 'rgba(59, 130, 246, 0.1)',
          color: 'var(--theme-blue-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 600,
        }}
      >
        {calculateDuration(record.check_in_time, record.check_out_time)}
      </Tag>
    ),
  },
  {
    title: 'Quotation',
    key: 'quotation',
    width: '10%',
    render: (_: any, record: PJPCall) => (
      <div>
        {renderQuotationStatus(record.is_quotation_created)}
        {record.quotation_id && (
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px', marginTop: '4px' }}>
            ID: {record.quotation_id}
          </div>
        )}
      </div>
    ),
  },
  {
    title: 'Remark',
    dataIndex: 'remark',
    key: 'remark',
    width: '15%',
    render: (remark: string) => (
      <div
        style={{
          color: 'var(--theme-text-secondary)',
          fontSize: '13px',
          maxWidth: '200px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {remark || '-'}
      </div>
    ),
  },
  
  // Additional columns
  {
    title: 'PJP Plan ID',
    dataIndex: 'permanent_journey_plan_id',
    key: 'pjp_plan_id',
    width: '12%',
    render: (id: number) => (
      <Tag
        style={{
          background: 'rgba(99, 102, 241, 0.1)',
          color: 'var(--theme-indigo-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        Plan #{id}
      </Tag>
    ),
  },
  {
    title: 'PJP Stop ID',
    dataIndex: 'permanent_journey_plan_stop_id',
    key: 'pjp_stop_id',
    width: '12%',
    render: (id: number) => (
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
        Stop #{id}
      </Tag>
    ),
  },
  {
    title: 'Customer Address',
    dataIndex: 'customer_address',
    key: 'customer_address',
    width: '25%',
    ellipsis: true,
    render: (address: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <ShopOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
          {address || '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Customer Phone',
    dataIndex: 'customer_phone',
    key: 'customer_phone',
    width: '14%',
    render: (phone: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <PhoneOutlined style={{ color: 'var(--theme-emerald-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {phone || '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Check-in Location',
    key: 'check_in_location',
    width: '16%',
    render: (_: any, record: PJPCall) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <EnvironmentOutlined style={{ color: 'var(--theme-emerald-500)' }} />
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '12px', fontFamily: 'monospace' }}>
          {record.check_in_time && record.check_in_time
            ? `${record.check_in_time}, ${record.check_in_time}`
            : '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Check-out Location',
    key: 'check_out_location',
    width: '16%',
    render: (_: any, record: PJPCall) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <EnvironmentOutlined style={{ color: 'var(--theme-orange-500)' }} />
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '12px', fontFamily: 'monospace' }}>
          {record.check_out_time && record.check_out_time
            ? `${record.check_out_time}, ${record.check_out_time}`
            : '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Distance (Check-in)',
    dataIndex: 'distance_from_customer_in_meters',
    key: 'distance_from_customer',
    width: '14%',
    render: (distance: number) => (
      <Tag
        style={{
          background: distance && distance <= 100 
            ? 'rgba(16, 185, 129, 0.1)' 
            : 'rgba(245, 158, 11, 0.1)',
          color: distance && distance <= 100 
            ? 'var(--theme-emerald-500)' 
            : 'var(--theme-amber-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {formatDistance(distance)}
      </Tag>
    ),
  },
  {
    title: 'Distance (Check-out)',
    dataIndex: 'check_out_distance_from_customer_in_meters',
    key: 'check_out_distance',
    width: '14%',
    render: (distance: number) => (
      <Tag
        style={{
          background: distance && distance <= 100 
            ? 'rgba(16, 185, 129, 0.1)' 
            : 'rgba(245, 158, 11, 0.1)',
          color: distance && distance <= 100 
            ? 'var(--theme-emerald-500)' 
            : 'var(--theme-amber-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {formatDistance(distance)}
      </Tag>
    ),
  },
  {
    title: 'Visit Purpose',
    dataIndex: 'visit_purpose',
    key: 'visit_purpose',
    width: '18%',
    ellipsis: true,
    render: (purpose: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <TagsOutlined style={{ color: 'var(--theme-blue-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {purpose || '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Visit Result',
    dataIndex: 'visit_result',
    key: 'visit_result',
    width: '20%',
    ellipsis: true,
    render: (result: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
          {result || '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Next Action',
    dataIndex: 'next_action',
    key: 'next_action',
    width: '20%',
    ellipsis: true,
    render: (action: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <CommentOutlined style={{ color: 'var(--theme-purple-500)' }} />
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
          {action || '-'}
        </span>
      </div>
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
    render: (_: any, record: PJPCall) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => record.id && handleView(record.id),
        },
        {
          key: 'edit',
          label: 'Edit Call',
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
                PJP Call List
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
                <span>PJP</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>Call List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/pjp-call/pjp-call-list/add-pjp-call')}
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
              Add PJP Call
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
                suffixIcon={
                  <CalendarOutlined style={{ color: 'var(--theme-text-secondary)' }} />
                }
                popupClassName="theme-date-picker-dropdown"
              />

              <Search
                placeholder="Search customer..."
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
    storageKey="pjp-call-list-columns"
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
                {filters.branch_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, branch_ref: '' }));
                      setBranchFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Branch: {filters.branch_ref}
                  </Tag>
                )}
                {filters.customer_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, customer_ref: '' }));
                      setCustomerFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Customer: {filters.customer_ref}
                  </Tag>
                )}
                {filters.is_quotation_created !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, is_quotation_created: undefined }));
                      setQuotationFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Quotation: {filters.is_quotation_created ? 'Created' : 'Not Created'}
                  </Tag>
                )}
                {(filters.check_in_date_from || filters.check_in_date_to) && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({
                        ...prev,
                        check_in_date_from: '',
                        check_in_date_to: '',
                      }));
                      setDateRange([null, null]);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Date: {filters.check_in_date_from} → {filters.check_in_date_to}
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
              dataSource={pjpCalls}
              loading={loading}
              rowKey="id"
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

export default PJPCallList;