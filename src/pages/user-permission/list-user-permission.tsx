// pages/UserPermission/UserPermissionList.tsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Tag,
  Button,
  Input,
  Select,
  message,
  Dropdown,
  Statistic,
  Card,
  Modal as AntdModal,
  Descriptions,
} from 'antd';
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
  LockOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  UserOutlined,
  SafetyOutlined,
  FolderOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchUserPermissions,
  deleteUserPermission,
} from '../../store/slices/userPermissionSlice';
import { useNavigate } from 'react-router-dom';
import type { UserPermission } from '../../types/userPermission';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import dayjs from 'dayjs';
import Modal from '../../components/Modal';

const { Search } = Input;
const { Option } = Select;

// Interface untuk fetch params
export interface FetchUserPermissionParams {
  page?: number;
  limit?: number;
  name?: string;
  user_ref?: string;
  user_code?: string;
  allow?: string;
  for_value?: string;
  is_default?: number;
  apply_to_all_doctypes?: number;
}

const UserPermissionList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { userPermissions, loading, error, pagination } = useAppSelector(
    (state) => state.userPermission
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [userFilter, setUserFilter] = useState<string>('');
  const [allowFilter, setAllowFilter] = useState<string>('');
  const [valueFilter, setValueFilter] = useState<string>('');
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<UserPermission | null>(null);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchUserPermissionParams>({
    page: 1,
    limit: 10,
    name: '',
    user_ref: '',
    allow: '',
    for_value: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchUserPermissionParams>({
    ...filters,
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
    debounce((params: FetchUserPermissionParams) => {
      dispatch(fetchUserPermissions(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchUserPermissions({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchUserPermissionParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (userFilter) {
      params.user_ref = userFilter;
    }

    if (allowFilter) {
      params.allow = allowFilter;
    }

    if (valueFilter) {
      params.for_value = valueFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, userFilter, allowFilter, valueFilter, debouncedFetch]);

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
      user_ref: userFilter,
      allow: allowFilter,
      for_value: valueFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchUserPermissionParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setUserFilter(tempFilters.user_ref || '');
    setAllowFilter(tempFilters.allow || '');
    setValueFilter(tempFilters.for_value || '');

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchUserPermissionParams = {
      page: 1,
      limit: pageSize,
      name: '',
      user_ref: '',
      allow: '',
      for_value: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setUserFilter('');
    setAllowFilter('');
    setValueFilter('');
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

  // Handle add permission - navigate to add page
  const handleAddPermission = () => {
    navigate('/dashboard/user-permission/user-permission-list/add-user-permission');
  };

  // Handle view details
  const handleViewDetails = (permission: UserPermission) => {
    navigate(`/dashboard/user-permission/user-permission-list/${permission.user_ref}/edit-user-permission`);
  };

  // Handle edit - navigate to edit page
  const handleEdit = (permission: UserPermission) => {
    navigate(`/dashboard/user-permission/user-permission-list/${permission.user_ref}/edit-user-permission`);
  };

  // Handle delete
  const handleDelete = async (name: string, userRef: string) => {
    try {
      await dispatch(deleteUserPermission(name)).unwrap();
      message.success('User Permission deleted successfully');

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'User Permission Deleted Successfully',
        message: `Permission for "${userRef}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete User Permission.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique values for filters
  const uniqueUsers = Array.from(
    new Set(
      userPermissions
        .map((p) => p.user_ref || p.user_code)
        .filter(Boolean)
    )
  ).sort();

  const uniqueAllowTypes = Array.from(new Set(userPermissions.map((p) => p.allow)))
    .filter(Boolean)
    .sort();

  const uniqueValues = Array.from(new Set(userPermissions.map((p) => p.for_value)))
    .filter(Boolean)
    .sort();

  // Calculate statistics
  const statistics = {
    total: userPermissions.length,
    defaultPermissions: userPermissions.filter((p) => p.is_default === 1).length,
    applyToAll: userPermissions.filter((p) => p.apply_to_all_doctypes === 1).length,
    uniqueUsers: new Set(
      userPermissions.map((p) => p.user_ref || p.user_code).filter(Boolean)
    ).size,
  };

  // Render allow type badge
  const renderAllowTypeBadge = (allow: string) => {
    const typeConfig: { [key: string]: { color: string; icon: any } } = {
      Territory: { color: 'blue', icon: <FolderOutlined /> },
      Customer: { color: 'green', icon: <UserOutlined /> },
      Branch: { color: 'purple', icon: <TeamOutlined /> },
      Warehouse: { color: 'orange', icon: <SafetyOutlined /> },
      Company: { color: 'cyan', icon: <SafetyOutlined /> },
    };

    const config = typeConfig[allow] || { color: 'default', icon: <LockOutlined /> };

    return (
      <Tag icon={config.icon} color={config.color} style={{ borderRadius: '6px' }}>
        {allow}
      </Tag>
    );
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'user_ref',
      label: 'User',
      icon: <UserOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All users"
          style={{ width: '100%' }}
          value={tempFilters.user_ref || undefined}
          onChange={(value) => handleTempFilterChange('user_ref', value)}
          allowClear
          showSearch
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueUsers && uniqueUsers.length > 0 ? (
            uniqueUsers.map((user) => (
              <Option key={user} value={user}>
                {user}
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
      key: 'allow',
      label: 'Permission Type',
      icon: <LockOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All types"
          style={{ width: '100%' }}
          value={tempFilters.allow || undefined}
          onChange={(value) => handleTempFilterChange('allow', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="Territory">Territory</Option>
          <Option value="Customer">Customer</Option>
          <Option value="Branch">Branch</Option>
          <Option value="Warehouse">Warehouse</Option>
          <Option value="Company">Company</Option>
          <Option value="Cost Center">Cost Center</Option>
          <Option value="Item Group">Item Group</Option>
        </Select>
      ),
      helpText: 'Filter by permission type',
    },
    {
      key: 'for_value',
      label: 'For Value',
      icon: <FolderOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All values"
          style={{ width: '100%' }}
          value={tempFilters.for_value || undefined}
          onChange={(value) => handleTempFilterChange('for_value', value)}
          allowClear
          showSearch
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueValues && uniqueValues.length > 0 ? (
            uniqueValues.map((value) => (
              <Option key={value} value={value}>
                {value}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No values available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by permission value',
    },
  ];

  const columns = [
    {
      title: 'User',
      key: 'user',
      width: '25%',
      render: (_: any, record: UserPermission) => (
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '4px',
            }}
          >
            {record.user_ref || record.user_code}
          </div>
          <div
            style={{
              fontSize: '12px',
              color: 'var(--theme-text-tertiary)',
              fontFamily: 'monospace',
            }}
          >
            {record.name}
          </div>
        </div>
      ),
    },
    {
      title: 'Permission Type',
      dataIndex: 'allow',
      key: 'allow',
      width: '15%',
      render: (allow: string) => renderAllowTypeBadge(allow),
    },
    {
      title: 'For Value',
      dataIndex: 'for_value',
      key: 'for_value',
      width: '20%',
      render: (value: string) => (
        <span style={{ fontWeight: 500, color: 'var(--theme-text-primary)' }}>
          {value}
        </span>
      ),
    },
    {
      title: 'Settings',
      key: 'settings',
      width: '20%',
      render: (_: any, record: UserPermission) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {record.is_default === 1 && (
            <Tag icon={<CheckCircleOutlined />} color="success" style={{ width: 'fit-content' }}>
              Default
            </Tag>
          )}
          {record.apply_to_all_doctypes === 1 && (
            <Tag icon={<CheckCircleOutlined />} color="blue" style={{ width: 'fit-content' }}>
              All Doctypes
            </Tag>
          )}
          {record.hide_descendants === 1 && (
            <Tag icon={<CloseCircleOutlined />} color="orange" style={{ width: 'fit-content' }}>
              Hide Descendants
            </Tag>
          )}
        </div>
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
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px' }}>
            {dayjs(date).format('HH:mm')}
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      render: (_: any, record: UserPermission) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleViewDetails(record),
          },
          {
            key: 'edit',
            label: 'Edit Permission',
            icon: <EditOutlined />,
            onClick: () => handleEdit(record),
          },
          {
            type: 'divider',
          },
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => handleDelete(record.name, record.user_ref || record.user_code || ''),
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
                User Permissions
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
                  User Permissions
                </span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddPermission}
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
              Add Permission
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
                title="Total Permissions"
                value={statistics.total}
                prefix={<LockOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Default Permissions"
                value={statistics.defaultPermissions}
                prefix={<CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />}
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
                title="Apply to All"
                value={statistics.applyToAll}
                prefix={<CheckCircleOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Unique Users"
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
                placeholder="Search by permission name..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '250px', maxWidth: '350px' }}
                className="theme-input"
                onChange={(e) => handleSearch(e.target.value)}
                allowClear
                value={searchText}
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
                {filters.user_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, user_ref: '' }));
                      setUserFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    User: {filters.user_ref}
                  </Tag>
                )}
                {filters.allow && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, allow: '' }));
                      setAllowFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Type: {filters.allow}
                  </Tag>
                )}
                {filters.for_value && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, for_value: '' }));
                      setValueFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Value: {filters.for_value}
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
              dataSource={userPermissions}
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

      {/* Detail Modal */}
      <AntdModal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LockOutlined style={{ color: 'var(--theme-blue-500)' }} />
            <span>Permission Details</span>
          </div>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={700}
      >
        {selectedPermission && (
          <div style={{ padding: '16px 0' }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Permission Name" span={2}>
                <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                  {selectedPermission.name}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="User" span={2}>
                {selectedPermission.user_ref || selectedPermission.user_code}
              </Descriptions.Item>
              <Descriptions.Item label="Permission Type">
                {renderAllowTypeBadge(selectedPermission.allow)}
              </Descriptions.Item>
              <Descriptions.Item label="For Value">
                {selectedPermission.for_value}
              </Descriptions.Item>
              <Descriptions.Item label="Is Default">
                {selectedPermission.is_default === 1 ? (
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    Yes
                  </Tag>
                ) : (
                  <Tag icon={<CloseCircleOutlined />} color="default">
                    No
                  </Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Apply to All Doctypes">
                {selectedPermission.apply_to_all_doctypes === 1 ? (
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    Yes
                  </Tag>
                ) : (
                  <Tag icon={<CloseCircleOutlined />} color="default">
                    No
                  </Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Hide Descendants" span={2}>
                {selectedPermission.hide_descendants === 1 ? (
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    Yes
                  </Tag>
                ) : (
                  <Tag icon={<CloseCircleOutlined />} color="default">
                    No
                  </Tag>
                )}
              </Descriptions.Item>
              {selectedPermission.applicable_for && (
                <Descriptions.Item label="Applicable For" span={2}>
                  {selectedPermission.applicable_for}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Created At" span={2}>
                {dayjs(selectedPermission.created_at).format('DD MMM YYYY HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="Updated At" span={2}>
                {dayjs(selectedPermission.updated_at).format('DD MMM YYYY HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </AntdModal>

      {/* Result Modal */}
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

export default UserPermissionList;