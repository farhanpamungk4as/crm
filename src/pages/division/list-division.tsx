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
  CheckCircleOutlined,
  CloseCircleOutlined,
  BankOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchDivisions, deleteDivision } from '../../store/slices/divisionsSlice';
import { useNavigate } from 'react-router-dom';
import type { Division, FetchDivisionsParams } from '../../types/division';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import FilterPopover, { type FilterCondition, type FilterFieldOption } from '../../components/filterfrappe';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'division', title: 'Division', visible: true, isDefault: true },
  { key: 'company_name', title: 'Company', visible: true, isDefault: true },
  { key: 'division_name', title: 'Division Name', visible: true, isDefault: true },
  { key: 'integration', title: 'Integration', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  { key: 'division_code', title: 'Division Code', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

// 🔹 Filter field options
const FILTER_FIELDS: FilterFieldOption[] = [
  {
    key: 'sub_channel',
    label: 'Sub Channel',
    type: 'text',
    operators: ['equals'],
  },
  {
    key: 'parent_division',
    label: 'Parent Division',
    type: 'text',
    operators: ['equals'],
  },
];

const DivisionList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { divisions, loading, error, pagination } = useAppSelector((state) => state.division);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);
  
  // 🔹 Filter states
  const [filterVisible, setFilterVisible] = useState(false);
  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>([]);
  const [activeFilters, setActiveFilters] = useState<FetchDivisionsParams>({});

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
    debounce((params: FetchDivisionsParams) => {
      console.log('🚀 DivisionList - Fetching with params:', params); // ✅ DEBUG
      dispatch(fetchDivisions(params));
    }, 500),
    [dispatch]
  );

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
    setColumnConfig(newConfig);
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/division/division-list');
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchDivisions({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchDivisionsParams = {
      page: currentPage,
      limit: pageSize,
      ...activeFilters, // 🔹 Include active filters
    };

    if (searchText) {
      params.name = searchText;
    }

    console.log('🔍 DivisionList - useEffect params:', params); // ✅ DEBUG

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, activeFilters, debouncedFetch]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handleTableChange = (page: number, newPageSize: number) => {
    setCurrentPage(page);
    if (newPageSize !== pageSize) {
      setPageSize(newPageSize);
      setCurrentPage(1);
    }
  };

  // 🔹 Handle filter apply
  const handleFilterApply = (conditions: FilterCondition[]) => {
    console.log('🔍 DivisionList - Filter conditions applied:', conditions); // ✅ DEBUG
    
    setFilterConditions(conditions);
    
    const filters: FetchDivisionsParams = {};
    
    conditions.forEach((condition) => {
      if (condition.field === 'sub_channel' && condition.value) {
        filters.sub_channel = condition.value;
      }
      if (condition.field === 'parent_division' && condition.value) {
        filters.parent_division = condition.value;
      }
    });
    
    console.log('🔍 DivisionList - Converted to filters:', filters); // ✅ DEBUG
    
    setActiveFilters(filters);
    setCurrentPage(1);
  };

  // 🔹 Handle filter reset
  const handleFilterReset = () => {
    console.log('🔄 DivisionList - Resetting filters'); // ✅ DEBUG
    setFilterConditions([]);
    setActiveFilters({});
    setCurrentPage(1);
  };

  // 🔹 Count active filters
  const activeFiltersCount = Object.keys(activeFilters).length;

  const handleEdit = (divisionName: string) => {
    navigate(`/dashboard/division/division-list/${divisionName}/edit-division`);
  };

  const handleView = (divisionName: string) => {
    navigate(`/dashboard/division/division-list/${divisionName}/view`);
  };

  const handleDelete = async (divisionName: string) => {
    try {
      await dispatch(deleteDivision(divisionName)).unwrap();
      message.success(`division ${divisionName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Division Deleted Successfully',
        message: `Division "${divisionName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
      
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete division data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  const renderStatus = (deletedAt: string | null) => {
    const isActive = !deletedAt;
    return (
      <Tag
        style={{
          background: isActive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          color: isActive ? 'var(--theme-emerald-500)' : 'var(--theme-red-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {isActive ? 'Active' : 'Inactive'}
      </Tag>
    );
  };

  const allColumns = [
    {
      title: 'Division',
      key: 'division',
      width: '25%',
      render: (text: string, record: Division) => (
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
            {record.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div
              style={{
                color: 'var(--theme-text-primary)',
                fontWeight: 500,
                marginBottom: '2px',
              }}
            >
              {record.name}
            </div>
            <div
              style={{
                color: 'var(--theme-text-tertiary)',
                fontSize: '13px',
              }}
            >
              {record.division_code}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Company',
      dataIndex: 'company_name',
      key: 'company_name',
      width: '20%',
      render: (text: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <BankOutlined style={{ color: 'var(--theme-blue-500)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>{text}</span>
        </div>
      ),
    },
    {
      title: 'Division Name',
      dataIndex: 'division_name',
      key: 'division_name',
      width: '20%',
      render: (text: string | null) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
      ),
    },
    {
      title: 'Integration',
      dataIndex: 'enable_integration',
      key: 'integration',
      width: '15%',
      render: (value: number) => (
        <Tag
          style={{
            background: value ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            color: value ? 'var(--theme-emerald-500)' : 'var(--theme-red-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
          icon={value ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        >
          {value ? 'Enabled' : 'Disabled'}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'deleted_at',
      key: 'status',
      width: '10%',
      render: (deletedAt: string | null) => renderStatus(deletedAt),
    },
    {
      title: 'Division Code',
      dataIndex: 'division_code',
      key: 'division_code',
      width: '15%',
      render: (code: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {code}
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
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      fixed: 'right' as const,
      render: (_: any, record: Division) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleView(record.name),
          },
          {
            key: 'edit',
            label: 'Edit Division',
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

  const visibleColumns = useMemo(() => {
    const visibleKeys = columnConfig
      .filter((col) => col.visible)
      .map((col) => col.key);
    
    const filtered = allColumns.filter((col) => visibleKeys.includes(col.key as string));
    
    const actionColumn = filtered.find((col) => col.key === 'action');
    const otherColumns = filtered.filter((col) => col.key !== 'action');
    
    return actionColumn ? [...otherColumns, actionColumn] : otherColumns;
  }, [columnConfig]);

  return (
    <div className="flex h-screen theme-bg-primary">
      <Sidebar />

      <div className="flex-1 overflow-auto flex flex-col">
        <Navbar />

        <div
          style={{
            flex: 1,
            padding: '24px',
            background: 'var(--theme-bg-primary)',
          }}
        >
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
                Division List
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
                <span>Division</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/division/division-list/add-division')}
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
              Add Division
            </Button>
          </div>

          <div
            style={{
              background: 'var(--theme-bg-card)',
              border: '1px solid var(--theme-border-primary)',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: 'var(--theme-shadow-sm)',
            }}
          >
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
                placeholder="Search division name..."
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
                storageKey="division-list-columns"
                maxHeight={320}
              />

              {/* 🔹 Filter Popover */}
              <FilterPopover
                fields={FILTER_FIELDS}
                visible={filterVisible}
                onVisibleChange={setFilterVisible}
                onApply={handleFilterApply}
                onReset={handleFilterReset}
                activeFiltersCount={activeFiltersCount}
                initialConditions={filterConditions}
                width={680}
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

            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              columns={visibleColumns}
              dataSource={divisions}
              loading={loading}
              rowKey="division_code"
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

export default DivisionList;