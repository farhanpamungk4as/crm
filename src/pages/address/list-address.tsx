// pages/Address/AddressList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import {
  Table,
  Tag,
  Button,
  Input,
  Select,
  message,
  Dropdown,
  Space,
  Statistic,
  Card,
  Tooltip,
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
  EnvironmentOutlined,
  HomeOutlined,
  SendOutlined,
  CheckCircleOutlined,
  StopOutlined,
  StarOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchAddresses, deleteAddress } from '../../store/slices/addressSlice';
import { useNavigate } from 'react-router-dom';
import type { Address } from '../../types/address';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'address', title: 'Address', visible: true, isDefault: true },
  { key: 'address_type', title: 'Type', visible: true, isDefault: true },
  { key: 'city', title: 'City', visible: true, isDefault: true },
  { key: 'state', title: 'State', visible: true, isDefault: true },
  { key: 'country', title: 'Country', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },

  // (opsional) kolom tambahan hidden by default kalau nanti mau kamu tambah
  // { key: 'pincode', title: 'Pincode', visible: false, isDefault: false },
  // { key: 'county', title: 'County', visible: false, isDefault: false },
];

// Interface untuk fetch params
export interface FetchAddressParams {
  page?: number;
  limit?: number;
  name?: string;
  address_type?: string;
  city?: string;
  state?: string;
  country?: string;
  is_primary_address?: number;
  is_shipping_address?: number;
  disabled?: number;
}

