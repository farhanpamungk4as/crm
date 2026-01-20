// pages/Employee/EmployeeList.tsx

import React, { useState, useEffect, useCallback,useMemo } from 'react';
import {
  Table,
  Tag,
  Button,
  Input,
  Select,
  message,
  Dropdown,
  Avatar,
  Space,
  Statistic,
  Card,
  Badge
} from 'antd';
import {
  SearchOutlined,
  ColumnHeightOutlined,
  DownloadOutlined,
  SettingOutlined,
  MoreOutlined,
  PlusOutlined,
  EditOutlined,
  EyeOutlined,
  DeleteOutlined,
  ClearOutlined,
  UserOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  SafetyOutlined,
  BranchesOutlined,
  ManOutlined,
  WomanOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchEmployees, deleteEmployee } from '../../store/slices/employeeSlice';
import { useNavigate } from 'react-router-dom';
import type { Employee } from '../../types/employee';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

// Interface untuk fetch params
export interface FetchEmployeeParams {
  page?: number;
  limit?: number;
  name?: string;
  regional?: string;
  branch_code?: string;
  department?: string;
  designation?: string;
  gender?: number;
  user_code?: string;
}

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  // Default columns (visible by default)
  { key: 'full_name', title: 'Full Name', visible: true, isDefault: true },
  { key: 'user_code', title: 'User Code', visible: true, isDefault: true },
  { key: 'department', title: 'Department', visible: true, isDefault: true },
  { key: 'branch_name', title: 'Branch Name', visible: true, isDefault: true },
  { key: 'designation', title: 'Designation', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },

  // Additional columns (hidden by default)
  { key: 'id', title: 'ID', visible: false, isDefault: false },
  { key: 'name', title: 'Username', visible: false, isDefault: false },
  { key: 'first_name', title: 'First Name', visible: false, isDefault: false },
  { key: 'middle_name', title: 'Middle Name', visible: false, isDefault: false },
  { key: 'last_name', title: 'Last Name', visible: false, isDefault: false },
  { key: 'phone', title: 'Phone', visible: false, isDefault: false },
  { key: 'gender', title: 'Gender', visible: false, isDefault: false },
  { key: 'join_date', title: 'Join Date', visible: false, isDefault: false },
  { key: 'birth_date', title: 'Birth Date', visible: false, isDefault: false },
  { key: 'address_name', title: 'Address', visible: false, isDefault: false },
  { key: 'branch_name', title: 'Branch Name', visible: false, isDefault: false },
  { key: 'sub_department', title: 'Sub Department', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'updated_at', title: 'Updated At', visible: false, isDefault: false },
];


