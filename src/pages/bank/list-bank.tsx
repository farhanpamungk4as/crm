import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Badge } from 'antd';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import { SearchOutlined,
  ClearOutlined,
  BankOutlined,
  UserOutlined,
  ClockCircleOutlined, ColumnHeightOutlined, FilterOutlined, DownloadOutlined, SettingOutlined, MoreOutlined, PlusOutlined, EditOutlined, EyeOutlined, DeleteOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchBanks, deleteBank } from '../../store/slices/bankSlice';
import { useNavigate } from 'react-router-dom';
import type { Bank } from '../../types/bank';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'bank_name', title: 'Bank Name', visible: true, isDefault: true },
  { key: 'created_by', title: 'Created By', visible: true, isDefault: true },
  { key: 'created_at', title: 'Created At', visible: true, isDefault: true },
  { key: 'updated_by', title: 'Updated By', visible: true, isDefault: true },
  { key: 'updated_at', title: 'Updated At', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'swift_number', title: 'SWIFT Number', visible: false, isDefault: false },
  { key: 'bank_code', title: 'Bank Code', visible: false, isDefault: false },
  { key: 'branch_code', title: 'Branch Code', visible: false, isDefault: false },
  { key: 'website', title: 'Website', visible: false, isDefault: false },
];

const BankList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { banks, loading, error, pagination } = useAppSelector((state) => state.bank);
  
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [creatorFilter, setCreatorFilter] = useState<string>('all');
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

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce((params: { page: number; limit: number; name?: string }) => {
      dispatch(fetchBanks(params));
    }, 500),
    [dispatch]
  );

  // Initial fetch
  useEffect(() => {
    dispatch(fetchBanks({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: { page: number; limit: number; name?: string } = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    debouncedFetch(params);

    // Cleanup debounce on unmount
    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, debouncedFetch]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
};

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/bank/bank-list');
    }
  };

  // Handle pagination change
  const handleTableChange = (page: number, newPageSize: number) => {
    setCurrentPage(page);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setCurrentPage(1); // Reset to first page when page size changes
    }
  };

  // Filter by creator (client-side)

  // Handle edit bank
  const handleEdit = (bankName: string) => {
    navigate(`/dashboard/bank/bank-list/${bankName}/edit-bank`);
  };

  // Handle view bank
  const handleView = (bankName: string) => {
    navigate(`/dashboard/bank/bank-list/${bankName}/view`);
  };

  // Handle delete bank
  const handleDelete =  async (bankName: string) => {
      try {
      await dispatch(deleteBank(bankName)).unwrap();
      message.success(`bank ${bankName} deleted successfully`);
  
      setModalConfig({
              isOpen: true,
              type: 'success',
              title: 'bank Delete Successfully',
              message: `bank "${bankName}" has been delete successfully.`,
            });
  
      } catch (err: any) {
        const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
        
              setModalConfig({
                isOpen: true,
                type: 'error',
                title: backendError?.message || 'Update Failed',
                message: 'Failed to delete bank data.',
                error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
              });
  
      }
    };

  // Render creator badge
  const renderCreator = (createdBy: string) => {
    if (createdBy === 'system') {
      return (
        <Tag 
          style={{
            background: 'rgba(59, 130, 246, 0.1)',
            color: 'var(--theme-blue-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px'
          }}
        >
          System
        </Tag>
      );
    }
    if (!createdBy) {
      return (
        <Tag 
          style={{
            background: 'rgba(156, 163, 175, 0.1)',
            color: 'var(--theme-text-tertiary)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px'
          }}
        >
          Unknown
        </Tag>
      );
    }
    return (
      <Tag 
        style={{
          background: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--theme-emerald-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px'
        }}
      >
        {createdBy}
      </Tag>
    );
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // All columns definition
const allColumns = [
  {
    title: 'Bank Name',
    key: 'bank_name',
    width: '30%',
    render: (text: string, record: Bank) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ 
          width: '48px', 
          height: '48px', 
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          color: '#fff',
          fontWeight: 600
        }}>
          {record.name.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <div style={{ 
            color: 'var(--theme-text-primary)', 
            fontWeight: 500,
            marginBottom: '2px'
          }}>
            {record.name}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Created By',
    dataIndex: 'created_by',
    key: 'created_by',
    width: '15%',
    render: (createdBy: string) => renderCreator(createdBy),
  },
  {
    title: 'Created At',
    dataIndex: 'created_at',
    key: 'created_at',
    width: '15%',
    render: (date: string) => (
      <div>
        <div style={{ color: 'var(--theme-text-primary)' }}>
          {formatDate(date)}
        </div>
        <div style={{ 
          color: 'var(--theme-text-tertiary)', 
          fontSize: '12px' 
        }}>
          {new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    ),
  },
  {
    title: 'Updated By',
    dataIndex: 'updated_by',
    key: 'updated_by',
    width: '15%',
    render: (updatedBy: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <UserOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {updatedBy || '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Updated At',
    dataIndex: 'updated_at',
    key: 'updated_at',
    width: '15%',
    render: (date: string) => (
      <div>
        <div style={{ color: 'var(--theme-text-primary)' }}>
          {formatDate(date)}
        </div>
        <div style={{ 
          color: 'var(--theme-text-tertiary)', 
          fontSize: '12px' 
        }}>
          {new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    ),
  },
  
  // Additional columns
  {
    title: 'SWIFT Number',
    dataIndex: 'swift_number',
    key: 'swift_number',
    width: '15%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Bank Code',
    dataIndex: 'bank_code',
    key: 'bank_code',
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
    title: 'Branch Code',
    dataIndex: 'branch_code',
    key: 'branch_code',
    width: '12%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Website',
    dataIndex: 'website',
    key: 'website',
    width: '20%',
    ellipsis: true,
    render: (text: string) => (
      <a 
        href={text} 
        target="_blank" 
        rel="noopener noreferrer"
        style={{ color: 'var(--theme-blue-500)' }}
      >
        {text || '-'}
      </a>
    ),
  },
  
  // Actions column (always last)
  {
    title: 'Actions',
    key: 'action',
    width: '10%',
    fixed: 'right' as const,
    render: (_: any, record: Bank) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Bank',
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
          onClick: () => handleDelete(record.name),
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
              color: 'var(--theme-blue-500)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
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
        <div style={{ 
          flex: 1, 
          padding: '24px',
          background: 'var(--theme-bg-primary)'
        }}>
          {/* Header */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-start',
            marginBottom: '24px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              </div>
              <h1 style={{ 
                color: 'var(--theme-text-primary)', 
                fontSize: '32px',
                fontWeight: 600,
                margin: '16px 0 8px 0'
              }}>
                Bank List
              </h1>
              <div style={{ 
                color: 'var(--theme-text-tertiary)', 
                fontSize: '14px',
                display: 'flex',
                gap: '8px'
              }}>
                <span>Dashboard</span>
                <span>•</span>
                <span>Bank</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/bank/bank-list/add-bank')}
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
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
              className="add-product-btn"
            >
              Add Bank
            </Button>
          </div>

          {/* Filters & Table Card */}
          <div style={{
            background: 'var(--theme-bg-card)',
            border: '1px solid var(--theme-border-primary)',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: 'var(--theme-shadow-sm)'
          }}>
            {/* Filter Bar */}
            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              marginBottom: '16px', 
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              <Select
                value={"Filter"}
                style={{ width: 180 }}
                className="theme-input"
              >
              </Select>

              <Search
                placeholder="Search bank name..."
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
    storageKey="bank-list-columns"
    maxHeight={320}
  />
              <Button 
                icon={<FilterOutlined />} 
                className="theme-button"
                style={{ 
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)'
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
        cursor: 'not-allowed',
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
              dataSource={banks}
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
                background: 'transparent'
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

export default BankList;