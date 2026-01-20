// pages/DataImport/DataImportList.tsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Tag,
  Button,
  Input,
  Select,
  message,
  Dropdown,
  DatePicker,
  Space,
  Statistic,
  Card,
  Progress,
  Tooltip,
} from 'antd';
import {
  SearchOutlined,
  ColumnHeightOutlined,
  DownloadOutlined,
  SettingOutlined,
  MoreOutlined,
  EyeOutlined,
  ClearOutlined,
  CloudUploadOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  PlayCircleOutlined,
  StopOutlined,
  ClockCircleOutlined,
  InboxOutlined,
  DollarOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchDataImports,
  startDataImport,
  fetchJobStatus,
  cancelDataImport,
} from '../../store/slices/dataImportSlice';
import { useNavigate } from 'react-router-dom';
import type { DataImport } from '../../types/dataImport';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Interface untuk fetch params
export interface FetchDataImportParams {
  page?: number;
  limit?: number;
  import_type?: string;
  status?: string;
  created_by?: string;
  date_from?: string;
  date_to?: string;
}

const DataImportList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { dataImports, loading, error, pagination } =
    useAppSelector((state) => state.dataImport);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [creatorFilter, setCreatorFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchDataImportParams>({
    page: 1,
    limit: 10,
    import_type: '',
    status: '',
    created_by: '',
    date_from: '',
    date_to: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchDataImportParams>({ ...filters });

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce((params: FetchDataImportParams) => {
      dispatch(fetchDataImports(params));
    }, 500),
    [dispatch]
  );

  // Initial fetch
  useEffect(() => {
    dispatch(fetchDataImports({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchDataImportParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.created_by = searchText;
    }

    if (typeFilter) {
      params.import_type = typeFilter;
    }

    if (statusFilter) {
      params.status = statusFilter;
    }

    if (creatorFilter) {
      params.created_by = creatorFilter;
    }

    if (dateRange) {
      params.date_from = dateRange[0];
      params.date_to = dateRange[1];
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    typeFilter,
    statusFilter,
    creatorFilter,
    dateRange,
    debouncedFetch,
  ]);

  // Poll job statuses for processing imports
  useEffect(() => {
    const processingImports = dataImports.filter(
      (imp) => imp.status === 'processing' || imp.status === 'pending'
    );

    if (processingImports.length > 0) {
      const interval = setInterval(() => {
        processingImports.forEach((imp) => {
          dispatch(fetchJobStatus(imp.id.toString()));
        });
      }, 3000); // Poll every 3 seconds

      return () => clearInterval(interval);
    }
  }, [dataImports, dispatch]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setFilters((prev) => ({ ...prev, created_by: value }));
    setCurrentPage(1);
  };

  // Handle date range change
  const handleDateRangeChange = (dates: any) => {
    if (dates && dates[0] && dates[1]) {
      const from = dates[0].format('YYYY-MM-DD');
      const to = dates[1].format('YYYY-MM-DD');
      setDateRange([from, to]);
      setFilters((prev) => ({ ...prev, date_from: from, date_to: to }));
      setCurrentPage(1);
    } else {
      setDateRange(null);
      setFilters((prev) => ({ ...prev, date_from: '', date_to: '' }));
    }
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
      import_type: typeFilter,
      status: statusFilter,
      created_by: creatorFilter,
      date_from: dateRange?.[0] || '',
      date_to: dateRange?.[1] || '',
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchDataImportParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setTypeFilter(tempFilters.import_type || '');
    setStatusFilter(tempFilters.status || '');
    setCreatorFilter(tempFilters.created_by || '');

    if (tempFilters.date_from && tempFilters.date_to) {
      setDateRange([tempFilters.date_from, tempFilters.date_to]);
    }

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchDataImportParams = {
      page: 1,
      limit: pageSize,
      import_type: '',
      status: '',
      created_by: '',
      date_from: '',
      date_to: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setTypeFilter('');
    setStatusFilter('');
    setCreatorFilter('');
    setDateRange(null);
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

  // Handle view details - navigate to detail page
  const handleViewDetails = (imp: DataImport) => {
    navigate(`/dashboard/data-import/data-import-list/${imp.id}/view`);
  };

  // Handle start import
  const handleStartImport = async (jobId: string) => {
    try {
      await dispatch(startDataImport(jobId)).unwrap();
      message.success('Import job started successfully');
      // Refresh list
      dispatch(fetchDataImports({ page: currentPage, limit: pageSize }));
    } catch (err: any) {
      message.error(err?.message || 'Failed to start import job');
    }
  };

  // Handle cancel import
  const handleCancelImport = async (id: number) => {
    try {
      await dispatch(cancelDataImport(id.toString())).unwrap();
      message.success('Import job cancelled successfully');
      // Refresh list
      dispatch(fetchDataImports({ page: currentPage, limit: pageSize }));
    } catch (err: any) {
      message.error(err?.message || 'Failed to cancel import job');
    }
  };

  // Navigate to add page
  const handleAddImport = () => {
    navigate('/dashboard/data-import/data-import-list/add-data-import');
  };

  // Get unique values for filters
  const uniqueTypes = Array.from(new Set(dataImports.map((imp) => imp.import_type)))
    .filter(Boolean)
    .sort();

  const uniqueCreators = Array.from(new Set(dataImports.map((imp) => imp.created_by)))
    .filter(Boolean)
    .sort();

  // Calculate statistics
  const statistics = {
    total: dataImports.length,
    pending: dataImports.filter((imp) => imp.status === 'pending').length,
    processing: dataImports.filter((imp) => imp.status === 'processing').length,
    completed: dataImports.filter((imp) => imp.status === 'completed').length,
    failed: dataImports.filter((imp) => imp.status === 'failed').length,
  };

  // Render import type badge
  const renderImportType = (type: string) => {
    const typeConfig: { [key: string]: { color: string; icon: any; label: string } } = {
      quotation: {
        color: 'blue',
        icon: <FileTextOutlined />,
        label: 'Quotation',
      },
      'e-cash': {
        color: 'green',
        icon: <DollarOutlined />,
        label: 'E-Cash',
      },
      pjp: {
        color: 'purple',
        icon: <CalendarOutlined />,
        label: 'PJP',
      },
    };

    const config = typeConfig[type] || {
      color: 'default',
      icon: <InboxOutlined />,
      label: type,
    };

    return (
      <Tag
        icon={config.icon}
        color={config.color}
        style={{
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 12px',
        }}
      >
        {config.label}
      </Tag>
    );
  };

  // Render status badge with progress
  const renderStatusBadge = (imp: DataImport) => {
    const statusConfig: {
      [key: string]: { color: string; icon: any; bg: string };
    } = {
      pending: {
        color: 'var(--theme-orange-500)',
        icon: <ClockCircleOutlined />,
        bg: 'rgba(251, 146, 60, 0.1)',
      },
      processing: {
        color: 'var(--theme-blue-500)',
        icon: <SyncOutlined spin />,
        bg: 'rgba(59, 130, 246, 0.1)',
      },
      completed: {
        color: 'var(--theme-emerald-500)',
        icon: <CheckCircleOutlined />,
        bg: 'rgba(16, 185, 129, 0.1)',
      },
      failed: {
        color: 'var(--theme-red-500)',
        icon: <CloseCircleOutlined />,
        bg: 'rgba(239, 68, 68, 0.1)',
      },
    };

    const config = statusConfig[imp.status] || {
      color: 'var(--theme-text-primary)',
      icon: <InboxOutlined />,
      bg: 'rgba(107, 114, 128, 0.1)',
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <Tag
          icon={config.icon}
          style={{
            background: config.bg,
            color: config.color,
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
        >
          {imp.status.charAt(0).toUpperCase() + imp.status.slice(1)}
        </Tag>
        {(imp.status === 'processing' || imp.status === 'completed') && (
          <Progress
            percent={imp.progress}
            size="small"
            strokeColor={config.color}
            showInfo={false}
          />
        )}
      </div>
    );
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'import_type',
      label: 'Import Type',
      icon: <FileTextOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All types"
          style={{ width: '100%' }}
          value={tempFilters.import_type || undefined}
          onChange={(value) => handleTempFilterChange('import_type', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="quotation">Quotation</Option>
          <Option value="e-cash">E-Cash</Option>
          <Option value="pjp">PJP</Option>
        </Select>
      ),
      helpText: 'Filter by import type',
    },
    {
      key: 'status',
      label: 'Status',
      icon: <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All statuses"
          style={{ width: '100%' }}
          value={tempFilters.status || undefined}
          onChange={(value) => handleTempFilterChange('status', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="pending">Pending</Option>
          <Option value="processing">Processing</Option>
          <Option value="completed">Completed</Option>
          <Option value="failed">Failed</Option>
        </Select>
      ),
      helpText: 'Filter by status',
    },
    {
      key: 'created_by',
      label: 'Created By',
      icon: <SearchOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All creators"
          style={{ width: '100%' }}
          value={tempFilters.created_by || undefined}
          onChange={(value) => handleTempFilterChange('created_by', value)}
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
          {uniqueCreators && uniqueCreators.length > 0 ? (
            uniqueCreators.map((creator) => (
              <Option key={creator} value={creator}>
                {creator}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No creators available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by creator',
    },
  ];

  const columns = [
    {
      title: 'File Info',
      key: 'file_info',
      width: '25%',
      render: (_: any, record: DataImport) => (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '4px',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                color: '#fff',
                fontWeight: 600,
              }}
            >
              <FileTextOutlined />
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  color: 'var(--theme-text-primary)',
                  fontWeight: 500,
                  fontSize: '14px',
                }}
              >
                {record.file_name}
              </div>
              <div
                style={{
                  color: 'var(--theme-text-tertiary)',
                  fontSize: '12px',
                }}
              >
                ID: {record.id}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'import_type',
      key: 'import_type',
      width: '12%',
      render: (type: string) => renderImportType(type),
    },
    {
      title: 'Status',
      key: 'status',
      width: '15%',
      render: (_: any, record: DataImport) => renderStatusBadge(record),
    },
    {
      title: 'Progress',
      key: 'progress',
      width: '15%',
      render: (_: any, record: DataImport) => (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '4px',
            }}
          >
            <span style={{ fontSize: '12px', color: 'var(--theme-text-secondary)' }}>
              Processed
            </span>
            <span style={{ fontSize: '12px', fontWeight: 600 }}>
              {record.processed_rows}/{record.total_rows}
            </span>
          </div>
          {record.failed_rows > 0 && (
            <div style={{ fontSize: '12px', color: 'var(--theme-red-500)' }}>
              Failed: {record.failed_rows}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Created',
      key: 'created',
      width: '15%',
      render: (_: any, record: DataImport) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {dayjs(record.created_at).format('DD MMM YYYY')}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '12px',
            }}
          >
            {dayjs(record.created_at).format('HH:mm')}
          </div>
        </div>
      ),
    },
    {
      title: 'Created By',
      dataIndex: 'created_by',
      key: 'created_by',
      width: '12%',
      render: (creator: string) => (
        <div style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
          {creator}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '12%',
      render: (_: any, record: DataImport) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleViewDetails(record),
          },
        ];

        if (record.status === 'pending') {
          items.push({
            key: 'start',
            label: 'Start Import',
            icon: <PlayCircleOutlined />,
            onClick: () => handleStartImport(record.id.toString()),
          });
        }

        if (record.status === 'processing' || record.status === 'pending') {
          items.push({
            type: 'divider',
          });
          items.push({
            key: 'cancel',
            label: 'Cancel',
            icon: <StopOutlined />,
            danger: true,
            onClick: () => handleCancelImport(record.id),
          });
        }

        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
              style={{
                borderColor: 'var(--theme-border-primary)',
                background: 'var(--theme-bg-secondary)',
                color: 'var(--theme-blue-500)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              View
            </Button>
            {items.length > 1 && (
              <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
                <Button
                  type="text"
                  icon={<MoreOutlined />}
                  style={{ color: 'var(--theme-text-secondary)' }}
                />
              </Dropdown>
            )}
          </div>
        );
      },
    },
  ];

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
                Data Import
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
                <span>System</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>Data Import</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<CloudUploadOutlined />}
              onClick={handleAddImport}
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
              Upload Import File
            </Button>
          </div>

          {/* Statistics Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Total Imports"
                value={statistics.total}
                prefix={<InboxOutlined style={{ color: 'var(--theme-blue-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Pending"
                value={statistics.pending}
                prefix={<ClockCircleOutlined style={{ color: 'var(--theme-orange-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Processing"
                value={statistics.processing}
                prefix={<SyncOutlined style={{ color: 'var(--theme-blue-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Completed"
                value={statistics.completed}
                prefix={
                  <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
                }
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Failed"
                value={statistics.failed}
                prefix={<CloseCircleOutlined style={{ color: 'var(--theme-red-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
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
                placeholder="Search by creator..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '200px', maxWidth: '300px' }}
                className="theme-input"
                onChange={(e) => handleSearch(e.target.value)}
                allowClear
                value={searchText}
              />

              <RangePicker
                format="YYYY-MM-DD"
                onChange={handleDateRangeChange}
                value={dateRange ? [dayjs(dateRange[0]), dayjs(dateRange[1])] : null}
                style={{ minWidth: '250px' }}
              />

              <Button
                icon={<ColumnHeightOutlined />}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Columns
              </Button>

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

              <Button
                icon={<DownloadOutlined />}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Export
              </Button>
              <Button
                icon={<SettingOutlined />}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Settings
              </Button>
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
                {filters.import_type && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, import_type: '' }));
                      setTypeFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Type: {filters.import_type}
                  </Tag>
                )}
                {filters.status && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, status: '' }));
                      setStatusFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Status: {filters.status}
                  </Tag>
                )}
                {filters.created_by && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, created_by: '' }));
                      setCreatorFilter('');
                      setSearchText('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Creator: {filters.created_by}
                  </Tag>
                )}
                {filters.date_from && filters.date_to && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, date_from: '', date_to: '' }));
                      setDateRange(null);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Date: {filters.date_from} to {filters.date_to}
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
              columns={columns}
              dataSource={dataImports}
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
    </div>
  );
};

export default DataImportList;