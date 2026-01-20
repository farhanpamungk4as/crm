// pages/User/UserList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Avatar, Space, Badge } from 'antd';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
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
  ClearOutlined,
  UserOutlined,
  MailOutlined,
  SafetyOutlined,
  ApiOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchUsers, deleteUser } from '../../store/slices/userSlice';
import { useNavigate } from 'react-router-dom';
import type { User } from '../../types/user';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

// Interface untuk fetch params
export interface FetchUserParams {
  page?: number;
  limit?: number;
  name?: string;
  regional?: string;
  email?: string;
  username?: string;
  role_name?: string;
  user_type?: string;
  active?: number;
  enabled?: number;
}

const UserList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { users, loading, error, pagination } = useAppSelector((state) => state.user);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [regionalFilter, setRegionalFilter] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [userTypeFilter, setUserTypeFilter] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<number | undefined>(undefined);
  const [enabledFilter, setEnabledFilter] = useState<number | undefined>(undefined);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  // Tambahkan setelah state filterPopoverVisible
  

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchUserParams>({
    page: 1,
    limit: 10,
    name: '',
    regional: '',
    email: '',
    username: '',
    role_name: '',
    user_type: '',
    active: undefined,
    enabled: undefined,
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchUserParams>({ ...filters });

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
    debounce((params: FetchUserParams) => {
      dispatch(fetchUsers(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/user/user-list', {replace: true});
      window.location.reload();
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchUsers({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchUserParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (regionalFilter) {
      params.regional = regionalFilter;
    }

    if (roleFilter) {
      params.role_name = roleFilter;
    }

    if (userTypeFilter) {
      params.user_type = userTypeFilter;
    }

    if (activeFilter !== undefined) {
      params.active = activeFilter;
    }

    if (enabledFilter !== undefined) {
      params.enabled = enabledFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    regionalFilter,
    roleFilter,
    userTypeFilter,
    activeFilter,
    enabledFilter,
    debouncedFetch,
  ]);

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  // Default columns (visible by default)
  { key: 'user', title: 'User', visible: true, isDefault: true },
  { key: 'email', title: 'Email', visible: true, isDefault: true },
  { key: 'role_name', title: 'Role', visible: true, isDefault: true },
  { key: 'user_type', title: 'Type', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'last_active', title: 'Last Active', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default, user can enable)
  { key: 'username', title: 'Username', visible: false, isDefault: false },
  { key: 'regional', title: 'Regional', visible: false, isDefault: false },
  { key: 'api_key', title: 'API Key', visible: false, isDefault: false },
  { key: 'api_secret', title: 'API Secret', visible: false, isDefault: false },
  { key: 'language', title: 'Language', visible: false, isDefault: false },
  { key: 'time_zone', title: 'Time Zone', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);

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
      name: searchText,
      regional: regionalFilter,
      role_name: roleFilter,
      user_type: userTypeFilter,
      active: activeFilter,
      enabled: enabledFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchUserParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setRegionalFilter(tempFilters.regional || '');
    setRoleFilter(tempFilters.role_name || '');
    setUserTypeFilter(tempFilters.user_type || '');
    setActiveFilter(tempFilters.active);
    setEnabledFilter(tempFilters.enabled);

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchUserParams = {
      page: 1,
      limit: pageSize,
      name: '',
      regional: '',
      email: '',
      username: '',
      role_name: '',
      user_type: '',
      active: undefined,
      enabled: undefined,
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setRegionalFilter('');
    setRoleFilter('');
    setUserTypeFilter('');
    setActiveFilter(undefined);
    setEnabledFilter(undefined);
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

  // Handle edit User
  const handleEdit = (name: string) => {
    navigate(`/dashboard/user/user-list/${name}/edit-user`);
  };

  // Handle view User
  const handleView = (name: string) => {
    navigate(`/dashboard/user/user-list${name}/view`);
  };

  // Handle delete User
  const handleDelete = async (name: string) => {
    try {
      await dispatch(deleteUser(name.toString())).unwrap();
      message.success(`User ${name} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'User Deleted Successfully',
        message: `User "${name}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete User data.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique roles for filter
  const uniqueRoles = Array.from(
    new Set(users.map((u) => u.role_name).filter(Boolean))
  ).sort();

  // Get unique user types for filter
  const uniqueUserTypes = Array.from(
    new Set(users.map((u) => u.user_type).filter(Boolean))
  ).sort();

  // Render status badge
  const renderActiveStatus = (active: number) => {
    return active === 1 ? (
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
        Active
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
        icon={<CloseCircleOutlined />}
      >
        Inactive
      </Tag>
    );
  };

  // Render enabled badge
  const renderEnabledStatus = (enabled: number) => {
    return enabled === 1 ? (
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
        Enabled
      </Tag>
    ) : (
      <Tag
        style={{
          background: 'rgba(156, 163, 175, 0.1)',
          color: 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        Disabled
      </Tag>
    );
  };

  // Render user type badge
  const renderUserType = (type: string) => {
    const typeColors: { [key: string]: string } = {
      system: 'purple',
      integration: 'orange',
      admin: 'red',
      regular: 'blue',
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

  // Get initials from full name
  const getInitials = (fullName?: string): string => {
    const initial_name = fullName ?? ""
    const names = initial_name.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return initial_name.substring(0, 2).toUpperCase();
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    // {
    //   key: 'regional',
    //   label: 'Regional',
    //   icon: <EnvironmentOutlined style={{ color: 'var(--theme-blue-500)' }} />,
    //   component: (
    //     <Input
    //       placeholder="Enter regional"
    //       value={tempFilters.regional}
    //       onChange={(e) => handleTempFilterChange('regional', e.target.value)}
    //       style={{
    //         backgroundColor: 'var(--theme-bg-secondary)',
    //         borderColor: 'var(--theme-border-primary)',
    //       }}
    //     />
    //   ),
    //   helpText: 'Filter by regional location',
    // },
    // {
    //   key: 'role_name',
    //   label: 'Role',
    //   icon: <SafetyOutlined style={{ color: 'var(--theme-purple-500)' }} />,
    //   component: (
    //     <Select
    //       placeholder="All roles"
    //       style={{ width: '100%' }}
    //       value={tempFilters.role_name || undefined}
    //       onChange={(value) => handleTempFilterChange('role_name', value)}
    //       allowClear
    //       showSearch
    //       filterOption={(input, option) =>
    //         (option?.children as unknown as string)
    //           .toLowerCase()
    //           .includes(input.toLowerCase())
    //       }
    //       dropdownStyle={{
    //         backgroundColor: 'var(--theme-bg-secondary)',
    //         borderColor: 'var(--theme-border-primary)',
    //       }}
    //     >
    //       {uniqueRoles && uniqueRoles.length > 0 ? (
    //         uniqueRoles.map((role) => (
    //           <Option key={role} value={role}>
    //             {role}
    //           </Option>
    //         ))
    //       ) : (
    //         <Option value="" disabled>
    //           No roles available
    //         </Option>
    //       )}
    //     </Select>
    //   ),
    //   helpText: 'Filter by user role',
    // },
    // {
    //   key: 'user_type',
    //   label: 'User Type',
    //   icon: <TeamOutlined style={{ color: 'var(--theme-orange-500)' }} />,
    //   component: (
    //     <Select
    //       placeholder="All types"
    //       style={{ width: '100%' }}
    //       value={tempFilters.user_type || undefined}
    //       onChange={(value) => handleTempFilterChange('user_type', value)}
    //       allowClear
    //       showSearch
    //       filterOption={(input, option) =>
    //         (option?.children as unknown as string)
    //           .toLowerCase()
    //           .includes(input.toLowerCase())
    //       }
    //       dropdownStyle={{
    //         backgroundColor: 'var(--theme-bg-secondary)',
    //         borderColor: 'var(--theme-border-primary)',
    //       }}
    //     >
    //       {uniqueUserTypes && uniqueUserTypes.length > 0 ? (
    //         uniqueUserTypes.map((type) => (
    //           <Option key={type} value={type}>
    //             {type}
    //           </Option>
    //         ))
    //       ) : (
    //         <Option value="" disabled>
    //           No types available
    //         </Option>
    //       )}
    //     </Select>
    //   ),
    //   helpText: 'Filter by user type',
    // },
    // {
    //   key: 'active',
    //   label: 'Active Status',
    //   icon: <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
    //   component: (
    //     <Select
    //       placeholder="All statuses"
    //       style={{ width: '100%' }}
    //       value={tempFilters.active}
    //       onChange={(value) => handleTempFilterChange('active', value)}
    //       allowClear
    //       dropdownStyle={{
    //         backgroundColor: 'var(--theme-bg-secondary)',
    //         borderColor: 'var(--theme-border-primary)',
    //       }}
    //     >
    //       <Option value={1}>Active</Option>
    //       <Option value={0}>Inactive</Option>
    //     </Select>
    //   ),
    //   helpText: 'Filter by active status',
    // },
    // {
    //   key: 'enabled',
    //   label: 'Enabled Status',
    //   icon: <ApiOutlined style={{ color: 'var(--theme-cyan-500)' }} />,
    //   component: (
    //     <Select
    //       placeholder="All statuses"
    //       style={{ width: '100%' }}
    //       value={tempFilters.enabled}
    //       onChange={(value) => handleTempFilterChange('enabled', value)}
    //       allowClear
    //       dropdownStyle={{
    //         backgroundColor: 'var(--theme-bg-secondary)',
    //         borderColor: 'var(--theme-border-primary)',
    //       }}
    //     >
    //       <Option value={1}>Enabled</Option>
    //       <Option value={0}>Disabled</Option>
    //     </Select>
    //   ),
    //   helpText: 'Filter by enabled status',
    // },
  ];

  // Ganti const columns = [...] dengan:

// All columns definition
const allColumns = [
  {
    title: 'User',
    key: 'user',
    width: 220,
    render: (_: any, record: User) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {record.user_image ? (
          <Avatar size={48} src={record.user_image} />
        ) : (
          <Avatar
            size={48}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              fontSize: '18px',
              fontWeight: 600,
            }}
          >
            {getInitials(record.full_name)}
          </Avatar>
        )}
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.full_name}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <UserOutlined style={{ fontSize: '12px' }} />
            {record.username}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
    width: 200,
    render: (email: string) => (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          color: 'var(--theme-text-secondary)',
        }}
      >
        <MailOutlined style={{ color: 'var(--theme-blue-500)' }} />
        {email}
      </div>
    ),
  },
  {
    title: 'Role',
    dataIndex: 'role_name',
    key: 'role_name',
    width: 150,
    render: (role: string) => (
      <Tag
        style={{
          background: 'rgba(124, 58, 237, 0.1)',
          color: 'var(--theme-purple-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
        icon={<SafetyOutlined />}
      >
        {role}
      </Tag>
    ),
  },
  {
    title: 'Type',
    dataIndex: 'user_type',
    key: 'user_type',
    width: 100,
    render: (type: string) => renderUserType(type),
  },
  {
    title: 'Status',
    key: 'status',
    width: 140,
    render: (_: any, record: User) => (
      <Space direction="vertical" size="small">
        {renderActiveStatus(record.active)}
        {renderEnabledStatus(record.enabled)}
      </Space>
    ),
  },
  {
    title: 'Last Active',
    dataIndex: 'last_active',
    key: 'last_active',
    width: 140,
    render: (date: string) =>
      date ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ClockCircleOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
          <div>
            <div style={{ color: 'var(--theme-text-primary)', fontSize: '13px' }}>
              {dayjs(date).format('DD MMM YYYY')}
            </div>
            <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px' }}>
              {dayjs(date).format('HH:mm')}
            </div>
          </div>
        </div>
      ) : (
        <span style={{ color: 'var(--theme-text-tertiary)', fontStyle: 'italic' }}>
          Never
        </span>
      ),
  },
  
  {
    title: 'Username',
    dataIndex: 'username',
    key: 'username',
    width: 150,
    render: (username: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {username || '-'}
      </span>
    ),
  },
  {
    title: 'Regional',
    dataIndex: 'regional',
    key: 'regional',
    width: 150,
    render: (regional: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <EnvironmentOutlined style={{ color: 'var(--theme-blue-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>{regional || '-'}</span>
      </div>
    ),
  },
  {
    title: 'API Key',
    dataIndex: 'api_key',
    key: 'api_key',
    width: 200,
    ellipsis: true,
    render: (apiKey: string) => (
      <span style={{ color: 'var(--theme-text-tertiary)', fontFamily: 'monospace', fontSize: '12px' }}>
        {apiKey ? `${apiKey.substring(0, 20)}...` : '-'}
      </span>
    ),
  },
  {
    title: 'API Secret',
    dataIndex: 'api_secret',
    key: 'api_secret',
    width: 200,
    ellipsis: true,
    render: (apiSecret: string) => (
      <span style={{ color: 'var(--theme-text-tertiary)', fontFamily: 'monospace', fontSize: '12px' }}>
        {apiSecret ? '••••••••••••' : '-'}
      </span>
    ),
  },
  {
    title: 'Language',
    dataIndex: 'language',
    key: 'language',
    width: 100,
    render: (language: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{language || '-'}</span>
    ),
  },
  {
    title: 'Time Zone',
    dataIndex: 'time_zone',
    key: 'time_zone',
    width: 180,
    render: (timeZone: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{timeZone || '-'}</span>
    ),
  },
  {
    title: 'Created At',
    dataIndex: 'created_at',
    key: 'created_at',
    width: 160,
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
    width: 160,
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
    width: 140,
    fixed: 'right' as const,
    render: (_: any, record: User) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => record.name && handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit User',
          icon: <EditOutlined />,
          onClick: () => record.name && handleEdit(record.name),
        },
        {
          type: 'divider',
        },
        {
          key: 'delete',
          label: 'Delete',
          icon: <DeleteOutlined />,
          danger: true,
          onClick: () => record.name && handleDelete(record.name),
        },
      ];

      return (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            onClick={() => record.name && handleEdit(record.name)}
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


  const visibleColumns = useMemo(() => {
  const visibleKeys = columnConfig
    .filter((col) => col.visible)
    .map((col) => col.key);
  
  // Filter and maintain order from allColumns, but ensure action is always last
  const filtered = allColumns.filter((col) => visibleKeys.includes(col.key as string));
  
  // Separate action column and other columns
  const actionColumn = filtered.find((col) => col.key === 'action');
  const otherColumns = filtered.filter((col) => col.key !== 'action');
  
  // Return with action at the end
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
                User Management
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
                <span>Settings</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>Users</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/user/user-list/add-user')}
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
              Add User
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
                placeholder="Search user..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '250px' }}
                className="theme-input"
                onChange={(e) => handleSearch(e.target.value)}
                allowClear
                value={searchText}
              />

              {/* Ganti button Columns yang lama dengan ini: */}
<ColumnSelector
  columns={columnConfig}
  onChange={handleColumnConfigChange}
  storageKey="user-list-columns"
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
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Name: {filters.name}
                  </Tag>
                )}
                {filters.regional && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, regional: '' }));
                      setRegionalFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Regional: {filters.regional}
                  </Tag>
                )}
                {filters.role_name && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, role_name: '' }));
                      setRoleFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Role: {filters.role_name}
                  </Tag>
                )}
                {filters.user_type && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, user_type: '' }));
                      setUserTypeFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Type: {filters.user_type}
                  </Tag>
                )}
                {filters.active !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, active: undefined }));
                      setActiveFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Active: {filters.active === 1 ? 'Yes' : 'No'}
                  </Tag>
                )}
                {filters.enabled !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, enabled: undefined }));
                      setEnabledFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Enabled: {filters.enabled === 1 ? 'Yes' : 'No'}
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
              dataSource={users}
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

export default UserList;