const EmployeeList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { employees, loading, error, pagination } = useAppSelector(
    (state) => state.employee
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [regionalFilter, setRegionalFilter] = useState<string>('');
  const [branchFilter, setBranchFilter] = useState<string>('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('');
  const [designationFilter, setDesignationFilter] = useState<string>('');
  const [genderFilter, setGenderFilter] = useState<number | undefined>(undefined);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchEmployeeParams>({
    page: 1,
    limit: 10,
    name: '',
    regional: '',
    branch_code: '',
    department: '',
    designation: '',
    gender: undefined,
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchEmployeeParams>({ ...filters });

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
    debounce((params: FetchEmployeeParams) => {
      dispatch(fetchEmployees(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/employee/employee-list', {replace: true});
      window.location.reload();
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchEmployees({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchEmployeeParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (regionalFilter) {
      params.regional = regionalFilter;
    }

    if (branchFilter) {
      params.branch_code = branchFilter;
    }

    if (departmentFilter) {
      params.department = departmentFilter;
    }

    if (designationFilter) {
      params.designation = designationFilter;
    }

    if (genderFilter !== undefined) {
      params.gender = genderFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    regionalFilter,
    branchFilter,
    departmentFilter,
    designationFilter,
    genderFilter,
    debouncedFetch,
  ]);

  // Show error message if fetch fails
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Handle search
  const handleSearch = (value: string) => {
    setSearchText(value);
    setFilters((prev) => ({ ...prev, name: value }));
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
      branch_code: branchFilter,
      department: departmentFilter,
      designation: designationFilter,
      gender: genderFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchEmployeeParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setRegionalFilter(tempFilters.regional || '');
    setBranchFilter(tempFilters.branch_code || '');
    setDepartmentFilter(tempFilters.department || '');
    setDesignationFilter(tempFilters.designation || '');
    setGenderFilter(tempFilters.gender);

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchEmployeeParams = {
      page: 1,
      limit: pageSize,
      name: '',
      regional: '',
      branch_code: '',
      department: '',
      designation: '',
      gender: undefined,
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setRegionalFilter('');
    setBranchFilter('');
    setDepartmentFilter('');
    setDesignationFilter('');
    setGenderFilter(undefined);
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.info('Filters reset successfully');
  };

  // Count active filters (exclude page & limit)
  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) =>
      key !== 'page' &&
      key !== 'limit' &&
      value !== '' &&
      value !== null &&
      value !== undefined
  ).length;

  // Handle edit
  const handleEdit = (name: string) => {
    navigate(`/dashboard/employee/employee-list/${name}/edit-Employee`);
    console.log(name)
  };

  // Handle view
  const handleView = (name: string) => {
    navigate(`/dashboard/employee/employee-list/${name}/view`);
  };

  // Handle delete
  const handleDelete = async (name: string) => {
    try {
      await dispatch(deleteEmployee(name.toString())).unwrap();
      message.success(`Employee ${name} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Employee Deleted Successfully',
        message: `Employee "${name}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete Employee data.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique branches for filter
  const uniqueBranches = Array.from(
  new Set(employees.map((e) => e.branch_code || ''))
)
  .map((code) => {
    // Jika code kosong, buat object dummy untuk "No Branch"
    if (!code) {
      return {
        branch_code: '',
        branch_name: 'No Branch Assigned',
      } as Employee;
    }
    return employees.find((e) => e.branch_code === code);
  })
  .filter((e): e is Employee => e !== undefined)
  .sort((a, b) => {
    const aName = a.branch_name || a.branch_code || 'No Branch Assigned';
    const bName = b.branch_name || b.branch_code || 'No Branch Assigned';
    return aName.localeCompare(bName);
  });

  // Get unique departments for filter
  const uniqueDepartments = Array.from(new Set(employees.map((e) => e.department)))
    .filter(Boolean)
    .sort();

  // Get unique designations for filter
  const uniqueDesignations = Array.from(new Set(employees.map((e) => e.designation)))
    .filter(Boolean)
    .sort();

  // Get initials from full name
  const getInitials = (fullName: string): string => {
    const names = fullName.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  };

  // Render gender badge
  const renderGender = (gender?: number) => {
    if (gender === 1) {
      return (
        <Tag
          icon={<ManOutlined />}
          color="blue"
          style={{
            borderRadius: '6px',
            fontWeight: 500,
            padding: '4px 12px',
          }}
        >
          Male
        </Tag>
      );
    } else if (gender === 2) {
      return (
        <Tag
          icon={<WomanOutlined />}
          color="pink"
          style={{
            borderRadius: '6px',
            fontWeight: 500,
            padding: '4px 12px',
          }}
        >
          Female
        </Tag>
      );
    }
    return (
      <Tag
        style={{
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 12px',
          color: 'var(--theme-text-tertiary)',
        }}
      >
        N/A
      </Tag>
    );
  };

  // Calculate statistics
  const statistics = {
    total: employees.length,
    male: employees.filter((e) => e.gender === 1).length,
    female: employees.filter((e) => e.gender === 2).length,
    uniqueBranches: new Set(employees.map((e) => e.branch_code)).size,
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'regional',
      label: 'Regional',
      icon: <EnvironmentOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Input
          placeholder="Enter regional"
          value={tempFilters.regional}
          onChange={(e) => handleTempFilterChange('regional', e.target.value)}
          style={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        />
      ),
      helpText: 'Filter by regional location',
    },
    {
      key: 'branch_code',
      label: 'Branch',
      icon: <BranchesOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All branches"
          style={{ width: '100%' }}
          value={tempFilters.branch_code || undefined}
          onChange={(value) => handleTempFilterChange('branch_code', value)}
          allowClear
          showSearch
          filterOption={(input, option) =>
            (option?.children as unknown as string)
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueBranches && uniqueBranches.length > 0 ? (
            uniqueBranches.map((branch) => (
              <Option key={branch!.branch_code} value={branch!.branch_code}>
                {branch!.branch_name || branch!.branch_code}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No branches available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by branch',
    },
    {
      key: 'department',
      label: 'Department',
      icon: <TeamOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All departments"
          style={{ width: '100%' }}
          value={tempFilters.department || undefined}
          onChange={(value) => handleTempFilterChange('department', value)}
          allowClear
          showSearch
          filterOption={(input, option) =>
            (option?.children as unknown as string)
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueDepartments && uniqueDepartments.length > 0 ? (
            uniqueDepartments.map((dept) => (
              <Option key={dept} value={dept}>
                {dept}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No departments available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by department',
    },
    {
      key: 'designation',
      label: 'Designation',
      icon: <SafetyOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All designations"
          style={{ width: '100%' }}
          value={tempFilters.designation || undefined}
          onChange={(value) => handleTempFilterChange('designation', value)}
          allowClear
          showSearch
          filterOption={(input, option) =>
            (option?.children as unknown as string)
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueDesignations && uniqueDesignations.length > 0 ? (
            uniqueDesignations.map((desig) => (
              <Option key={desig} value={desig}>
                {desig}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No designations available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by designation',
    },
    {
      key: 'gender',
      label: 'Gender',
      icon: <UserOutlined style={{ color: 'var(--theme-cyan-500)' }} />,
      component: (
        <Select
          placeholder="All genders"
          style={{ width: '100%' }}
          value={tempFilters.gender}
          onChange={(value) => handleTempFilterChange('gender', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={1}>Male</Option>
          <Option value={2}>Female</Option>
        </Select>
      ),
      helpText: 'Filter by gender',
    },
  ];

  // All columns definition
const allColumns = [
  {
    title: 'Employee',
    key: 'employee',
    width: 220,
    render: (_: any, record: Employee) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Avatar
          size={48}
          style={{
            background:
              record.gender === 1
                ? 'linear-gradient(135deg, #3b82f6, #2563eb)'
                : record.gender === 2
                  ? 'linear-gradient(135deg, #ec4899, #db2777)'
                  : 'linear-gradient(135deg, #6b7280, #4b5563)',
            fontSize: '18px',
            fontWeight: 600,
          }}
        >
          {getInitials(record.full_name)}
        </Avatar>
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.full_name}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '13px',
            }}
          >
            {record.user_code}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Full Name',
    dataIndex: 'full_name',
    key: 'full_name',
    width: 180,
    render: (name: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
        {name || '-'}
      </span>
    ),
  },
  {
    title: 'User Code',
    dataIndex: 'user_code',
    key: 'user_code',
    width: 130,
    render: (code: string) => (
      <Tag
        style={{
          fontFamily: 'monospace',
          background: 'rgba(59, 130, 246, 0.1)',
          color: 'var(--theme-blue-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {code || '-'}
      </Tag>
    ),
  },
  {
    title: 'Username',
    dataIndex: 'name',
    key: 'name',
    width: 150,
    render: (name: string) => (
      <span style={{ color: 'var(--theme-text-secondary)', fontFamily: 'monospace' }}>
        {name || '-'}
      </span>
    ),
  },
  {
    title: 'First Name',
    dataIndex: 'first_name',
    key: 'first_name',
    width: 140,
    render: (name: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{name || '-'}</span>
    ),
  },
  {
    title: 'Middle Name',
    dataIndex: 'middle_name',
    key: 'middle_name',
    width: 140,
    render: (name: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{name || '-'}</span>
    ),
  },
  {
    title: 'Last Name',
    dataIndex: 'last_name',
    key: 'last_name',
    width: 140,
    render: (name: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{name || '-'}</span>
    ),
  },
  {
    title: 'ID',
    dataIndex: 'id',
    key: 'id',
    width: 80,
    render: (id: number) => (
      <span style={{ color: 'var(--theme-text-tertiary)', fontFamily: 'monospace' }}>
        #{id || '-'}
      </span>
    ),
  },
  {
    title: 'Branch',
    key: 'branch',
    width: 150,
    render: (_: any, record: Employee) => (
      <div>
        <Tag
          color="blue"
          style={{
            borderRadius: '6px',
            fontWeight: 500,
            padding: '4px 12px',
          }}
        >
          {record.branch_name || record.branch_code}
        </Tag>
        <div
          style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px', marginTop: '4px' }}
        >
          {record.branch_code}
        </div>
      </div>
    ),
  },
  {
    title: 'Department',
    dataIndex: 'department',
    key: 'department',
    width: 140,
    render: (dept: string) => (
      <Tag
        style={{
          background: 'rgba(251, 146, 60, 0.1)',
          color: 'var(--theme-orange-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {dept || '-'}
      </Tag>
    ),
  },
  {
    title: 'Designation',
    dataIndex: 'designation',
    key: 'designation',
    width: 140,
    render: (designation: string) =>
      designation ? (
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
          {designation}
        </Tag>
      ) : (
        <span style={{ color: 'var(--theme-text-tertiary)', fontStyle: 'italic' }}>
          N/A
        </span>
      ),
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
    width: 100,
    render: (gender: number) => renderGender(gender),
  },
  {
    title: 'Join Date',
    dataIndex: 'join_date',
    key: 'join_date',
    width: 140,
    render: (date: string) =>
      date ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <CalendarOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
          <span style={{ color: 'var(--theme-text-primary)' }}>
            {dayjs(date).format('DD MMM YYYY')}
          </span>
        </div>
      ) : (
        <span style={{ color: 'var(--theme-text-tertiary)', fontStyle: 'italic' }}>
          N/A
        </span>
      ),
  },
  {
    title: 'Phone',
    dataIndex: 'phone',
    key: 'phone',
    width: 140,
    render: (phone: string) =>
      phone ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <PhoneOutlined style={{ color: 'var(--theme-emerald-500)' }} />
          <span style={{ color: 'var(--theme-text-secondary)' }}>{phone}</span>
        </div>
      ) : (
        <span style={{ color: 'var(--theme-text-tertiary)', fontStyle: 'italic' }}>
          N/A
        </span>
      ),
  },
  // Additional columns (hidden by default)
  {
    title: 'User Code', 
    dataIndex: 'user_code',
    key: 'user_code',
    width: 130,
    render: (code: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {code || '-'}
      </span>
    ),
  },
  {
    title: 'Regional',
    dataIndex: 'regional',
    key: 'regional',
    width: 150,
    render: (regional: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <EnvironmentOutlined style={{ color: 'var(--theme-blue-500)' }} />
        <span style={{ color: 'var(--theme-text-primary)' }}>{regional || '-'}</span>
      </div>
    ),
  },
  {
    title: 'Branch Name',
    dataIndex: 'branch_name',
    key: 'branch_name',
    width: 120,
    render: (code: string) => (
      <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
        {code || '-'}
      </span>
    ),
  },
  {
    title: 'Email',
    dataIndex: 'email',
    key: 'email',
    width: 200,
    ellipsis: true,
    render: (email: string) => (
      <span style={{ color: 'var(--theme-text-secondary)' }}>{email || '-'}</span>
    ),
  },
  {
    title: 'Address',
    dataIndex: 'address',
    key: 'address',
    width: 250,
    ellipsis: true,
    render: (address: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{address || '-'}</span>
    ),
  },
  {
    title: 'Date of Birth',
    dataIndex: 'date_of_birth',
    key: 'date_of_birth',
    width: 140,
    render: (date: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>
        {date ? dayjs(date).format('DD MMM YYYY') : '-'}
      </span>
    ),
  },
  {
    title: 'Employment Type',
    dataIndex: 'employment_type',
    key: 'employment_type',
    width: 140,
    render: (type: string) =>
      type ? (
        <Tag
          color="cyan"
          style={{
            borderRadius: '6px',
            fontWeight: 500,
            padding: '4px 12px',
          }}
        >
          {type}
        </Tag>
      ) : (
        <span style={{ color: 'var(--theme-text-tertiary)' }}>-</span>
      ),
  },
  {
    title: 'Reports To',
    dataIndex: 'reports_to',
    key: 'reports_to',
    width: 150,
    render: (reportsTo: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>{reportsTo || '-'}</span>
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
    render: (_: any, record: Employee) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => record.name && handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Employee',
          icon: <EditOutlined />,
          onClick: () => record.name && handleEdit(record.name),
        },
        {
          type: 'divider',
        },
        {
          key: 'delete',
          label: 'Delete',
          icon: <DeleteOutlined />,
          danger: true,
          onClick: () => record.name && handleDelete(record.name),
        },
      ];

      return (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            onClick={() => record.name && handleEdit(record.name)}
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
              <h1
                style={{
                  color: 'var(--theme-text-primary)',
                  fontSize: '32px',
                  fontWeight: 600,
                  margin: '16px 0 8px 0',
                }}
              >
                Employee Management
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
                <span>HR</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>Employees</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/employee/employee-list/add-Employee')}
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
              Add Employee
            </Button>
          </div>

          {/* Statistics Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}
          >
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Total Employees"
                value={statistics.total}
                prefix={<TeamOutlined style={{ color: 'var(--theme-blue-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Male Employees"
                value={statistics.male}
                prefix={<ManOutlined style={{ color: 'var(--theme-blue-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Female Employees"
                value={statistics.female}
                prefix={<WomanOutlined style={{ color: 'var(--theme-pink-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
            <Card
              style={{
                background: 'var(--theme-bg-card)',
                border: '1px solid var(--theme-border-primary)',
                borderRadius: '12px',
              }}
            >
              <Statistic
                title="Branches"
                value={statistics.uniqueBranches}
                prefix={<BranchesOutlined style={{ color: 'var(--theme-emerald-500)' }} />}
                valueStyle={{ color: 'var(--theme-text-primary)' }}
              />
            </Card>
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
                placeholder="Search employee..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '250px' }}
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
              <div
                style={{
                  marginBottom: '16px',
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
                  border: '1px solid #BBF7D0',
                  borderRadius: '8px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  alignItems: 'center',
                }}
              >
                <span style={{ color: '#166534', fontWeight: 600, marginRight: '4px' }}>
                  🎯 Active Filters:
                </span>
                {filters.name && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, name: '' }));
                      setSearchText('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Name: {filters.name}
                  </Tag>
                )}
                {filters.regional && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, regional: '' }));
                      setRegionalFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Regional: {filters.regional}
                  </Tag>
                )}
                {filters.branch_code && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, branch_code: '' }));
                      setBranchFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Branch: {filters.branch_code}
                  </Tag>
                )}
                {filters.department && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, department: '' }));
                      setDepartmentFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Department: {filters.department}
                  </Tag>
                )}
                {filters.designation && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, designation: '' }));
                      setDesignationFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Designation: {filters.designation}
                  </Tag>
                )}
                {filters.gender !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, gender: undefined }));
                      setGenderFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Gender: {filters.gender === 1 ? 'Male' : 'Female'}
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
              dataSource={employees}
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

export default EmployeeList;