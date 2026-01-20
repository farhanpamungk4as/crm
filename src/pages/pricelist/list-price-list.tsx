// pages/PriceList/PriceListList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, Switch, Badge } from 'antd';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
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
  TagOutlined,
  DollarOutlined,
  AppstoreOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ShoppingOutlined,
  ShoppingCartOutlined,
  FileTextOutlined,
  BankOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchPriceLists, deletePriceList } from '../../store/slices/priceListSlice';
import { useNavigate } from 'react-router-dom';
import type { PriceList } from '../../types/priceList';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

// Interface untuk fetch params
export interface FetchPriceListParams {
  page?: number;
  limit?: number;
  name?: string;
  enabled?: number;
  currency?: string;
  buying?: number;
  selling?: number;
  division_head?: string;
  division_channel?: string;
}
// Column configuration
const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'price_list', title: 'Price List', visible: true, isDefault: true },
  { key: 'currency', title: 'Currency', visible: true, isDefault: true },
  { key: 'type', title: 'Type', visible: true, isDefault: true },
  { key: 'division_head', title: 'Division Head', visible: true, isDefault: true },
  { key: 'division_channel', title: 'Division Channel', visible: true, isDefault: true },
  { key: 'enabled', title: 'Status', visible: true, isDefault: true },
  { key: 'updated_at', title: 'Updated At', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'name_id', title: 'Name (ID)', visible: false, isDefault: false },
  { key: 'price_not_uom_dependent', title: 'Price Not UOM Dependent', visible: false, isDefault: false },
  { key: 'division_last_sub_channel', title: 'Division Last Sub Channel', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
];



