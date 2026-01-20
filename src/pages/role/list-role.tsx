import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Badge } from 'antd';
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
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchRoles, deleterole } from '../../store/slices/roleSlice';
import { useNavigate } from 'react-router-dom';
import type { Role } from '../../types/role';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

// Initial column configuration - Default columns shown by default
const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  // Default columns (visible by default)
  { key: 'name', title: 'Role', visible: true, isDefault: true },
  { key: 'description', title: 'Description', visible: true, isDefault: true },
  { key: 'level', title: 'Level', visible: true, isDefault: true },
  { key: 'is_active', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default, user can enable)
  { key: 'code', title: 'Code', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const RoleList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { roles, loading, error, pagination } = useAppSelector((state) => state.role);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  // Column visibility state
const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);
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

  const debouncedFetch = useCallback(
    debounce((params: { name?: string; page?: number; limit?: number }) => {
      dispatch(fetchRoles(params));
    }, 500),
    [dispatch]
  );

  // Fetch roles on component mount
  useEffect(() => {
    dispatch(fetchRoles({ page: 1, limit: 10 }));
  }, [dispatch]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Filter roles based on search text
  useEffect(() => {
    const params: { name?: string; page: number; limit: number } = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
      params.page = 1; // Reset to page 1 when searching
      setCurrentPage(1);
    }

    debouncedFetch(params);

    // Cleanup debounce on unmount
    return () => {
      debouncedFetch.cancel();
    };
  }, [searchText, currentPage, pageSize, debouncedFetch]);

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/role/role-list', {replace: true});
      window.location.reload();
    }
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
  };

  const handleTableChange = (page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  // Handle edit role
  const handleEdit = (roleName: string) => {
    navigate(`/dashboard/role/role-list/${roleName}/edit-role`);
  };

  // Handle view role
  const handleView = (roleName: string) => {
    navigate(`/dashboard/role/role-list/${roleName}/view`);
  };

  // Handle delete role
  const handleDelete =  async (roleName: string) => {
        try {
        await dispatch(deleterole(roleName)).unwrap();
        message.success(`role ${roleName} deleted successfully`);
    
        setModalConfig({
                isOpen: true,
                type: 'success',
                title: 'role Delete Successfully',
                message: `role "${roleName}" has been delete successfully.`,
              });
    
        } catch (err: any) {
          const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
          
                setModalConfig({
                  isOpen: true,
                  type: 'error',
                  title: backendError?.message || 'Update Failed',
                  message: 'Failed to delete role data.',
                  error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
                });
    
        }
      };

  // Render active/inactive tag
  const renderStatus = (isActive: number) => {
    const active = isActive === 1;
    return (
      <Tag
        style={{
          background: active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          color: active ? 'var(--theme-emerald-500)' : 'var(--theme-red-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {active ? 'Active' : 'Inactive'}
      </Tag>
    );
  };

  // All columns definition
const allColumns = [
  {
    title: 'Role',
    dataIndex: 'name',
    key: 'name',
    width: 220,
    render: (text: string, record: Role) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #f97316, #ea580c)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            color: '#fff',
            fontWeight: 600,
          }}
        >
          {text.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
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
            {record.code}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
    width: 280,
    render: (text: string | null) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
    ),
  },
  {
    title: 'Level',
    dataIndex: 'level',
    key: 'level',
    width: 100,
    render: (level: number) => (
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
        Level {level ?? '-'}
      </Tag>
    ),
  },
  {
    title: 'Status',
    dataIndex: 'is_active',
    key: 'is_active',
    width: 120,
    render: (isActive: number) => renderStatus(isActive),
  },
  // Additional columns (hidden by default)
  {
    title: 'Code',
    dataIndex: 'code',
    key: 'code',
    width: 150,
    render: (code: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {code || '-'}
      </span>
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
    render: (_: any, record: Role) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Role',
          icon: <EditOutlined />,
          onClick: () => handleEdit(record.name),
        },
        {
          type: 'divider',
        },
        {
          key: 'delete',
          label: 'Delete',
          icon: <DeleteOutlined />,
          danger: true,
          onClick: () => handleDelete(record.code),
        },
      ];

      return (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record.name)}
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

// Filter columns based on visibility config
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

// Handle column config change
const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
};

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
              >
              </div>
              <h1
                style={{
                  color: 'var(--theme-text-primary)',
                  fontSize: '32px',
                  fontWeight: 600,
                  margin: '16px 0 8px 0',
                }}
              >
                Role List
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
                <span>User</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>Role List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/role/role-list/add-role')}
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
            >
              Add Role
            </Button>
          </div>

          {/* Filters & Table */}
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
              <Select defaultValue="all" style={{ width: 180 }} className="theme-input">
              </Select>

              <Search
                placeholder="Search Role name..."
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
  storageKey="user-list-columns"
  maxHeight={320}
/>
              <Button
                icon={<FilterOutlined />}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Filters
              </Button>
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

            {/* Table */}
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              columns={visibleColumns}
              dataSource={roles}
              loading={loading}
              rowKey="code"
              pagination={{ 
                total: pagination?.total || 0,
                current: currentPage,
                pageSize: pageSize,
                showSizeChanger: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                onChange: handleTableChange,
                onShowSizeChange: handleTableChange,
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

export default RoleList;