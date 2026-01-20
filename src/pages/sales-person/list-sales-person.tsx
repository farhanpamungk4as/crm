// pages/SalesPerson/SalesPersonList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Badge } from 'antd';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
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
  UserOutlined,
  TeamOutlined,
  ClearOutlined,
  BankOutlined,
  CheckCircleOutlined,
  PhoneOutlined,
  MailOutlined,
  IdcardOutlined
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchSalesPersons, deleteSalesPerson } from '../../store/slices/salesPersonSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
// import { fetchDepartments } from '../../store/slices/departmentSlice'; // Pastikan ada slice ini
import { useNavigate } from 'react-router-dom';
import type { SalesPerson } from '../../types/salesPerson';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

// Interface untuk fetch params
export interface FetchSalesPersonParams {
  page?: number;
  limit?: number;
  name?: string;
  branch_code?: string;
  department?: string;
}

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'sales_person', title: 'Sales Person', visible: true, isDefault: true },
  { key: 'employee_code', title: 'Employee', visible: true, isDefault: true },
  { key: 'branch_code', title: 'Branch', visible: true, isDefault: true },
  { key: 'department', title: 'Department', visible: true, isDefault: true },
  { key: 'parent_sales_person', title: 'Parent', visible: true, isDefault: true },
  { key: 'divisions', title: 'Divisions', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'name', title: 'Name', visible: false, isDefault: false },
  { key: 'email', title: 'Email', visible: false, isDefault: false },
  { key: 'phone', title: 'Phone', visible: false, isDefault: false },
  { key: 'commission_rate', title: 'Commission Rate', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'modified_at', title: 'Modified At', visible: false, isDefault: false },
];