const PriceListList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { priceLists, loading, error, pagination } = useAppSelector((state) => state.priceList);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [enabledFilter, setEnabledFilter] = useState<number | undefined>(undefined);
  const [currencyFilter, setCurrencyFilter] = useState<string>('');
  const [buyingFilter, setBuyingFilter] = useState<number | undefined>(undefined);
  const [sellingFilter, setSellingFilter] = useState<number | undefined>(undefined);
  const [divisionHeadFilter, setDivisionHeadFilter] = useState<string>('');
  const [divisionChannelFilter, setDivisionChannelFilter] = useState<string>('');
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchPriceListParams>({
    page: 1,
    limit: 10,
    name: '',
    enabled: undefined,
    currency: '',
    buying: undefined,
    selling: undefined,
    division_head: '',
    division_channel: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchPriceListParams>({ ...filters });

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
    debounce((params: FetchPriceListParams) => {
      dispatch(fetchPriceLists(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/price-list/price-list-list');
    }
  };
  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
};

  // Initial fetch
  useEffect(() => {
    dispatch(fetchPriceLists({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchPriceListParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (enabledFilter !== undefined) {
      params.enabled = enabledFilter;
    }

    if (currencyFilter) {
      params.currency = currencyFilter;
    }

    if (buyingFilter !== undefined) {
      params.buying = buyingFilter;
    }

    if (sellingFilter !== undefined) {
      params.selling = sellingFilter;
    }

    if (divisionHeadFilter) {
      params.division_head = divisionHeadFilter;
    }

    if (divisionChannelFilter) {
      params.division_channel = divisionChannelFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    enabledFilter,
    currencyFilter,
    buyingFilter,
    sellingFilter,
    divisionHeadFilter,
    divisionChannelFilter,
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
      enabled: enabledFilter,
      currency: currencyFilter,
      buying: buyingFilter,
      selling: sellingFilter,
      division_head: divisionHeadFilter,
      division_channel: divisionChannelFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchPriceListParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setEnabledFilter(tempFilters.enabled);
    setCurrencyFilter(tempFilters.currency || '');
    setBuyingFilter(tempFilters.buying);
    setSellingFilter(tempFilters.selling);
    setDivisionHeadFilter(tempFilters.division_head || '');
    setDivisionChannelFilter(tempFilters.division_channel || '');

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchPriceListParams = {
      page: 1,
      limit: pageSize,
      name: '',
      enabled: undefined,
      currency: '',
      buying: undefined,
      selling: undefined,
      division_head: '',
      division_channel: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setEnabledFilter(undefined);
    setCurrencyFilter('');
    setBuyingFilter(undefined);
    setSellingFilter(undefined);
    setDivisionHeadFilter('');
    setDivisionChannelFilter('');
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

  // Handle edit price list
  const handleEdit = (priceListName: string) => {
    navigate(`/dashboard/price-list/price-list-list/${priceListName}/edit-price-list`);
  };

  // Handle view price list
  const handleView = (priceListName: string) => {
    navigate(`/dashboard/price-list/price-list-list/${priceListName}/view`);
  };

  // Handle delete price list
  const handleDelete = async (priceListName: string) => {
    try {
      await dispatch(deletePriceList(priceListName)).unwrap();
      message.success(`Price List ${priceListName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Price List Deleted Successfully',
        message: `Price List "${priceListName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete price list data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique currencies for filter
  const uniqueCurrencies = Array.from(new Set(priceLists.map((pl) => pl.currency)))
    .filter(Boolean)
    .sort();

  // Get unique division heads for filter
  const uniqueDivisionHeads = Array.from(new Set(priceLists.map((pl) => pl.division_head)))
    .filter(Boolean)
    .sort();

  // Get unique division channels for filter
  const uniqueDivisionChannels = Array.from(new Set(priceLists.map((pl) => pl.division_channel)))
    .filter(Boolean)
    .sort();

  // Render enabled status
  const renderEnabledStatus = (enabled: number) => {
    return enabled === 1 ? (
      <Tag
        icon={<CheckCircleOutlined />}
        style={{
          background: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--theme-emerald-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        Enabled
      </Tag>
    ) : (
      <Tag
        icon={<CloseCircleOutlined />}
        style={{
          background: 'rgba(239, 68, 68, 0.1)',
          color: 'var(--theme-red-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        Disabled
      </Tag>
    );
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'enabled',
      label: 'Status',
      icon: <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All statuses"
          style={{ width: '100%' }}
          value={tempFilters.enabled}
          onChange={(value) => handleTempFilterChange('enabled', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={1}>Enabled</Option>
          <Option value={0}>Disabled</Option>
        </Select>
      ),
      helpText: 'Filter by enabled status',
    },
    {
      key: 'currency',
      label: 'Currency',
      icon: <DollarOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All currencies"
          style={{ width: '100%' }}
          value={tempFilters.currency || undefined}
          onChange={(value) => handleTempFilterChange('currency', value)}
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
          {uniqueCurrencies && uniqueCurrencies.length > 0 ? (
            uniqueCurrencies.map((currency) => (
              <Option key={currency} value={currency}>
                {currency}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No currencies available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Select currency type',
    },
    {
      key: 'buying',
      label: 'Buying',
      icon: <ShoppingCartOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All"
          style={{ width: '100%' }}
          value={tempFilters.buying}
          onChange={(value) => handleTempFilterChange('buying', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={1}>Yes</Option>
          <Option value={0}>No</Option>
        </Select>
      ),
      helpText: 'Filter by buying price lists',
    },
    {
      key: 'selling',
      label: 'Selling',
      icon: <ShoppingOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All"
          style={{ width: '100%' }}
          value={tempFilters.selling}
          onChange={(value) => handleTempFilterChange('selling', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={1}>Yes</Option>
          <Option value={0}>No</Option>
        </Select>
      ),
      helpText: 'Filter by selling price lists',
    },
    {
      key: 'division_head',
      label: 'Division Head',
      icon: <AppstoreOutlined style={{ color: 'var(--theme-indigo-500)' }} />,
      component: (
        <Select
          placeholder="All division heads"
          style={{ width: '100%' }}
          value={tempFilters.division_head || undefined}
          onChange={(value) => handleTempFilterChange('division_head', value)}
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
          {uniqueDivisionHeads && uniqueDivisionHeads.length > 0 ? (
            uniqueDivisionHeads.map((divisionHead) => (
              <Option key={divisionHead} value={divisionHead}>
                {divisionHead}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No division heads available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Select division head',
    },
    {
      key: 'division_channel',
      label: 'Division Channel',
      icon: <TagOutlined style={{ color: 'var(--theme-pink-500)' }} />,
      component: (
        <Select
          placeholder="All division channels"
          style={{ width: '100%' }}
          value={tempFilters.division_channel || undefined}
          onChange={(value) => handleTempFilterChange('division_channel', value)}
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
          {uniqueDivisionChannels && uniqueDivisionChannels.length > 0 ? (
            uniqueDivisionChannels.map((divisionChannel) => (
              <Option key={divisionChannel} value={divisionChannel}>
                {divisionChannel}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No division channels available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Select division channel',
    },
  ];

  // All columns definition
const allColumns = [
  {
    title: 'Price List',
    key: 'price_list',
    width: '20%',
    render: (text: string, record: PriceList) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background:
              record.enabled === 1
                ? 'linear-gradient(135deg, #6366f1, #4f46e5)'
                : 'linear-gradient(135deg, #6b7280, #4b5563)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            color: '#fff',
            fontWeight: 600,
          }}
        >
          <DollarOutlined />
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
            {record.price_list}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Currency',
    dataIndex: 'currency',
    key: 'currency',
    width: '10%',
    render: (currency: string) => (
      <Tag
        style={{
          background: 'rgba(59, 130, 246, 0.1)',
          color: 'var(--theme-blue-500)',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 12px',
        }}
      >
        {currency}
      </Tag>
    ),
  },
  {
    title: 'Type',
    key: 'type',
    width: '15%',
    render: (_: any, record: PriceList) => (
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
        {record.buying === 1 && (
          <Tag
            icon={<ShoppingCartOutlined />}
            style={{
              background: 'rgba(139, 92, 246, 0.1)',
              color: 'var(--theme-violet-500)',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 500,
              padding: '4px 8px',
              fontSize: '12px',
            }}
          >
            Buying
          </Tag>
        )}
        {record.selling === 1 && (
          <Tag
            icon={<ShoppingOutlined />}
            style={{
              background: 'rgba(16, 185, 129, 0.1)',
              color: 'var(--theme-emerald-500)',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 500,
              padding: '4px 8px',
              fontSize: '12px',
            }}
          >
            Selling
          </Tag>
        )}
      </div>
    ),
  },
  {
    title: 'Division Head',
    dataIndex: 'division_head',
    key: 'division_head',
    width: '15%',
    render: (text: string) => (
      <div style={{ 
        color: 'var(--theme-text-primary)', 
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        <AppstoreOutlined style={{ color: 'var(--theme-indigo-500)' }} />
        {text}
      </div>
    ),
  },
  {
    title: 'Division Channel',
    dataIndex: 'division_channel',
    key: 'division_channel',
    width: '15%',
    render: (text: string) => (
      <div style={{ 
        color: 'var(--theme-text-primary)', 
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        <TagOutlined style={{ color: 'var(--theme-pink-500)' }} />
        {text}
      </div>
    ),
  },
  {
    title: 'Status',
    dataIndex: 'enabled',
    key: 'enabled',
    width: '10%',
    render: (enabled: number) => renderEnabledStatus(enabled),
  },
  {
    title: 'Updated At',
    dataIndex: 'updated_at',
    key: 'updated_at',
    width: '12%',
    render: (date: string) => (
      <div>
        <div style={{ color: 'var(--theme-text-primary)' }}>
          {dayjs(date).format('DD MMM YYYY')}
        </div>
        <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '12px' }}>
          {dayjs(date).format('HH:mm')}
        </div>
      </div>
    ),
  },
  
  // Additional columns
  {
    title: 'Name (ID)',
    dataIndex: 'name',
    key: 'name_id',
    width: '18%',
    render: (text: string) => (
      <span style={{ 
        color: 'var(--theme-text-primary)', 
        fontFamily: 'monospace',
        fontSize: '13px'
      }}>
        {text}
      </span>
    ),
  },
  {
    title: 'Price Not UOM Dependent',
    dataIndex: 'price_not_uom_dependent',
    key: 'price_not_uom_dependent',
    width: '18%',
    render: (value: number) => (
      <Tag
        icon={value === 1 ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: value === 1 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
          color: value === 1 ? 'var(--theme-emerald-500)' : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {value === 1 ? 'Yes' : 'No'}
      </Tag>
    ),
  },
  {
    title: 'Division Last Sub Channel',
    dataIndex: 'division_last_sub_channel',
    key: 'division_last_sub_channel',
    width: '20%',
    render: (text: string) => (
      <div style={{ 
        color: 'var(--theme-text-primary)', 
        fontSize: '13px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px'
      }}>
        <TagOutlined style={{ color: 'var(--theme-orange-500)' }} />
        {text || '-'}
      </div>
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
  
  // Actions column (always last)
  {
    title: 'Actions',
    key: 'action',
    width: '10%',
    fixed: 'right' as const,
    render: (_: any, record: PriceList) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Price List',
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
                Price List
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
                <span>Price List</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/price-list/price-list-list/add-price-list')}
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
              Add Price List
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
                placeholder="Search price list..."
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
    storageKey="price-list-list-columns"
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
                {filters.enabled !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, enabled: undefined }));
                      setEnabledFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Status: {filters.enabled === 1 ? 'Enabled' : 'Disabled'}
                  </Tag>
                )}
                {filters.currency && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, currency: '' }));
                      setCurrencyFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Currency: {filters.currency}
                  </Tag>
                )}
                {filters.buying !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, buying: undefined }));
                      setBuyingFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Buying: {filters.buying === 1 ? 'Yes' : 'No'}
                  </Tag>
                )}
                {filters.selling !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, selling: undefined }));
                      setSellingFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Selling: {filters.selling === 1 ? 'Yes' : 'No'}
                  </Tag>
                )}
                {filters.division_head && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, division_head: '' }));
                      setDivisionHeadFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Division Head: {filters.division_head}
                  </Tag>
                )}
                {filters.division_channel && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, division_channel: '' }));
                      setDivisionChannelFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Division Channel: {filters.division_channel}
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
              dataSource={priceLists}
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

export default PriceListList;