// pages/ActivityLog/ActivityLogList.tsx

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
  Tooltip,
  Modal as AntModal,
} from 'antd';
import {
  SearchOutlined,
  ColumnHeightOutlined,
  DownloadOutlined,
  SettingOutlined,
  MoreOutlined,
  EyeOutlined,
  ClearOutlined,
  HistoryOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  UserOutlined,
  AppstoreOutlined,
  ThunderboltOutlined,
  LoginOutlined,
  PlusCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  FileSearchOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchActivityLogs } from '../../store/slices/activityLogSlice';
import { useNavigate } from 'react-router-dom';
import type { ActivityLog } from '../../types/activityLog';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Interface untuk fetch params
export interface FetchActivityLogParams {
  page?: number;
  limit?: number;
  user_id?: string;
  user_name?: string;
  module?: string;
  action?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  ip_address?: string;
  request_method?: string;
}

const ActivityLogList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { activityLogs, loading, error, pagination } = useAppSelector(
    (state) => state.activityLog
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [moduleFilter, setModuleFilter] = useState<string>('');
  const [actionFilter, setActionFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [userFilter, setUserFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchActivityLogParams>({
    page: 1,
    limit: 10,
    user_id: '',
    module: '',
    action: '',
    status: '',
    date_from: '',
    date_to: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchActivityLogParams>({ ...filters });

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce((params: FetchActivityLogParams) => {
      dispatch(fetchActivityLogs(params));
    }, 500),
    [dispatch]
  );

  // Initial fetch
  useEffect(() => {
    dispatch(fetchActivityLogs({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchActivityLogParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.user_id = searchText;
    }

    if (moduleFilter) {
      params.module = moduleFilter;
    }

    if (actionFilter) {
      params.action = actionFilter;
    }

    if (statusFilter) {
      params.status = statusFilter;
    }

    if (userFilter) {
      params.user_id = userFilter;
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
    moduleFilter,
    actionFilter,
    statusFilter,
    userFilter,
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
    setFilters((prev) => ({ ...prev, user_id: value }));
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
      user_id: userFilter,
      module: moduleFilter,
      action: actionFilter,
      status: statusFilter,
      date_from: dateRange?.[0] || '',
      date_to: dateRange?.[1] || '',
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchActivityLogParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setUserFilter(tempFilters.user_id || '');
    setModuleFilter(tempFilters.module || '');
    setActionFilter(tempFilters.action || '');
    setStatusFilter(tempFilters.status || '');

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
    const resetFilters: FetchActivityLogParams = {
      page: 1,
      limit: pageSize,
      user_id: '',
      module: '',
      action: '',
      status: '',
      date_from: '',
      date_to: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setUserFilter('');
    setModuleFilter('');
    setActionFilter('');
    setStatusFilter('');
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
  const handleViewDetails = (log: ActivityLog) => {
    setSelectedLog(log);
    setDetailModalVisible(true);
  };

  // Get unique values for filters
  const uniqueModules = Array.from(new Set(activityLogs.map((l) => l.module)))
    .filter(Boolean)
    .sort();

  const uniqueActions = Array.from(new Set(activityLogs.map((l) => l.action)))
    .filter(Boolean)
    .sort();

  const uniqueUsers = Array.from(
    new Set(
      activityLogs
        .filter((l) => l.user_id)
        .map((l) => JSON.stringify({ id: l.user_id, name: l.user_name }))
    )
  )
    .map((str) => JSON.parse(str))
    .sort((a, b) => (a.name || a.id).localeCompare(b.name || b.id));

  // Calculate statistics
  const statistics = {
    total: activityLogs.length,
    success: activityLogs.filter((l) => l.status === 'SUCCESS').length,
    failed: activityLogs.filter((l) => l.status === 'FAILED' || l.status === 'ERROR')
      .length,
    uniqueUsers: new Set(activityLogs.map((l) => l.user_id).filter(Boolean)).size,
  };

  // Render action badge
  const renderActionBadge = (action: string) => {
    const actionConfig: {
      [key: string]: { color: string; icon: any; bg: string };
    } = {
      LOGIN: {
        color: 'var(--theme-blue-500)',
        icon: <LoginOutlined />,
        bg: 'rgba(59, 130, 246, 0.1)',
      },
      CREATE: {
        color: 'var(--theme-emerald-500)',
        icon: <PlusCircleOutlined />,
        bg: 'rgba(16, 185, 129, 0.1)',
      },
      UPDATE: {
        color: 'var(--theme-orange-500)',
        icon: <EditOutlined />,
        bg: 'rgba(251, 146, 60, 0.1)',
      },
      DELETE: {
        color: 'var(--theme-red-500)',
        icon: <DeleteOutlined />,
        bg: 'rgba(239, 68, 68, 0.1)',
      },
      READ: {
        color: 'var(--theme-purple-500)',
        icon: <FileSearchOutlined />,
        bg: 'rgba(168, 85, 247, 0.1)',
      },
      LOGOUT: {
        color: 'var(--theme-gray-500)',
        icon: <LoginOutlined style={{ transform: 'rotate(180deg)' }} />,
        bg: 'rgba(107, 114, 128, 0.1)',
      },
    };

    const config = actionConfig[action] || {
      color: 'var(--theme-text-primary)',
      icon: <ThunderboltOutlined />,
      bg: 'rgba(107, 114, 128, 0.1)',
    };

    return (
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
        {action}
      </Tag>
    );
  };

  // Render status badge
  const renderStatusBadge = (status: string) => {
    if (status === 'SUCCESS') {
      return (
        <Tag
          icon={<CheckCircleOutlined />}
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            color: 'var(--theme-emerald-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
        >
          Success
        </Tag>
      );
    } else {
      return (
        <Tag
          icon={<CloseCircleOutlined />}
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            color: 'var(--theme-red-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
        >
          Failed
        </Tag>
      );
    }
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'user_id',
      label: 'User',
      icon: <UserOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All users"
          style={{ width: '100%' }}
          value={tempFilters.user_id || undefined}
          onChange={(value) => handleTempFilterChange('user_id', value)}
          allowClear
          showSearch
          filterOption={(input, option) => {
            const optionValue = option?.value?.toString() || '';
            const optionLabel = option?.children?.toString() || '';
            return (
              optionValue.toLowerCase().includes(input.toLowerCase()) ||
              optionLabel.toLowerCase().includes(input.toLowerCase())
            );
          }}
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueUsers && uniqueUsers.length > 0 ? (
            uniqueUsers.map((user: any) => (
              <Option key={user.id} value={user.id}>
                {user.name || user.id}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No users available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by user',
    },
    {
      key: 'module',
      label: 'Module',
      icon: <AppstoreOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All modules"
          style={{ width: '100%' }}
          value={tempFilters.module || undefined}
          onChange={(value) => handleTempFilterChange('module', value)}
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
          {uniqueModules && uniqueModules.length > 0 ? (
            uniqueModules.map((module) => (
              <Option key={module} value={module}>
                {module}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No modules available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by module',
    },
    {
      key: 'action',
      label: 'Action',
      icon: <ThunderboltOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All actions"
          style={{ width: '100%' }}
          value={tempFilters.action || undefined}
          onChange={(value) => handleTempFilterChange('action', value)}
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
          {uniqueActions && uniqueActions.length > 0 ? (
            uniqueActions.map((action) => (
              <Option key={action} value={action}>
                {action}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No actions available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by action type',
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
          <Option value="SUCCESS">Success</Option>
          <Option value="FAILED">Failed</Option>
          <Option value="ERROR">Error</Option>
        </Select>
      ),
      helpText: 'Filter by status',
    },
  ];

  const columns = [
    {
      title: 'Timestamp',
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
      title: 'User',
      key: 'user',
      width: '15%',
      render: (_: any, record: ActivityLog) => (
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.user_name || record.user_id || 'Anonymous'}
          </div>
          {record.user_role && (
            <Tag
              style={{
                fontSize: '11px',
                padding: '0 6px',
                borderRadius: '4px',
              }}
            >
              {record.user_role}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      width: '10%',
      render: (action: string) => renderActionBadge(action),
    },
    {
      title: 'Module',
      dataIndex: 'module',
      key: 'module',
      width: '12%',
      render: (module: string) => (
        <Tag
          icon={<AppstoreOutlined />}
          style={{
            background: 'rgba(168, 85, 247, 0.1)',
            color: 'var(--theme-purple-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
        >
          {module}
        </Tag>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      width: '25%',
      render: (desc: string) => (
        <Tooltip title={desc}>
          <div
            style={{
              color: 'var(--theme-text-secondary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '300px',
            }}
          >
            {desc}
          </div>
        </Tooltip>
      ),
    },
    {
      title: 'IP Address',
      dataIndex: 'ip_address',
      key: 'ip_address',
      width: '10%',
      render: (ip: string) => (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--theme-text-secondary)',
            fontSize: '13px',
          }}
        >
          <GlobalOutlined />
          {ip}
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '8%',
      render: (status: string) => renderStatusBadge(status),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '8%',
      render: (_: any, record: ActivityLog) => {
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
                Activity Logs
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
                <span style={{ color: 'var(--theme-text-primary)' }}>Activity Logs</span>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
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
                title="Total Activities"
                value={statistics.total}
                prefix={<HistoryOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                value={statistics.success}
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
                title="Active Users"
                value={statistics.uniqueUsers}
                prefix={<UserOutlined style={{ color: 'var(--theme-purple-500)' }} />}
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
                placeholder="Search by user ID..."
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
                value={
                  dateRange
                    ? [dayjs(dateRange[0]), dayjs(dateRange[1])]
                    : null
                }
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
                {filters.user_id && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, user_id: '' }));
                      setUserFilter('');
                      setSearchText('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    User: {filters.user_id}
                  </Tag>
                )}
                {filters.module && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, module: '' }));
                      setModuleFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Module: {filters.module}
                  </Tag>
                )}
                {filters.action && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, action: '' }));
                      setActionFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Action: {filters.action}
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
              dataSource={activityLogs}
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
      <AntModal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HistoryOutlined style={{ color: 'var(--theme-blue-500)' }} />
            <span>Activity Log Details</span>
          </div>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={800}
      >
        {selectedLog && (
          <div style={{ padding: '16px 0' }}>
            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Timestamp
                </div>
                <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
                  {dayjs(selectedLog.created_at).format('DD MMM YYYY HH:mm:ss')}
                </div>
              </div>

              <div>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  User
                </div>
                <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
                  {selectedLog.user_name || selectedLog.user_id || 'Anonymous'}
                  {selectedLog.user_role && (
                    <Tag style={{ marginLeft: '8px' }}>{selectedLog.user_role}</Tag>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Action
                  </div>
                  <div>{renderActionBadge(selectedLog.action)}</div>
                </div>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Module
                  </div>
                  <Tag icon={<AppstoreOutlined />}>{selectedLog.module}</Tag>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    IP Address
                  </div>
                  <div style={{ color: 'var(--theme-text-primary)' }}>
                    {selectedLog.ip_address}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Status
                  </div>
                  <div>{renderStatusBadge(selectedLog.status)}</div>
                </div>
              </div>

              <div>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Request
                </div>
                <div
                  style={{
                    color: 'var(--theme-text-primary)',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                  }}
                >
                  {selectedLog.request_method} {selectedLog.request_url}
                </div>
              </div>

              <div>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Description
                </div>
                <div style={{ color: 'var(--theme-text-primary)' }}>
                  {selectedLog.description}
                </div>
              </div>

              {selectedLog.user_agent && (
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    User Agent
                  </div>
                  <div
                    style={{
                      color: 'var(--theme-text-secondary)',
                      fontSize: '12px',
                      fontFamily: 'monospace',
                    }}
                  >
                    {selectedLog.user_agent}
                  </div>
                </div>
              )}

              {selectedLog.new_values && (
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Data
                  </div>
                  <pre
                    style={{
                      background: 'var(--theme-bg-secondary)',
                      padding: '12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      maxHeight: '300px',
                      overflow: 'auto',
                      color: 'var(--theme-text-primary)',
                    }}
                  >
                    {JSON.stringify(selectedLog.new_values, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}
      </AntModal>
    </div>
  );
};

export default ActivityLogList;