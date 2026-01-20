import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Badge } from 'antd';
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
  ClearOutlined,
  AppstoreOutlined,
  TagsOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  InboxOutlined,
  BarcodeOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { deleteItem, fetchItems } from '../../store/slices/itemSlice';
import { useNavigate } from 'react-router-dom';
import type { Item } from '../../types/item';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'item', title: 'Item', visible: true, isDefault: true },
  { key: 'group', title: 'Group', visible: true, isDefault: true },
  { key: 'brand', title: 'Brand', visible: true, isDefault: true },
  { key: 'uom', title: 'UOM', visible: true, isDefault: true },
  { key: 'weight', title: 'Weight', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'item_code', title: 'Item Code', visible: false, isDefault: false },
  { key: 'description', title: 'Description', visible: false, isDefault: false },
  { key: 'standard_rate', title: 'Standard Rate', visible: false, isDefault: false },
  { key: 'weight_uom', title: 'Weight UOM', visible: false, isDefault: false },
  { key: 'is_stock_item', title: 'Stock Item', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const ItemList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { items, loading, error, pagination } = useAppSelector((state) => state.item);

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
      dispatch(fetchItems(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/item/item-list', {replace: true});
      window.location.reload();
    }
  };


  // Initial fetch
  useEffect(() => {
    dispatch(fetchItems({ page: currentPage, limit: pageSize }));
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

  // Filter by status (client-side)


  // Handle edit item
  const handleEdit = (itemName: string) => {
    navigate(`/dashboard/item/item-list/${itemName}/edit-item`);
  };

  // Handle view item
  const handleView = (itemName: string) => {
    navigate(`/dashboard/item/item-list/${itemName}/view`);
  };

  // Handle delete item
  const handleDelete = async (itemName: string) => {
    try {
      await dispatch(deleteItem(itemName)).unwrap();
      message.success(`item ${itemName} deleted successfully`);
  
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'item Delete Successfully',
        message: `item "${itemName}" has been delete successfully.`,
      });
  
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
      
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to delete item data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
    }
  };

  // Render status badge
  const renderStatus = (disabled: number, deletedAt: string | null) => {
    let color, text;
    if (deletedAt) {
      color = 'rgba(239, 68, 68, 0.1)';
      text = 'Inactive';
    } else if (disabled === 1) {
      color = 'rgba(234, 179, 8, 0.15)';
      text = 'Disabled';
    } else {
      color = 'rgba(16, 185, 129, 0.1)';
      text = 'Active';
    }

    return (
      <Tag
        style={{
          background: color,
          color:
            text === 'Active'
              ? 'var(--theme-emerald-500)'
              : text === 'Disabled'
              ? 'var(--theme-amber-500)'
              : 'var(--theme-red-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {text}
      </Tag>
    );
  };

  // All columns definition
const allColumns = [
  {
    title: 'Item',
    key: 'item',
    width: '25%',
    render: (text: string, record: Item) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            color: '#fff',
            fontWeight: 600,
          }}
        >
          {record.item_name?.substring(0, 2).toUpperCase() || 'NA'}
        </div>
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.item_name || 'N/A'}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '13px',
            }}
          >
            {record.item_code || '-'}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Group',
    dataIndex: 'item_group',
    key: 'group',
    width: '15%',
    render: (text: string | null) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <AppstoreOutlined style={{ color: 'var(--theme-purple-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
      </div>
    ),
  },
  {
    title: 'Brand',
    dataIndex: 'brand',
    key: 'brand',
    width: '15%',
    render: (text: string | null) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <TagsOutlined style={{ color: 'var(--theme-orange-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
      </div>
    ),
  },
  {
    title: 'UOM',
    dataIndex: 'stock_uom',
    key: 'uom',
    width: '10%',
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
        {text}
      </Tag>
    ),
  },
  {
    title: 'Weight',
    key: 'weight',
    width: '15%',
    render: (_: any, record: Item) =>
      record.weight_per_unit ?? 0 > 0 ? (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {record.weight_per_unit} {record.weight_uom || ''}
        </span>
      ) : (
        <span style={{ color: 'var(--theme-text-tertiary)' }}>-</span>
      ),
  },
  {
    title: 'Status',
    key: 'status',
    width: '10%',
    render: (_: any, record: Item) => renderStatus(record.disabled, record.deleted_at ?? null),
  },
  
  // Additional columns
  {
    title: 'Item Code',
    dataIndex: 'item_code',
    key: 'item_code',
    width: '15%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {text || '-'}
      </span>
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
    title: 'Standard Rate',
    dataIndex: 'standard_rate',
    key: 'standard_rate',
    width: '15%',
    render: (rate: number) => (
      <Tag
        style={{
          background: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--theme-emerald-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {rate ? `Rp ${rate.toLocaleString()}` : '-'}
      </Tag>
    ),
  },
  {
    title: 'Weight UOM',
    dataIndex: 'weight_uom',
    key: 'weight_uom',
    width: '12%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
    ),
  },
  {
    title: 'Stock Item',
    dataIndex: 'is_stock_item',
    key: 'is_stock_item',
    width: '12%',
    render: (isStock: number) => (
      <Tag
        icon={isStock === 1 ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: isStock === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: isStock === 1 ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {isStock === 1 ? 'Yes' : 'No'}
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
    render: (_: any, record: Item) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Item',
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
          onClick: () => handleDelete(record.item_name),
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
                Item List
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
                <span>Item</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/item/item-list/add-item')}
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
              Add Item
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
                value={"Filter"}
                onChange={setStatusFilter}
                style={{ width: 180 }}
                className="theme-input"
              >
              </Select>

              <Search
                placeholder="Search item name..."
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
    storageKey="item-list-columns"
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
              dataSource={items}  
              loading={loading}
              rowKey={(record) => record.item_code || record.name || record.item_name}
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

export default ItemList;