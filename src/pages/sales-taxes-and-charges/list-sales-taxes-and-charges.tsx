// pages/SalesTaxesAndCharges/SalesTaxesAndChargesList.tsx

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
  PercentageOutlined,
  CheckCircleOutlined,
  StopOutlined,
  ClearOutlined,
  BankOutlined,
  FileTextOutlined,
  NumberOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchSalesTaxesAndCharges,
  deleteSalesTaxesAndCharges,
} from '../../store/slices/salesTaxesAndChargesSlice';
import { useNavigate } from 'react-router-dom';
import type { SalesTaxesAndCharges } from '../../types/salesTaxesAndCharges';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'tax_name', title: 'Tax Name', visible: true, isDefault: true },
  { key: 'company', title: 'Company', visible: true, isDefault: true },
  { key: 'rate', title: 'Rate', visible: true, isDefault: true },
  { key: 'default', title: 'Default', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'name', title: 'Name (ID)', visible: false, isDefault: false },
  { key: 'company_abbreviation', title: 'Company Abbr.', visible: false, isDefault: false },
  { key: 'description', title: 'Description', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const SalesTaxesAndChargesList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { salesTaxesAndCharges, loading, error, pagination } = useAppSelector(
    (state) => state.salesTaxesAndCharges
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [companyFilter, setCompanyFilter] = useState<string>('');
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
    debounce(
      (params: { page: number; limit: number; name?: string; company?: string }) => {
        dispatch(fetchSalesTaxesAndCharges(params));
      },
      500
    ),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list', {replace: true});
      window.location.reload();
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchSalesTaxesAndCharges({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: { page: number; limit: number; name?: string; company?: string } = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (companyFilter) {
      params.company = companyFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, companyFilter, debouncedFetch]);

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

  // Handle edit sales taxes and charges
  const handleEdit = (name: string) => {
    navigate(
      `/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list/${encodeURI(name)}/edit-sales-taxes-and-charges`
    );
  };

  // Handle view sales taxes and charges
  const handleView = (name: string) => {
    navigate(`/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list/${name}/view`);
  };

  // Handle delete sales taxes and charges
  const handleDelete = async (name: string) => {
    try {
      await dispatch(deleteSalesTaxesAndCharges(encodeURI(name))).unwrap();
      message.success(`Sales Taxes and Charges ${name} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Sales Taxes and Charges Deleted Successfully',
        message: `Sales Taxes and Charges "${name}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete sales taxes and charges data.',
        error:
          backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique companies for filter
  const uniqueCompanies = Array.from(
    new Set(salesTaxesAndCharges.map((stac) => stac.company))
  )
    .filter(Boolean)
    .sort();

  // Filter data based on status filter
  const filteredData = salesTaxesAndCharges.filter((item) => {
    if (statusFilter === 'enabled') return item.disable === 0;
    if (statusFilter === 'disabled') return item.disable === 1;
    if (statusFilter === 'default') return item.default === 1;
    return true;
  });

  // All columns definition
const allColumns = [
  {
    title: 'Tax Name',
    key: 'tax_name',
    width: '25%',
    render: (text: string, record: SalesTaxesAndCharges) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            color: '#fff',
            fontWeight: 600,
          }}
        >
          <PercentageOutlined />
        </div>
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.title}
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
    title: 'Company',
    key: 'company',
    width: '20%',
    render: (text: string, record: SalesTaxesAndCharges) => (
      <div>
        <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
          {record.company}
        </div>
        <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
          {record.company_abbreviation}
        </div>
      </div>
    ),
  },
  {
    title: 'Rate',
    dataIndex: 'rate',
    key: 'rate',
    width: '12%',
    render: (rate: number) => (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <Tag
          style={{
            background: 'rgba(6, 182, 212, 0.1)',
            color: 'var(--theme-cyan-500)',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 600,
            padding: '4px 12px',
            fontSize: '14px',
          }}
        >
          {rate}%
        </Tag>
      </div>
    ),
  },
  {
    title: 'Default',
    dataIndex: 'default',
    key: 'default',
    width: '10%',
    render: (isDefault: number) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {isDefault === 1 ? (
          <CheckCircleOutlined
            style={{ color: 'var(--theme-emerald-500)', fontSize: '18px' }}
          />
        ) : (
          <span style={{ color: 'var(--theme-text-tertiary)' }}>-</span>
        )}
      </div>
    ),
  },
  {
    title: 'Status',
    dataIndex: 'disable',
    key: 'status',
    width: '12%',
    render: (disable: number) => {
      const isEnabled = disable === 0;
      return (
        <Tag
          icon={isEnabled ? <CheckCircleOutlined /> : <StopOutlined />}
          style={{
            background: isEnabled
              ? 'rgba(16, 185, 129, 0.1)'
              : 'rgba(239, 68, 68, 0.1)',
            color: isEnabled ? 'var(--theme-emerald-500)' : 'var(--theme-red-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            width: 'fit-content',
          }}
        >
          {isEnabled ? 'Enabled' : 'Disabled'}
        </Tag>
      );
    },
  },
  
  // Additional columns
  {
    title: 'Name (ID)',
    dataIndex: 'name',
    key: 'name',
    width: '20%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace', fontSize: '13px' }}>
        {text}
      </span>
    ),
  },
  {
    title: 'Company Abbr.',
    dataIndex: 'company_abbreviation',
    key: 'company_abbreviation',
    width: '15%',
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
        {text}
      </Tag>
    ),
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
    width: '25%',
    ellipsis: true,
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
        {text || '-'}
      </span>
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
    width: '10%',
    fixed: 'right' as const,
    render: (_: any, record: SalesTaxesAndCharges) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Tax',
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
              <h1
                style={{
                  color: 'var(--theme-text-primary)',
                  fontSize: '32px',
                  fontWeight: 600,
                  margin: '16px 0 8px 0',
                }}
              >
                Sales Taxes and Charges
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
                <span>Sales Taxes</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() =>
                navigate(
                  '/dashboard/sales-taxes-and-charges/sales-taxes-and-charges-list/add-sales-taxes-and-charges'
                )
              }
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
              Add Tax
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
                placeholder="Company"
                value={companyFilter || undefined}
                onChange={(value) => {
                  setCompanyFilter(value);
                  setCurrentPage(1);
                }}
                style={{ width: 200 }}
                className="theme-input"
                allowClear
              >
                {uniqueCompanies.map((company) => (
                  <Option key={company} value={company}>
                    {company}
                  </Option>
                ))}
              </Select>

              <Select
                placeholder="Status"
                value={statusFilter}
                onChange={(value) => {
                  setStatusFilter(value);
                  setCurrentPage(1);
                }}
                style={{ width: 150 }}
                className="theme-input"
              >
                <Option value="all">All</Option>
                <Option value="enabled">Enabled</Option>
                <Option value="disabled">Disabled</Option>
                <Option value="default">Default</Option>
              </Select>

              <Search
                placeholder="Search tax name..."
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
    storageKey="sales-taxes-and-charges-list-columns"
    maxHeight={320}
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

            {/* Table */}
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              columns={visibleColumns}
              dataSource={filteredData}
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

export default SalesTaxesAndChargesList;