import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Badge } from 'antd';
import { SearchOutlined, ColumnHeightOutlined, FilterOutlined, DownloadOutlined, SettingOutlined, MoreOutlined, PlusOutlined, EditOutlined, EyeOutlined, DeleteOutlined, ClearOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchBranches, deleteBranch } from '../../store/slices/branchSlice';
import { useNavigate } from 'react-router-dom';
import type { Branch } from '../../types/branch';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

// Interface untuk fetch params
export interface FetchBranchParams {
  page?: number;
  limit?: number;
  name?: string;
  regional?: string;
  status?: string;
}

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'branch', title: 'Branch', visible: true, isDefault: true },
  { key: 'regional', title: 'Regional', visible: true, isDefault: true },
  { key: 'contact', title: 'Contact', visible: true, isDefault: true },
  { key: 'warehouses', title: 'Warehouses', visible: true, isDefault: true },
  { key: 'pharmacist', title: 'Pharmacist', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'code', title: 'Branch Code', visible: false, isDefault: false },
  { key: 'address', title: 'Address', visible: false, isDefault: false },
  { key: 'email', title: 'Email', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const BranchList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { branches, loading, error, pagination } = useAppSelector((state) => state.branch);
  
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [regionalFilter, setRegionalFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState<FetchBranchParams>({
    page: 1,
    limit: 10,
    name: '',
    regional: '',
    status: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchBranchParams>({ ...filters });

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

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/branch/branch-list');
    }
  };

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce((params: FetchBranchParams) => {
      dispatch(fetchBranches(params));
    }, 500),
    [dispatch]
  );

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
    setColumnConfig(newConfig);
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchBranches({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchBranchParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (regionalFilter) {
      params.regional = regionalFilter;
    }

    if (statusFilter) {
      params.status = statusFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, regionalFilter, statusFilter, debouncedFetch]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setFilters(prev => ({ ...prev, name: value }));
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
      name: searchText,
      regional: regionalFilter,
      status: statusFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchBranchParams, value: any) => {
    setTempFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setRegionalFilter(tempFilters.regional || '');
    setStatusFilter(tempFilters.status || '');

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);
    
    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchBranchParams = {
      page: 1,
      limit: pageSize,
      name: '',
      regional: '',
      status: '',
    };
    
    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setRegionalFilter('');
    setStatusFilter('');
    setCurrentPage(1);
    setFilterPopoverVisible(false);
    
    message.info('Filters reset successfully');
  };

  // Count active filters (exclude page & limit)
  const activeFiltersCount = Object.entries(filters)
    .filter(([key, value]) => 
      key !== 'page' && 
      key !== 'limit' && 
      value !== '' && 
      value !== null && 
      value !== undefined
    ).length;

  // Handle edit branch
  const handleEdit = (branchName: string) => {
    navigate(`/dashboard/branch/branch-list/${branchName}/edit-branch`);
  };

  // Handle view branch
  const handleView = (branchName: string) => {
    navigate(`/dashboard/branch/branch-list/${branchName}/view`);
  };

  // Handle delete branch
  const handleDelete = async (branchName: string) => {
    try {
      await dispatch(deleteBranch(branchName)).unwrap();
      message.success(`Branch ${branchName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Branch Delete Successfully',
        message: `Branch "${branchName}" has been delete successfully.`,
      });

    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
      
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to delete branch data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
    }
  };

  // Get unique regionals for filter
  const uniqueRegionals = useMemo(() => {
    const regionals = branches.map((branch: Branch) => branch.regional).filter(Boolean);
    return Array.from(new Set(regionals));
  }, [branches]);

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'regional',
      label: 'Regional',
      component: (
        <Select
          placeholder="All regionals"
          style={{ width: '100%' }}
          value={tempFilters.regional || undefined}
          onChange={(value) => handleTempFilterChange('regional', value)}
          allowClear
          showSearch
          filterOption={(input, option) =>
            (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueRegionals.map((regional: string) => (
            <Option key={regional} value={regional}>
              {regional}
            </Option>
          ))}
        </Select>
      ),
      helpText: 'Filter by regional area',
    },
    {
      key: 'status',
      label: 'Status',
      component: (
        <Select
          placeholder="All statuses"
          style={{ width: '100%' }}
          value={tempFilters.status || undefined}
          onChange={(value) => handleTempFilterChange('status', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="active">Active</Option>
          <Option value="inactive">Inactive</Option>
        </Select>
      ),
      helpText: 'Filter by branch status',
    },
  ];

  // Render status badge based on deleted_at
  const renderStatus = (deletedAt: string | null) => {
    const isActive = !deletedAt;
    return (
      <Tag 
        style={{
          background: isActive 
            ? 'rgba(16, 185, 129, 0.1)' 
            : 'rgba(239, 68, 68, 0.1)',
          color: isActive 
            ? 'var(--theme-emerald-500)' 
            : 'var(--theme-red-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px'
        }}
      >
        {isActive ? 'Active' : 'Inactive'}
      </Tag>
    );
  };

  // Render warehouse info
  const renderWarehouseInfo = (branch: Branch) => {
    const warehouses = [
      branch.assembly_warehouse,
      branch.in_transit_warehouse,
      branch.standard_warehouse
    ].filter(Boolean);

    if (warehouses.length === 0) {
      return <span style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px' }}>No warehouse</span>;
    }

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ 
          width: '100px', 
          height: '6px', 
          background: 'var(--theme-emerald-500)', 
          borderRadius: '3px'
        }} />
        <span style={{ color: 'var(--theme-emerald-500)', fontSize: '12px' }}>
          {warehouses.length} warehouse{warehouses.length > 1 ? 's' : ''}
        </span>
      </div>
    );
  };

  // All columns definition
  const allColumns = [
    {
      title: 'Branch',
      key: 'branch',
      width: '25%',
      render: (text: string, record: Branch) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            width: '48px', 
            height: '48px', 
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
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
            <div style={{ 
              color: 'var(--theme-text-tertiary)', 
              fontSize: '13px' 
            }}>
              {record.code}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Regional',
      dataIndex: 'regional',
      key: 'regional',
      width: '15%',
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>{text}</span>
      ),
    },
    {
      title: 'Contact',
      dataIndex: 'phone',
      key: 'contact',
      width: '15%',
      render: (phone: string | null) => (
        <div style={{ color: 'var(--theme-text-primary)' }}>
          {phone || '-'}
        </div>
      ),
    },
    {
      title: 'Warehouses',
      key: 'warehouses',
      width: '15%',
      render: (_: any, record: Branch) => renderWarehouseInfo(record),
    },
    {
      title: 'Pharmacist',
      dataIndex: 'pharmacist_name',
      key: 'pharmacist',
      width: '15%',
      render: (text: string | null) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'deleted_at',
      key: 'status',
      width: '10%',
      render: (deletedAt: string | null) => renderStatus(deletedAt),
    },
    
    // Additional columns
    {
      title: 'Branch Code',
      dataIndex: 'code',
      key: 'code',
      width: '15%',
      render: (code: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {code}
        </span>
      ),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      width: '25%',
      render: (address: string) => (
        <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
          {address || '-'}
        </span>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: '18%',
      render: (email: string) => (
        <span style={{ color: 'var(--theme-text-secondary)' }}>
          {email || '-'}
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
      render: (_: any, record: Branch) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleView(record.name),
          },
          {
            key: 'edit',
            label: 'Edit Branch',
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
              <h1 style={{ 
                color: 'var(--theme-text-primary)', 
                fontSize: '32px',
                fontWeight: 600,
                margin: '16px 0 8px 0'
              }}>
                Branch List
              </h1>
              <div style={{ 
                color: 'var(--theme-text-tertiary)', 
                fontSize: '14px',
                display: 'flex',
                gap: '8px'
              }}>
                <span>Dashboard</span>
                <span>•</span>
                <span>Branch</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button 
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/branch/branch-list/add-branch')}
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
              Add Branch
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
              <Search
                placeholder="Search branch name..."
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
                storageKey="branch-list-columns"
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
              <div style={{ 
                marginBottom: '16px', 
                padding: '12px 16px', 
                background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)', 
                border: '1px solid #BBF7D0',
                borderRadius: '8px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                alignItems: 'center',
              }}>
                <span style={{ color: '#166534', fontWeight: 600, marginRight: '4px' }}>
                  🎯 Active Filters:
                </span>
                {filters.name && (
                  <Tag 
                    closable 
                    onClose={() => {
                      setFilters(prev => ({ ...prev, name: '' }));
                      setSearchText('');
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Name: {filters.name}
                  </Tag>
                )}
                {filters.regional && (
                  <Tag 
                    closable 
                    onClose={() => {
                      setFilters(prev => ({ ...prev, regional: '' }));
                      setRegionalFilter('');
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Regional: {filters.regional}
                  </Tag>
                )}
                {filters.status && (
                  <Tag 
                    closable 
                    onClose={() => {
                      setFilters(prev => ({ ...prev, status: '' }));
                      setStatusFilter('');
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Status: {filters.status}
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
              dataSource={branches}
              loading={loading}
              rowKey="code"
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

export default BranchList;