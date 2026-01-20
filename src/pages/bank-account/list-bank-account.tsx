import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Space, Badge } from 'antd';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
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
  BankOutlined,
  CheckCircleOutlined,
  BuildOutlined,
   ClearOutlined,
  UserOutlined,
  NumberOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchBankAccounts, deleteBankAccount } from '../../store/slices/bankAccountSlice';
import { useNavigate } from 'react-router-dom';
import type { BankAccount } from '../../types/bankAccount';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';


const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'account_name', title: 'Account Name', visible: true, isDefault: true },
  { key: 'company', title: 'Company', visible: true, isDefault: true },
  { key: 'account_number', title: 'Account Number', visible: true, isDefault: true },
  { key: 'bank_code', title: 'Bank Code', visible: true, isDefault: true },
  { key: 'description', title: 'Description', visible: true, isDefault: true },
  { key: 'created_at', title: 'Created At', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'bank', title: 'Bank Name', visible: false, isDefault: false },
  { key: 'branch_code', title: 'Branch Code', visible: false, isDefault: false },
  { key: 'iban', title: 'IBAN', visible: false, isDefault: false },
  { key: 'swift_number', title: 'SWIFT Number', visible: false, isDefault: false },
  { key: 'account_type', title: 'Account Type', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const BankAccountList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { bankAccounts = [], loading, error, pagination } = useAppSelector((state:any) => state.bankAccount);
  
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);
  const [accountTypeFilter, setAccountTypeFilter] = useState<string>('all');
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
      dispatch(fetchBankAccounts(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/bank-account/bank-account-list');
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchBankAccounts({ page: currentPage, limit: pageSize }));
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

  // Get unique companies for filter


  // Handle edit bank account
  const handleEdit = (accountName: string) => {
    const url = encodeURIComponent(accountName);
    navigate(`/dashboard/bank-account/bank-account-list/${url}/edit-bank-account`);
    console.log('Edit account:', url);
  };

  const handleView = (accountName: string) => {
    const url = encodeURIComponent(accountName);
    navigate(`/dashboard/bank-account/bank-account-list/${url}/view`);
  };

  // Handle delete bank account
  const handleDelete =  async (bankAccountName: string) => {
      try {
      await dispatch(deleteBankAccount(bankAccountName)).unwrap();
      message.success(`bankAccount ${bankAccountName} deleted successfully`);
  
      setModalConfig({
              isOpen: true,
              type: 'success',
              title: 'bankAccount Delete Successfully',
              message: `bankAccount "${bankAccountName}" has been delete successfully.`,
            });
  
      } catch (err: any) {
        const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
        
              setModalConfig({
                isOpen: true,
                type: 'error',
                title: backendError?.message || 'Update Failed',
                message: 'Failed to delete bankAccount data.',
                error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
              });
  
      }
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

  // Render account type badges
  const renderAccountType = (account: BankAccount) => {
    return (
      <Space size={4}>
        {account.is_company_account && (
          <Tag 
            icon={<BuildOutlined />}
            style={{
              background: 'rgba(59, 130, 246, 0.1)',
              color: 'var(--theme-blue-500)',
              border: 'none',
              borderRadius: '6px',
              padding: '2px 8px',
              fontSize: '12px'
            }}
          >
            Company
          </Tag>
        )}
        {account.is_default_account && (
          <Tag 
            icon={<CheckCircleOutlined />}
            style={{
              background: 'rgba(16, 185, 129, 0.1)',
              color: 'var(--theme-emerald-500)',
              border: 'none',
              borderRadius: '6px',
              padding: '2px 8px',
              fontSize: '12px'
            }}
          >
            Default
          </Tag>
        )}
      </Space>
    );
  };

  // All columns definition
const allColumns = [
  {
    title: 'Account Name',
    key: 'account_name',
    width: '25%',
    render: (text: string, record: BankAccount) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ 
          width: '48px', 
          height: '48px', 
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #10b981, #059669)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          color: '#fff',
          fontWeight: 600
        }}>
          <BankOutlined />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ 
            color: 'var(--theme-text-primary)', 
            fontWeight: 500,
            marginBottom: '4px'
          }}>
            {record.account_name}
          </div>
          <div style={{ 
            color: 'var(--theme-text-tertiary)', 
            fontSize: '12px',
            marginBottom: '4px'
          }}>
            {record.branch_code}
          </div>
          {renderAccountType(record)}
        </div>
      </div>
    ),
  },
  {
    title: 'Company',
    dataIndex: 'company',
    key: 'company',
    width: '15%',
    render: (text: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <BuildOutlined style={{ color: 'var(--theme-blue-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
          {text}
        </span>
      </div>
    ),
  },
  {
    title: 'Account Number',
    dataIndex: 'account_number',
    key: 'account_number',
    width: '12%',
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
    title: 'Bank Code',
    dataIndex: 'bank_code',
    key: 'bank_code',
    width: '10%',
    render: (text: string) => (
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
        {text || '-'}
      </Tag>
    ),
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
    width: '15%',
    render: (text: string) => (
      <span style={{ 
        color: 'var(--theme-text-tertiary)',
        fontSize: '13px'
      }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Created At',
    dataIndex: 'created_at',
    key: 'created_at',
    width: '12%',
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
    title: 'Bank Name',
    dataIndex: 'bank',
    key: 'bank',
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
    width: '13%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'IBAN',
    dataIndex: 'iban',
    key: 'iban',
    width: '18%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace', fontSize: '13px' }}>
        {text || '-'}
      </span>
    ),
  },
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
    title: 'Account Type',
    dataIndex: 'account_type',
    key: 'account_type',
    width: '13%',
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
    title: 'Modified At',
    dataIndex: 'modified_at',
    key: 'modified_at',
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
    width: '11%',
    fixed: 'right' as const,
    render: (_: any, record: BankAccount) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Account',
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
              color: 'var(--theme-emerald-500)',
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
                Bank Account List
              </h1>
              <div style={{ 
                color: 'var(--theme-text-tertiary)', 
                fontSize: '14px',
                display: 'flex',
                gap: '8px'
              }}>
                <span>Dashboard</span>
                <span>•</span>
                <span>Bank Account</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/bank-account/bank-account-list/add-bank-account')}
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
              Add Bank Account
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
                value={"All Company"}
                style={{ width: 200 }}
                className="theme-input"
              >
              </Select>

              <Select
                value={accountTypeFilter}
                onChange={setAccountTypeFilter}
                style={{ width: 180 }}
                className="theme-input"
              >
                <Option value="all">All Types</Option>
                <Option value="company">Company Account</Option>
                <Option value="personal">Personal Account</Option>
                <Option value="default">Default Account</Option>
              </Select>

              <Search
                placeholder="Search account name..."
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
    storageKey="bank-account-list-columns"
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
              dataSource={bankAccounts}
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

export default BankAccountList;