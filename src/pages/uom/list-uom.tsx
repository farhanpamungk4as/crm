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
  BoxPlotOutlined,
  ClearOutlined,
  UserOutlined,
  ClockCircleOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchItemUoms, deleteItemUom } from '../../store/slices/uomSlice';
import { useNavigate } from 'react-router-dom';
import type { ItemUom } from '../../types/uom';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'uom_name', title: 'UOM Name', visible: true, isDefault: true },
  { key: 'description', title: 'Description', visible: true, isDefault: true },
  { key: 'created_by', title: 'Created By', visible: true, isDefault: true },
  { key: 'created_at', title: 'Created At', visible: true, isDefault: true },
  { key: 'updated_by', title: 'Updated By', visible: true, isDefault: true },
  { key: 'updated_at', title: 'Updated At', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'must_be_whole_number', title: 'Whole Number', visible: false, isDefault: false },
  { key: 'enabled', title: 'Enabled', visible: false, isDefault: false },
];

const uomList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { itemUoms, loading, error, pagination } = useAppSelector((state) => state.uom);
  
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
      dispatch(fetchItemUoms(params));
    }, 500),
    [dispatch]
  );

  // Initial fetch
  useEffect(() => {
    dispatch(fetchItemUoms({ page: currentPage, limit: pageSize }));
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

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/uom/uom-list');
    }
  };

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

  // Handle edit item UOM
  const handleEdit = (uomName: string) => {
    navigate(`/dashboard/uom/uom-list/${uomName}/edit-uom`);
    console.log('Edit UOM:', uomName);
  };

  // Handle view item UOM
  const handleView = (uomName: string) => {
    navigate(`/dashboard/uom/uom-list/${uomName}/view`);
  };

  // Handle delete item UOM
  const handleDelete =  async (uomName: string) => {
      try {
      await dispatch(deleteItemUom(uomName)).unwrap();
      message.success(`uom ${uomName} deleted successfully`);
  
      setModalConfig({
              isOpen: true,
              type: 'success',
              title: 'uom Delete Successfully',
              message: `uom "${uomName}" has been delete successfully.`,
            });
  
      } catch (err: any) {
        const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
        
              setModalConfig({
                isOpen: true,
                type: 'error',
                title: backendError?.message || 'Update Failed',
                message: 'Failed to delete uom data.',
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

  // Render creator badge
  const renderCreator = (createdBy: string) => {
    const colors: Record<string, { bg: string; color: string }> = {
      'administrator': { bg: 'rgba(239, 68, 68, 0.1)', color: 'var(--theme-red-500)' },
      'system': { bg: 'rgba(59, 130, 246, 0.1)', color: 'var(--theme-blue-500)' },
    };

    const style = colors[createdBy?.toLowerCase()] || { 
      bg: 'rgba(16, 185, 129, 0.1)', 
      color: 'var(--theme-emerald-500)' 
    };

    return (
      <Tag 
        style={{
          background: style.bg,
          color: style.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px'
        }}
      >
        {createdBy}
      </Tag>
    );
  };

  // Get UOM abbreviation for icon
  const getUomAbbreviation = (name: string) => {
    return name.substring(0, 3).toUpperCase();
  };

  // All columns definition
const allColumns = [
  {
    title: 'UOM Name',
    key: 'uom_name',
    width: '20%',
    render: (text: string, record: ItemUom) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ 
          width: '48px', 
          height: '48px', 
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '14px',
          color: '#fff',
          fontWeight: 700
        }}>
          {getUomAbbreviation(record.name)}
        </div>
        <div>
          <div style={{ 
            color: 'var(--theme-text-primary)', 
            fontWeight: 600,
            marginBottom: '2px',
            fontSize: '15px'
          }}>
            {record.name}
          </div>
          <div style={{ 
            color: 'var(--theme-text-tertiary)', 
            fontSize: '12px' 
          }}>
            Unit of Measurement
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
    width: '25%',
    render: (text: string) => (
      <span style={{ 
        color: 'var(--theme-text-primary)',
        fontSize: '14px'
      }}>
        {text}
      </span>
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
    width: '13%',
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
    width: '13%',
    render: (updatedBy: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <UserOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {updatedBy}
        </span>
      </div>
    ),
  },
  {
    title: 'Updated At',
    dataIndex: 'updated_at',
    key: 'updated_at',
    width: '13%',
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
    title: 'Whole Number',
    dataIndex: 'must_be_whole_number',
    key: 'must_be_whole_number',
    width: '13%',
    render: (isWholeNumber: number) => (
      <Tag
        style={{
          background: isWholeNumber === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: isWholeNumber === 1 ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {isWholeNumber === 1 ? 'Required' : 'Optional'}
      </Tag>
    ),
  },
  {
    title: 'Enabled',
    dataIndex: 'enabled',
    key: 'enabled',
    width: '10%',
    render: (enabled: number) => (
      <Tag
        style={{
          background: enabled === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          color: enabled === 1 ? 'var(--theme-emerald-500)' : 'var(--theme-red-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {enabled === 1 ? 'Yes' : 'No'}
      </Tag>
    ),
  },
  
  // Actions column (always last)
  {
    title: 'Actions',
    key: 'action',
    width: '11%',
    fixed: 'right' as const,
    render: (_: any, record: ItemUom) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit UOM',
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
              color: 'var(--theme-amber-500)',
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
                <BoxPlotOutlined style={{ fontSize: '24px', color: 'var(--theme-amber-500)' }} />
              </div>
              <h1 style={{ 
                color: 'var(--theme-text-primary)', 
                fontSize: '32px',
                fontWeight: 600,
                margin: '16px 0 8px 0'
              }}>
                Item UOM List
              </h1>
              <div style={{ 
                color: 'var(--theme-text-tertiary)', 
                fontSize: '14px',
                display: 'flex',
                gap: '8px'
              }}>
                <span>Dashboard</span>
                <span>•</span>
                <span>Item UOM</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/uom/uom-list/add-uom')}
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
              Add Item UOM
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
                style={{ width: 200 }}
                className="theme-input"
              >
                <Option value="all">All Creators</Option>
              </Select>

              <Search
                placeholder="Search UOM name..."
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
    storageKey="uom-list-columns"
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
              dataSource={itemUoms}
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

export default uomList;