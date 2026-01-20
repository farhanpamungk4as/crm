// pages/IntegrationLog/IntegrationLogList.tsx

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
  Statistic,
  Card,
  Tooltip,
  Modal,
  Descriptions,
  
} from 'antd';
import {
  SearchOutlined,
  ColumnHeightOutlined,
  DownloadOutlined,
  SettingOutlined,
  MoreOutlined,
  EyeOutlined,
  ClearOutlined,
  ApiOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  FileTextOutlined,
  CodeOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
  DollarOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchIntegrationLogs } from '../../store/slices/integrationLogSlice';
import { useNavigate } from 'react-router-dom';
import type { IntegrationLog } from '../../types/integrationLog';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Interface untuk fetch params
export interface FetchIntegrationLogParams {
  page?: number;
  limit?: number;
  source?: string;
  transaction_number?: string;
  user_id?: string;
  request_id?: string;
  document_type?: string;
  date_from?: string;
  date_to?: string;
  ip_address?: string;
  request_method?: string;
  response_status?: number;
}

const IntegrationLogList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { integrationLogs, loading, error, pagination } = useAppSelector(
    (state) => state.integrationLog
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [transactionFilter, setTransactionFilter] = useState<string>('');
  const [methodFilter, setMethodFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [docTypeFilter, setDocTypeFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<IntegrationLog | null>(null);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchIntegrationLogParams>({
    page: 1,
    limit: 10,
    source: '',
    transaction_number: '',
    request_method: '',
    document_type: '',
    date_from: '',
    date_to: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchIntegrationLogParams>({
    ...filters,
  });

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce((params: FetchIntegrationLogParams) => {
      dispatch(fetchIntegrationLogs(params));
    }, 500),
    [dispatch]
  );

  // Initial fetch
  useEffect(() => {
    dispatch(fetchIntegrationLogs({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchIntegrationLogParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.transaction_number = searchText;
    }

    if (sourceFilter) {
      params.source = sourceFilter;
    }

    if (transactionFilter) {
      params.transaction_number = transactionFilter;
    }

    if (methodFilter) {
      params.request_method = methodFilter;
    }

    if (statusFilter) {
      params.response_status = parseInt(statusFilter);
    }

    if (docTypeFilter) {
      params.document_type = docTypeFilter;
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
    sourceFilter,
    transactionFilter,
    methodFilter,
    statusFilter,
    docTypeFilter,
    dateRange,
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
    setFilters((prev) => ({ ...prev, transaction_number: value }));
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
      source: sourceFilter,
      transaction_number: transactionFilter,
      request_method: methodFilter,
      response_status: statusFilter ? parseInt(statusFilter) : undefined,
      document_type: docTypeFilter,
      date_from: dateRange?.[0] || '',
      date_to: dateRange?.[1] || '',
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchIntegrationLogParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSourceFilter(tempFilters.source || '');
    setTransactionFilter(tempFilters.transaction_number || '');
    setMethodFilter(tempFilters.request_method || '');
    setStatusFilter(tempFilters.response_status?.toString() || '');
    setDocTypeFilter(tempFilters.document_type || '');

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
    const resetFilters: FetchIntegrationLogParams = {
      page: 1,
      limit: pageSize,
      source: '',
      transaction_number: '',
      request_method: '',
      document_type: '',
      date_from: '',
      date_to: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setSourceFilter('');
    setTransactionFilter('');
    setMethodFilter('');
    setStatusFilter('');
    setDocTypeFilter('');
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

  // Handle view details
  const handleViewDetails = (log: IntegrationLog) => {
    setSelectedLog(log);
    setDetailModalVisible(true);
  };

  // Get unique values for filters
  const uniqueSources = Array.from(new Set(integrationLogs.map((l) => l.source)))
    .filter(Boolean)
    .sort();

  const uniqueTransactions = Array.from(
    new Set(integrationLogs.map((l) => l.transaction_number))
  )
    .filter(Boolean)
    .sort();

  const uniqueDocTypes = Array.from(
    new Set(integrationLogs.map((l) => l.document_type).filter(Boolean))
  ).sort();

  // Calculate statistics
  const statistics = {
    total: integrationLogs.length,
    successful: integrationLogs.filter(
      (l) => l.response_status && l.response_status >= 200 && l.response_status < 300
    ).length,
    failed: integrationLogs.filter(
      (l) => l.response_status && l.response_status >= 400
    ).length,
    errors: integrationLogs.filter((l) => l.error_message).length,
    avgDuration: integrationLogs.filter((l) => l.duration_ms).length > 0
      ? Math.round(
          integrationLogs
            .filter((l) => l.duration_ms)
            .reduce((sum, l) => sum + (l.duration_ms || 0), 0) /
            integrationLogs.filter((l) => l.duration_ms).length
        )
      : 0,
  };

  // Render source badge
  const renderSourceBadge = (source: string) => {
    const sourceConfig: { [key: string]: { color: string; icon: any } } = {
      principal_integration: {
        color: 'blue',
        icon: <ApiOutlined />,
      },
      erp_sync: {
        color: 'purple',
        icon: <SyncOutlined />,
      },
      payment_gateway: {
        color: 'green',
        icon: <DollarOutlined />,
      },
      shipping_api: {
        color: 'orange',
        icon: <GlobalOutlined />,
      },
    };

    const config = sourceConfig[source] || {
      color: 'default',
      icon: <ApiOutlined />,
    };

    return (
      <Tag icon={config.icon} color={config.color} style={{ borderRadius: '6px' }}>
        {source.replace(/_/g, ' ').toUpperCase()}
      </Tag>
    );
  };

  // Render method badge
  const renderMethodBadge = (method: string) => {
    const methodColors: { [key: string]: string } = {
      GET: 'blue',
      POST: 'green',
      PUT: 'orange',
      PATCH: 'purple',
      DELETE: 'red',
    };

    return (
      <Tag
        color={methodColors[method] || 'default'}
        style={{ fontFamily: 'monospace', fontWeight: 600 }}
      >
        {method}
      </Tag>
    );
  };

  // Render status badge
  const renderStatusBadge = (status?: number) => {
    if (!status) {
      return (
        <Tag icon={<ClockCircleOutlined />} color="default">
          Pending
        </Tag>
      );
    }

    if (status >= 200 && status < 300) {
      return (
        <Tag icon={<CheckCircleOutlined />} color="success">
          {status}
        </Tag>
      );
    } else if (status >= 400) {
      return (
        <Tag icon={<CloseCircleOutlined />} color="error">
          {status}
        </Tag>
      );
    } else {
      return <Tag color="default">{status}</Tag>;
    }
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'source',
      label: 'Source',
      icon: <ApiOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All sources"
          style={{ width: '100%' }}
          value={tempFilters.source || undefined}
          onChange={(value) => handleTempFilterChange('source', value)}
          allowClear
          showSearch
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueSources && uniqueSources.length > 0 ? (
            uniqueSources.map((source) => (
              <Option key={source} value={source}>
                {source.replace(/_/g, ' ').toUpperCase()}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No sources available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by integration source',
    },
    {
      key: 'transaction_number',
      label: 'Transaction Number',
      icon: <FileTextOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All transactions"
          style={{ width: '100%' }}
          value={tempFilters.transaction_number || undefined}
          onChange={(value) => handleTempFilterChange('transaction_number', value)}
          allowClear
          showSearch
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueTransactions && uniqueTransactions.length > 0 ? (
            uniqueTransactions.map((trans) => (
              <Option key={trans} value={trans}>
                {trans}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No transactions available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by transaction number',
    },
    {
      key: 'request_method',
      label: 'Request Method',
      icon: <CodeOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All methods"
          style={{ width: '100%' }}
          value={tempFilters.request_method || undefined}
          onChange={(value) => handleTempFilterChange('request_method', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="GET">GET</Option>
          <Option value="POST">POST</Option>
          <Option value="PUT">PUT</Option>
          <Option value="PATCH">PATCH</Option>
          <Option value="DELETE">DELETE</Option>
        </Select>
      ),
      helpText: 'Filter by HTTP method',
    },
    {
      key: 'document_type',
      label: 'Document Type',
      icon: <FileTextOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All document types"
          style={{ width: '100%' }}
          value={tempFilters.document_type || undefined}
          onChange={(value) => handleTempFilterChange('document_type', value)}
          allowClear
          showSearch
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="Quotation">Quotation</Option>
          <Option value="Sales Order">Sales Order</Option>
          <Option value="Invoice">Invoice</Option>
          <Option value="Return Request">Return Request</Option>
          <Option value="Payment">Payment</Option>
          <Option value="Shipment">Shipment</Option>
          <Option value="Customer">Customer</Option>
        </Select>
      ),
      helpText: 'Filter by document type',
    },
    {
      key: 'response_status',
      label: 'Response Status',
      icon: <CheckCircleOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All statuses"
          style={{ width: '100%' }}
          value={tempFilters.response_status?.toString() || undefined}
          onChange={(value) => handleTempFilterChange('response_status', parseInt(value))}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="200">200 - OK</Option>
          <Option value="201">201 - Created</Option>
          <Option value="400">400 - Bad Request</Option>
          <Option value="401">401 - Unauthorized</Option>
          <Option value="404">404 - Not Found</Option>
          <Option value="500">500 - Server Error</Option>
        </Select>
      ),
      helpText: 'Filter by HTTP status code',
    },
  ];

  const columns = [
    {
      title: 'Transaction',
      key: 'transaction',
      width: '20%',
      render: (_: any, record: IntegrationLog) => (
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              fontFamily: 'monospace',
              marginBottom: '4px',
            }}
          >
            {record.transaction_number}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--theme-text-tertiary)' }}>
            ID: {record.id}
          </div>
        </div>
      ),
    },
    {
      title: 'Source',
      dataIndex: 'source',
      key: 'source',
      width: '15%',
      render: (source: string) => renderSourceBadge(source),
    },
    {
      title: 'Request',
      key: 'request',
      width: '20%',
      render: (_: any, record: IntegrationLog) => (
        <div>
          <div style={{ marginBottom: '4px' }}>
            {renderMethodBadge(record.request_method)}
          </div>
          <Tooltip title={record.request_url}>
            <div
              style={{
                fontSize: '12px',
                color: 'var(--theme-text-secondary)',
                fontFamily: 'monospace',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '250px',
              }}
            >
              {record.request_url}
            </div>
          </Tooltip>
        </div>
      ),
    },
    {
      title: 'Document Type',
      dataIndex: 'document_type',
      key: 'document_type',
      width: '12%',
      render: (docType: string) =>
        docType ? (
          <Tag icon={<FileTextOutlined />} color="blue">
            {docType}
          </Tag>
        ) : (
          <span style={{ color: 'var(--theme-text-tertiary)' }}>-</span>
        ),
    },
    {
      title: 'Status',
      dataIndex: 'response_status',
      key: 'response_status',
      width: '8%',
      render: (status: number) => renderStatusBadge(status),
    },
    {
      title: 'Duration',
      dataIndex: 'duration_ms',
      key: 'duration_ms',
      width: '8%',
      render: (duration: number) =>
        duration ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color:
                duration > 1000
                  ? 'var(--theme-red-500)'
                  : 'var(--theme-text-secondary)',
            }}
          >
            <ThunderboltOutlined />
            {duration}ms
          </div>
        ) : (
          <span style={{ color: 'var(--theme-text-tertiary)' }}>-</span>
        ),
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      width: '12%',
      render: (date: string) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {dayjs(date).format('DD MMM YYYY')}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '12px',
            }}
          >
            {dayjs(date).format('HH:mm:ss')}
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '8%',
      render: (_: any, record: IntegrationLog) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleViewDetails(record),
          },
        ];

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
                Integration Logs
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
                <span style={{ color: 'var(--theme-text-primary)' }}>
                  Integration Logs
                </span>
              </div>
            </div>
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
                title="Total Requests"
                value={statistics.total}
                prefix={<ApiOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Successful"
                value={statistics.successful}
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
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Errors"
                value={statistics.errors}
                prefix={<CloseCircleOutlined style={{ color: 'var(--theme-red-500)' }} />}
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
                title="Avg Duration"
                value={statistics.avgDuration}
                suffix="ms"
                prefix={<ThunderboltOutlined style={{ color: 'var(--theme-purple-500)' }} />}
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
                placeholder="Search by transaction number..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '250px', maxWidth: '350px' }}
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
                {filters.source && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, source: '' }));
                      setSourceFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Source: {filters.source}
                  </Tag>
                )}
                {filters.transaction_number && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, transaction_number: '' }));
                      setTransactionFilter('');
                      setSearchText('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Transaction: {filters.transaction_number}
                  </Tag>
                )}
                {filters.request_method && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, request_method: '' }));
                      setMethodFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Method: {filters.request_method}
                  </Tag>
                )}
                {filters.document_type && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, document_type: '' }));
                      setDocTypeFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Document: {filters.document_type}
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
              dataSource={integrationLogs}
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

      {/* Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ApiOutlined style={{ color: 'var(--theme-blue-500)' }} />
            <span>Integration Log Details</span>
          </div>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={900}
      >
        {selectedLog && (
          <div style={{ padding: '16px 0' }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="ID">{selectedLog.id}</Descriptions.Item>
              <Descriptions.Item label="Source">
                {renderSourceBadge(selectedLog.source)}
              </Descriptions.Item>
              <Descriptions.Item label="Transaction Number" span={2}>
                <span style={{ fontFamily: 'monospace' }}>
                  {selectedLog.transaction_number}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Request Method">
                {renderMethodBadge(selectedLog.request_method)}
              </Descriptions.Item>
              <Descriptions.Item label="Response Status">
                {renderStatusBadge(selectedLog.response_status)}
              </Descriptions.Item>
              <Descriptions.Item label="Request URL" span={2}>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    wordBreak: 'break-all',
                  }}
                >
                  {selectedLog.request_url}
                </span>
              </Descriptions.Item>
              {selectedLog.document_type && (
                <Descriptions.Item label="Document Type" span={2}>
                  {selectedLog.document_type}
                </Descriptions.Item>
              )}
              {selectedLog.duration_ms && (
                <Descriptions.Item label="Duration">
                  {selectedLog.duration_ms}ms
                </Descriptions.Item>
              )}
              {selectedLog.retry_count !== undefined && (
                <Descriptions.Item label="Retry Count">
                  {selectedLog.retry_count}
                </Descriptions.Item>
              )}
              {selectedLog.ip_address && (
                <Descriptions.Item label="IP Address">
                  {selectedLog.ip_address}
                </Descriptions.Item>
              )}
              {selectedLog.user_id && (
                <Descriptions.Item label="User ID">{selectedLog.user_id}</Descriptions.Item>
              )}
              <Descriptions.Item label="Created At" span={2}>
                {dayjs(selectedLog.created_at).format('DD MMM YYYY HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>

            {selectedLog.error_message && (
              <div style={{ marginTop: '16px' }}>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '8px',
                    fontWeight: 600,
                  }}
                >
                  Error Message
                </div>
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid var(--theme-red-500)',
                    borderRadius: '8px',
                    padding: '12px',
                    color: 'var(--theme-red-500)',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                  }}
                >
                  {selectedLog.error_message}
                </div>
              </div>
            )}

            {selectedLog.request_headers && (
              <div style={{ marginTop: '16px' }}>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '8px',
                    fontWeight: 600,
                  }}
                >
                  Request Headers
                </div>
                <pre
                  style={{
                    background: 'var(--theme-bg-secondary)',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    maxHeight: '200px',
                    overflow: 'auto',
                    color: 'var(--theme-text-primary)',
                  }}
                >
                  {JSON.stringify(selectedLog.request_headers, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.request_body && (
              <div style={{ marginTop: '16px' }}>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '8px',
                    fontWeight: 600,
                  }}
                >
                  Request Body
                </div>
                <pre
                  style={{
                    background: 'var(--theme-bg-secondary)',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    maxHeight: '300px',
                    overflow: 'auto',
                    color: 'var(--theme-text-primary)',
                  }}
                >
                  {JSON.stringify(selectedLog.request_body, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.response_body && (
              <div style={{ marginTop: '16px' }}>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '8px',
                    fontWeight: 600,
                  }}
                >
                  Response Body
                </div>
                <pre
                  style={{
                    background: 'var(--theme-bg-secondary)',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    maxHeight: '300px',
                    overflow: 'auto',
                    color: 'var(--theme-text-primary)',
                  }}
                >
                  {JSON.stringify(selectedLog.response_body, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default IntegrationLogList;