const AddressList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { addresses, loading, error, pagination } = useAppSelector(
    (state) => state.address
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [cityFilter, setCityFilter] = useState<string>('');
  const [stateFilter, setStateFilter] = useState<string>('');
  const [countryFilter, setCountryFilter] = useState<string>('');
  const [primaryFilter, setPrimaryFilter] = useState<number | undefined>(undefined);
  const [disabledFilter, setDisabledFilter] = useState<number | undefined>(undefined);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
  };


  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchAddressParams>({
    page: 1,
    limit: 10,
    name: '',
    address_type: '',
    city: '',
    state: '',
    country: '',
    is_primary_address: undefined,
    disabled: undefined,
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchAddressParams>({ ...filters });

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
    debounce((params: FetchAddressParams) => {
      dispatch(fetchAddresses(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/addresss/addresss-list');
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchAddresses({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchAddressParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (typeFilter) {
      params.address_type = typeFilter;
    }

    if (cityFilter) {
      params.city = cityFilter;
    }

    if (stateFilter) {
      params.state = stateFilter;
    }

    if (countryFilter) {
      params.country = countryFilter;
    }

    if (primaryFilter !== undefined) {
      params.is_primary_address = primaryFilter;
    }

    if (disabledFilter !== undefined) {
      params.disabled = disabledFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    typeFilter,
    cityFilter,
    stateFilter,
    countryFilter,
    primaryFilter,
    disabledFilter,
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
      address_type: typeFilter,
      city: cityFilter,
      state: stateFilter,
      country: countryFilter,
      is_primary_address: primaryFilter,
      disabled: disabledFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchAddressParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setTypeFilter(tempFilters.address_type || '');
    setCityFilter(tempFilters.city || '');
    setStateFilter(tempFilters.state || '');
    setCountryFilter(tempFilters.country || '');
    setPrimaryFilter(tempFilters.is_primary_address);
    setDisabledFilter(tempFilters.disabled);

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchAddressParams = {
      page: 1,
      limit: pageSize,
      name: '',
      address_type: '',
      city: '',
      state: '',
      country: '',
      is_primary_address: undefined,
      disabled: undefined,
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setTypeFilter('');
    setCityFilter('');
    setStateFilter('');
    setCountryFilter('');
    setPrimaryFilter(undefined);
    setDisabledFilter(undefined);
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
    navigate(`/dashboard/addresss/addresss-list/${name}/edit-addresss`);
  };

  // Handle view
  const handleView = (name: string) => {
    navigate(`/dashboard/addresss/addresss-list/${name}/view`);
  };

  // Handle delete
  const handleDelete = async (name: string) => {
    try {
      await dispatch(deleteAddress(name.toString())).unwrap();
      message.success(`Address ${name} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Address Deleted Successfully',
        message: `Address "${name}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete Address data.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique values for filters
  const uniqueTypes = Array.from(new Set(addresses.map((a) => a.address_type)))
    .filter(Boolean)
    .sort();

  const uniqueCities = Array.from(new Set(addresses.map((a) => a.city)))
    .filter(Boolean)
    .sort();

  const uniqueStates = Array.from(new Set(addresses.map((a) => a.state)))
    .filter(Boolean)
    .sort();

  const uniqueCountries = Array.from(new Set(addresses.map((a) => a.country)))
    .filter(Boolean)
    .sort();

  // Calculate statistics
  const statistics = {
    total: addresses.length,
    billing: addresses.filter((a) => a.address_type === 'Billing').length,
    shipping: addresses.filter((a) => a.address_type === 'Shipping').length,
    primary: addresses.filter((a) => a.is_primary_address === 1).length,
    disabled: addresses.filter((a) => a.disabled === 1).length,
  };

  // Render address type badge
  const renderAddressType = (type: string) => {
    const typeConfig: { [key: string]: { color: string; icon: any } } = {
      Billing: { color: 'blue', icon: <HomeOutlined /> },
      Shipping: { color: 'green', icon: <SendOutlined /> },
    };

    const config = typeConfig[type] || { color: 'default', icon: <EnvironmentOutlined /> };

    return (
      <Tag
        icon={config.icon}
        color={config.color}
        style={{
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 12px',
        }}
      >
        {type}
      </Tag>
    );
  };

  // Render status badges
  const renderStatusBadges = (address: Address) => {
    return (
      <Space size="small">
        {address.is_primary_address === 1 && (
          <Tooltip title="Primary Address">
            <Tag
              icon={<StarOutlined />}
              style={{
                background: 'rgba(251, 146, 60, 0.1)',
                color: 'var(--theme-orange-500)',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 8px',
                fontWeight: 500,
              }}
            >
              Primary
            </Tag>
          </Tooltip>
        )}
        {address.is_shipping_address === 1 && (
          <Tooltip title="Shipping Enabled">
            <Tag
              icon={<CheckCircleOutlined />}
              style={{
                background: 'rgba(16, 185, 129, 0.1)',
                color: 'var(--theme-emerald-500)',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 8px',
                fontWeight: 500,
              }}
            >
              Ship
            </Tag>
          </Tooltip>
        )}
        {address.disabled === 1 && (
          <Tooltip title="Disabled">
            <Tag
              icon={<StopOutlined />}
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                color: 'var(--theme-red-500)',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 8px',
                fontWeight: 500,
              }}
            >
              Disabled
            </Tag>
          </Tooltip>
        )}
      </Space>
    );
  };

  // Format full address
  const formatFullAddress = (address: Address): string => {
    const parts = [
      address.address_line1,
      address.address_line2,
      address.county,
      address.city,
      address.state,
      address.pincode,
    ].filter(Boolean);
    return parts.join(', ');
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'address_type',
      label: 'Address Type',
      icon: <HomeOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All types"
          style={{ width: '100%' }}
          value={tempFilters.address_type || undefined}
          onChange={(value) => handleTempFilterChange('address_type', value)}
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
          {uniqueTypes && uniqueTypes.length > 0 ? (
            uniqueTypes.map((type) => (
              <Option key={type} value={type}>
                {type}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No types available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by address type',
    },
    {
      key: 'city',
      label: 'City',
      icon: <EnvironmentOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All cities"
          style={{ width: '100%' }}
          value={tempFilters.city || undefined}
          onChange={(value) => handleTempFilterChange('city', value)}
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
          {uniqueCities && uniqueCities.length > 0 ? (
            uniqueCities.map((city) => (
              <Option key={city} value={city}>
                {city}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No cities available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by city',
    },
    {
      key: 'state',
      label: 'State/Province',
      icon: <GlobalOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All states"
          style={{ width: '100%' }}
          value={tempFilters.state || undefined}
          onChange={(value) => handleTempFilterChange('state', value)}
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
          {uniqueStates && uniqueStates.length > 0 ? (
            uniqueStates.map((state) => (
              <Option key={state} value={state}>
                {state}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No states available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by state or province',
    },
    {
      key: 'country',
      label: 'Country',
      icon: <GlobalOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All countries"
          style={{ width: '100%' }}
          value={tempFilters.country || undefined}
          onChange={(value) => handleTempFilterChange('country', value)}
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
          {uniqueCountries && uniqueCountries.length > 0 ? (
            uniqueCountries.map((country) => (
              <Option key={country} value={country}>
                {country}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No countries available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by country',
    },
    {
      key: 'is_primary_address',
      label: 'Primary Address',
      icon: <StarOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All"
          style={{ width: '100%' }}
          value={tempFilters.is_primary_address}
          onChange={(value) => handleTempFilterChange('is_primary_address', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={1}>Primary Only</Option>
          <Option value={0}>Non-Primary</Option>
        </Select>
      ),
      helpText: 'Filter by primary address',
    },
    {
      key: 'disabled',
      label: 'Status',
      icon: <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All statuses"
          style={{ width: '100%' }}
          value={tempFilters.disabled}
          onChange={(value) => handleTempFilterChange('disabled', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={0}>Active</Option>
          <Option value={1}>Disabled</Option>
        </Select>
      ),
      helpText: 'Filter by status',
    },
  ];

  const allColumns = [
    {
      title: 'Address',
      key: 'address',
      width: '35%',
      render: (_: any, record: Address) => (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '6px',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background:
                  record.address_type === 'Billing'
                    ? 'linear-gradient(135deg, #3b82f6, #2563eb)'
                    : 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                color: '#fff',
                fontWeight: 600,
              }}
            >
              {record.address_type === 'Billing' ? <HomeOutlined /> : <SendOutlined />}
            </div>
            <div>
              <div
                style={{
                  color: 'var(--theme-text-primary)',
                  fontWeight: 500,
                  fontSize: '14px',
                }}
              >
                {record.address_title}
              </div>
              <div
                style={{
                  color: 'var(--theme-text-tertiary)',
                  fontSize: '12px',
                }}
              >
                {record.name}
              </div>
            </div>
          </div>
          <div
            style={{
              color: 'var(--theme-text-secondary)',
              fontSize: '13px',
              lineHeight: '1.5',
              paddingLeft: '48px',
            }}
          >
            {formatFullAddress(record)}
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'address_type',
      key: 'address_type',
      width: '10%',
      render: (type: string) => renderAddressType(type),
    },
    {
      title: 'City',
      dataIndex: 'city',
      key: 'city',
      width: '12%',
      render: (city: string) => (
        <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
          {city}
        </div>
      ),
    },
    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      width: '12%',
      render: (state: string) => (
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
          {state}
        </Tag>
      ),
    },
    {
      title: 'Country',
      dataIndex: 'country',
      key: 'country',
      width: '10%',
      render: (country: string) => (
        <div
          style={{
            color: 'var(--theme-text-secondary)',
            fontSize: '13px',
          }}
        >
          {country}
        </div>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: '12%',
      render: (_: any, record: Address) => renderStatusBadges(record),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      render: (_: any, record: Address) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => record.name && handleView(record.name),
          },
          {
            key: 'edit',
            label: 'Edit Address',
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

  const visibleColumns = useMemo(() => {
  const visibleKeys = columnConfig
    .filter((col) => col.visible)
    .map((col) => col.key);

  const filtered = allColumns.filter((col) => visibleKeys.includes(col.key as string));

  // Ensure action column is always last
  const actionColumn = filtered.find((col) => col.key === 'action');
  const otherColumns = filtered.filter((col) => col.key !== 'action');

  return actionColumn ? [...otherColumns, actionColumn] : otherColumns;
}, [columnConfig, allColumns]);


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
                Address Management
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
                <span>Customers</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>Addresses</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/addresss/addresss-list/add-addresss')}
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
              Add Address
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
                title="Total Addresses"
                value={statistics.total}
                prefix={<EnvironmentOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Billing Addresses"
                value={statistics.billing}
                prefix={<HomeOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Shipping Addresses"
                value={statistics.shipping}
                prefix={<SendOutlined style={{ color: 'var(--theme-emerald-500)' }} />}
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
                title="Primary Addresses"
                value={statistics.primary}
                prefix={<StarOutlined style={{ color: 'var(--theme-orange-500)' }} />}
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
                placeholder="Search address..."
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
  storageKey="address-list-columns"
  maxHeight={320}
/>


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

              <Button
                icon={<DownloadOutlined />}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Export
              </Button>
              <Button
                icon={<SettingOutlined />}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Settings
              </Button>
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
                {filters.address_type && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, address_type: '' }));
                      setTypeFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Type: {filters.address_type}
                  </Tag>
                )}
                {filters.city && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, city: '' }));
                      setCityFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    City: {filters.city}
                  </Tag>
                )}
                {filters.state && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, state: '' }));
                      setStateFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    State: {filters.state}
                  </Tag>
                )}
                {filters.country && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, country: '' }));
                      setCountryFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Country: {filters.country}
                  </Tag>
                )}
                {filters.is_primary_address !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, is_primary_address: undefined }));
                      setPrimaryFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Primary: {filters.is_primary_address === 1 ? 'Yes' : 'No'}
                  </Tag>
                )}
                {filters.disabled !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, disabled: undefined }));
                      setDisabledFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Status: {filters.disabled === 1 ? 'Disabled' : 'Active'}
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
              dataSource={addresses}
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

export default AddressList;