const SalesPersonList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { salesPersons, loading, error, pagination } = useAppSelector((state) => state.salesPerson);
  const { branches, loading: branchesLoading } = useAppSelector((state: any) => state.branch);
  // const { departments, loading: departmentsLoading } = useAppSelector((state: any) => state.department);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [branchFilter, setBranchFilter] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('');
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState<FetchSalesPersonParams>({
    page: 1,
    limit: 10,
    name: '',
    branch_code: '',
    department: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchSalesPersonParams>({ ...filters });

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
      (params: FetchSalesPersonParams) => {
        dispatch(fetchSalesPersons(params));
      },
      500
    ),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/sales-person/sales-person-list');
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchBranches({})); // Fetch all branches
    // dispatch(fetchDepartments({})); // Fetch all departments - uncomment jika ada
    dispatch(fetchSalesPersons({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchSalesPersonParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (branchFilter) {
      params.branch_code = branchFilter;
    }

    if (departmentFilter) {
      params.department = departmentFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [currentPage, pageSize, searchText, branchFilter, departmentFilter, debouncedFetch]);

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

  // Open filter popover
  const handleOpenFilterPopover = () => {
    setTempFilters({
      ...filters,
      name: searchText,
      branch_code: branchFilter,
      department: departmentFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchSalesPersonParams, value: any) => {
    setTempFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setBranchFilter(tempFilters.branch_code || '');
    setDepartmentFilter(tempFilters.department || '');

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);
    
    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchSalesPersonParams = {
      page: 1,
      limit: pageSize,
      name: '',
      branch_code: '',
      department: '',
    };
    
    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setBranchFilter('');
    setDepartmentFilter('');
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

  // Handle edit sales person
  const handleEdit = (salesPersonName: string) => {
    navigate(`/dashboard/sales-person/sales-person-list/${salesPersonName}/edit-sales-person`);
  };

  // Handle view sales person
  const handleView = (salesPersonName: string) => {
    navigate(`/dashboard/sales-person/sales-person-list/${salesPersonName}/view`);
  };

  // Handle delete sales person
  const handleDelete = async (salesPersonName: string) => {
    try {
      await dispatch(deleteSalesPerson(salesPersonName)).unwrap();
      message.success(`Sales Person ${salesPersonName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Sales Person Deleted Successfully',
        message: `Sales Person "${salesPersonName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete sales person data.',
        error:
          backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'branch',
      label: 'Branch',
      component: (
        <Select
          placeholder="All branches"
          style={{ width: '100%' }}
          value={tempFilters.branch_code || undefined}
          onChange={(value) => handleTempFilterChange('branch_code', value)}
          allowClear
          showSearch
          loading={branchesLoading}
          filterOption={(input, option) =>
            (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {branches && branches.length > 0 ? (
            branches.map((branch: any) => (
              <Option key={branch.name} value={branch.branch_code}>
                {branch.branch_name} ({branch.branch_code})
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No branches available
            </Option>
          )}
        </Select>
      ),
      helpText: "Coming Soon",
    },
    {
      key: 'department',
      label: 'Department',
      component: (
        <Input
          placeholder="Enter department"
          style={{ width: '100%' }}
          value={tempFilters.department || ''}
          onChange={(e) => handleTempFilterChange('department', e.target.value)}
          allowClear
          className="theme-input"
        />
      ),
      helpText: 'Coming Soon',
    },
  ];

  // All columns definition
  const allColumns = [
    {
      title: 'Sales Person',
      key: 'sales_person',
      width: '25%',
      render: (text: string, record: SalesPerson) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
              fontWeight: 600,
            }}
          >
            <UserOutlined />
          </div>
          <div>
            <div
              style={{
                color: 'var(--theme-text-primary)',
                fontWeight: 500,
                marginBottom: '2px',
              }}
            >
              {record.sales_person}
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
      title: 'Employee',
      dataIndex: 'employee_code',
      key: 'employee_code',
      width: '15%',
      render: (text: string) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>{text}</div>
        </div>
      ),
    },
    {
      title: 'Branch',
      dataIndex: 'branch_code',
      key: 'branch_code',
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
          icon={<BankOutlined />}
        >
          {text}
        </Tag>
      ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      width: '15%',
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>{text}</span>
      ),
    },
    {
      title: 'Parent',
      dataIndex: 'parent_sales_person',
      key: 'parent_sales_person',
      width: '13%',
      render: (text: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <TeamOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>{text}</span>
        </div>
      ),
    },
    {
      title: 'Divisions',
      dataIndex: 'divisions',
      key: 'divisions',
      width: '10%',
      render: (divisions: any[] | null) => {
        const count = divisions?.length || 0;
        return (
          <Badge
            count={count}
            showZero
            style={{
              backgroundColor: count > 0 ? 'var(--theme-emerald-500)' : 'var(--theme-gray-400)',
            }}
          />
        );
      },
    },
    
    // Additional columns
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {text}
        </span>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      width: '20%',
      render: (email: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <MailOutlined style={{ color: 'var(--theme-blue-500)' }} />
          <span style={{ color: 'var(--theme-text-secondary)' }}>{email || '-'}</span>
        </div>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      width: '15%',
      render: (phone: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <PhoneOutlined style={{ color: 'var(--theme-green-500)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>{phone || '-'}</span>
        </div>
      ),
    },
    {
      title: 'Commission Rate',
      dataIndex: 'commission_rate',
      key: 'commission_rate',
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
          {rate ? `${rate}%` : '-'}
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
      render: (_: any, record: SalesPerson) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleView(record.name),
          },
          {
            key: 'edit',
            label: 'Edit Sales Person',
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
                Sales Person List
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
                <span>Sales Person</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/sales-person/sales-person-list/add-sales-person')}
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
              Add Sales Person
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
              <Search
                placeholder="Search sales person..."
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
                storageKey="sales-person-list-columns"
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
                    cursor: 'not-allowed',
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
                {filters.branch_code && (
                  <Tag 
                    closable 
                    onClose={() => {
                      setFilters(prev => ({ ...prev, branch_code: '' }));
                      setBranchFilter('');
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Branch: {filters.branch_code}
                  </Tag>
                )}
                {filters.department && (
                  <Tag 
                    closable 
                    onClose={() => {
                      setFilters(prev => ({ ...prev, department: '' }));
                      setDepartmentFilter('');
                    }}
                    style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
                  >
                    Department: {filters.department}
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
              dataSource={salesPersons}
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

export default SalesPersonList;