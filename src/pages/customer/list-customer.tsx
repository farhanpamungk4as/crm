// pages/Customer/CustomerList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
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
   ClearOutlined,
  UserOutlined,
  TeamOutlined,
  EnvironmentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  IdcardOutlined,
  FileTextOutlined,
  ShopOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchCustomers, deleteCustomer } from '../../store/slices/customerSlice';
import { useNavigate } from 'react-router-dom';
import type { Customer } from '../../types/customer';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'customer', title: 'Customer', visible: true, isDefault: true },
  { key: 'type', title: 'Type', visible: true, isDefault: true },
  { key: 'channel', title: 'Channel', visible: true, isDefault: true },
  { key: 'territory', title: 'Territory', visible: true, isDefault: true },
  { key: 'group', title: 'Group', visible: true, isDefault: true },
  { key: 'pkp', title: 'PKP', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'address_name', title: 'Address', visible: false, isDefault: false },
  { key: 'nik', title: 'NIK', visible: false, isDefault: false },
  { key: 'npwp', title: 'NPWP', visible: false, isDefault: false },
  { key: 'npwp_name', title: 'NPWP Name', visible: false, isDefault: false },
  { key: 'store_owner', title: 'Store Owner', visible: false, isDefault: false },
  { key: 'branch_code', title: 'Branch Code', visible: false, isDefault: false },
  { key: 'payment_terms', title: 'Payment Terms', visible: false, isDefault: false },
  { key: 'location', title: 'Location', visible: false, isDefault: false },
  { key: 'allow_payment_collector', title: 'Payment to Collector', visible: false, isDefault: false },
  { key: 'allow_return', title: 'Allow Return', visible: false, isDefault: false },
  { key: 'need_invoice_exchange', title: 'Invoice Exchange', visible: false, isDefault: false },
  { key: 'allow_order_without_pjp', title: 'Order w/o PJP', visible: false, isDefault: false },
  { key: 'is_pending_goods_receipt', title: 'Pending Goods', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'updated_at', title: 'Updated At', visible: false, isDefault: false },
];

const CustomerList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { customers, loading, error, pagination } = useAppSelector((state: any) => state.customer);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('all');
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
      dispatch(fetchCustomers(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/customer/customer-list');
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchCustomers({ page: currentPage, limit: pageSize }));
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

  // Handle pagination change
  const handleTableChange = (page: number, newPageSize: number) => {
    setCurrentPage(page);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setCurrentPage(1); // Reset to first page when page size changes
    }
  };

  // Handle edit customer
  const handleEdit = (customerName: string) => {
    navigate(`/dashboard/customer/customer-list/${customerName}/edit-customer`);
  };

  // Handle view customer
  const handleView = (customerName: string) => {
    navigate(`/dashboard/customer/customer-list/${customerName}/view`);
  };

  // Handle delete customer
  const handleDelete = async (customerName: string) => {
    try {
      await dispatch(deleteCustomer(customerName)).unwrap();
      message.success(`Customer ${customerName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Customer Deleted Successfully',
        message: `Customer "${customerName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete customer data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Render status badge
  const renderStatus = (isFrozen: number, isBlocked: number, disabled: number) => {
    if (isBlocked === 1) {
      return (
        <Tag
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            color: 'var(--theme-red-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
          }}
        >
          Blocked
        </Tag>
      );
    }
    if (isFrozen === 1) {
      return (
        <Tag
          style={{
            background: 'rgba(245, 158, 11, 0.1)',
            color: 'var(--theme-amber-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
          }}
        >
          Frozen
        </Tag>
      );
    }
    if (disabled === 1) {
      return (
        <Tag
          style={{
            background: 'rgba(107, 114, 128, 0.1)',
            color: 'var(--theme-gray-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
          }}
        >
          Disabled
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
          padding: '4px 12px',
        }}
      >
        Active
      </Tag>
    );
  };

  // All columns definition
const allColumns = [
  {
    title: 'Customer',
    key: 'customer',
    width: '25%',
    render: (text: string, record: Customer) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            color: '#fff',
            fontWeight: 600,
          }}
        >
          {record.customer.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.customer}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '13px',
            }}
          >
            {record.name}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Type',
    dataIndex: 'customer_type',
    key: 'type',
    width: '12%',
    render: (text: string) => (
      <Tag
        style={{
          background: text === 'Company' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(6, 182, 212, 0.1)',
          color: text === 'Company' ? 'var(--theme-blue-500)' : 'var(--theme-cyan-500)',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 12px',
        }}
      >
        {text}
      </Tag>
    ),
  },
  {
    title: 'Channel',
    dataIndex: 'customer_main_channel',
    key: 'channel',
    width: '15%',
    render: (text: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <ShopOutlined style={{ color: 'var(--theme-green-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>{text}</span>
      </div>
    ),
  },
  {
    title: 'Territory',
    dataIndex: 'territory_ref',
    key: 'territory',
    width: '12%',
    render: (text: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <EnvironmentOutlined style={{ color: 'var(--theme-orange-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>{text}</span>
      </div>
    ),
  },
  {
    title: 'Group',
    dataIndex: 'customer_group_ref',
    key: 'group',
    width: '13%',
    render: (text: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <TeamOutlined style={{ color: 'var(--theme-purple-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>{text}</span>
      </div>
    ),
  },
  {
    title: 'PKP',
    dataIndex: 'customer_pkp',
    key: 'pkp',
    width: '8%',
    render: (value: number) => (
      <Tag
        icon={value ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: value ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 12px',
        }}
      >
        {value ? 'Yes' : 'No'}
      </Tag>
    ),
  },
  {
    title: 'Status',
    key: 'status',
    width: '10%',
    render: (_: any, record: Customer) =>
      renderStatus(record.is_frozen, record.is_blocked, record.disabled),
  },
  
  // Additional columns
  {
    title: 'Address',
    dataIndex: 'address_name',
    key: 'address_name',
    width: '20%',
    ellipsis: true,
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'NIK',
    dataIndex: 'nik',
    key: 'nik',
    width: '15%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'NPWP',
    dataIndex: 'npwp',
    key: 'npwp',
    width: '18%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'NPWP Name',
    dataIndex: 'npwp_name',
    key: 'npwp_name',
    width: '18%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Store Owner',
    dataIndex: 'store_owner',
    key: 'store_owner',
    width: '15%',
    render: (text: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <UserOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {text || '-'}
        </span>
      </div>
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
    title: 'Payment Terms',
    dataIndex: 'default_payment_terms_template',
    key: 'payment_terms',
    width: '18%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>
        {text || '-'}
      </span>
    ),
  },
  {
    title: 'Location',
    key: 'location',
    width: '18%',
    render: (_: any, record: Customer) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <EnvironmentOutlined style={{ color: 'var(--theme-red-500)' }} />
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px', fontFamily: 'monospace' }}>
          {record.latitude && record.longitude 
            ? `${record.latitude}, ${record.longitude}`
            : '-'}
        </span>
      </div>
    ),
  },
  {
    title: 'Payment to Collector',
    dataIndex: 'allow_payment_to_collector',
    key: 'allow_payment_collector',
    width: '15%',
    render: (value: number) => (
      <Tag
        icon={value ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: value ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {value ? 'Allowed' : 'Not Allowed'}
      </Tag>
    ),
  },
  {
    title: 'Allow Return',
    dataIndex: 'allow_return_on_customer',
    key: 'allow_return',
    width: '12%',
    render: (value: number) => (
      <Tag
        icon={value ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: value ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {value ? 'Yes' : 'No'}
      </Tag>
    ),
  },
  {
    title: 'Invoice Exchange',
    dataIndex: 'need_invoice_exchange',
    key: 'need_invoice_exchange',
    width: '15%',
    render: (value: number) => (
      <Tag
        icon={value ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: value ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {value ? 'Required' : 'Not Required'}
      </Tag>
    ),
  },
  {
    title: 'Order w/o PJP',
    dataIndex: 'allow_order_without_pjp',
    key: 'allow_order_without_pjp',
    width: '13%',
    render: (value: number) => (
      <Tag
        icon={value ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: value ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {value ? 'Allowed' : 'Not Allowed'}
      </Tag>
    ),
  },
  {
    title: 'Pending Goods',
    dataIndex: 'is_pending_goods_receipt',
    key: 'is_pending_goods_receipt',
    width: '13%',
    render: (value: number) => (
      <Tag
        style={{
          background: value ? 'rgba(245, 158, 11, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value ? 'var(--theme-amber-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {value ? 'Pending' : 'Clear'}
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
    render: (_: any, record: Customer) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Customer',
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                }}
              ></div>
              <h1
                style={{
                  color: 'var(--theme-text-primary)',
                  fontSize: '32px',
                  fontWeight: 600,
                  margin: '16px 0 8px 0',
                }}
              >
                Customer List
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
                <span>Customer</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/customer/customer-list/add-customer')}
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
              Add Customer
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
              <Select
                value={statusFilter}
                onChange={(value) => setStatusFilter(value)}
                style={{ width: 180 }}
                className="theme-input"
              >
                <Option value="all">All Status</Option>
                <Option value="active">Active</Option>
                <Option value="frozen">Frozen</Option>
                <Option value="blocked">Blocked</Option>
                <Option value="disabled">Disabled</Option>
              </Select>

              <Search
                placeholder="Search customer name..."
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
    storageKey="customer-list-columns"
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
              dataSource={customers}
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

export default CustomerList;