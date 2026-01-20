// pages/ItemPrice/ItemPriceList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import { Table, Tag, Button, Input, Select, message, Dropdown, DatePicker, Badge } from 'antd';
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
  CalendarOutlined,
  ShoppingOutlined,
  BoxPlotOutlined,
  BarcodeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchItemPrices, deleteItemPrice } from '../../store/slices/itemPriceSlice';
import { fetchPriceLists } from '../../store/slices/priceListSlice';
import { useNavigate } from 'react-router-dom';
import type { ItemPrice } from '../../types/itemPrice';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';

const { Search } = Input;
const { Option } = Select;

// Interface untuk fetch params
export interface FetchItemPriceParams {
  page?: number;
  limit?: number;
  name?: string;
  item_ref?: string;
  item_name?: string;
  price_list?: string;
  selling?: number;
  currency?: string;
  uom?: string;
  valid_from?: string;
  as_of?: string;
}

// Column configuration
const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'item', title: 'Item', visible: true, isDefault: true },
  { key: 'price_list', title: 'Price List', visible: true, isDefault: true },
  { key: 'uom', title: 'UOM', visible: true, isDefault: true },
  { key: 'currency', title: 'Currency', visible: true, isDefault: true },
  { key: 'rate', title: 'Rate', visible: true, isDefault: true },
  { key: 'valid_from', title: 'Valid From', visible: true, isDefault: true },
  { key: 'selling', title: 'Selling', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default)
  { key: 'name_id', title: 'Name (ID)', visible: false, isDefault: false },
  { key: 'item_ref', title: 'Item Code', visible: false, isDefault: false },
  { key: 'item_name', title: 'Item Name Only', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'updated_at', title: 'Updated At', visible: false, isDefault: false },
];



const ItemPriceList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { itemPrices, loading, error, pagination } = useAppSelector((state) => state.itemPrice);
  const { priceLists, loading: priceListLoading } = useAppSelector((state) => state.priceList);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [priceListFilter, setPriceListFilter] = useState<string>('');
  const [currencyFilter, setCurrencyFilter] = useState<string>('');
  const [uomFilter, setUomFilter] = useState<string>('');
  const [sellingFilter, setSellingFilter] = useState<number | undefined>(undefined);
  const [asOfFilter, setAsOfFilter] = useState<string>('');
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);
  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchItemPriceParams>({
    page: 1,
    limit: 10,
    name: '',
    item_ref: '',
    item_name: '',
    price_list: '',
    selling: undefined,
    currency: '',
    uom: '',
    valid_from: '',
    as_of: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchItemPriceParams>({ ...filters });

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
    debounce((params: FetchItemPriceParams) => {
      dispatch(fetchItemPrices(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/item-price/item-price-list');
    }
  };

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
};

  // Initial fetch
  useEffect(() => {
    dispatch(fetchItemPrices({ page: currentPage, limit: pageSize }));
    // Fetch price lists untuk filter dropdown (ambil semua dengan limit besar)
    dispatch(fetchPriceLists({ page: 1, limit: 1000, selling: 1 }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchItemPriceParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (priceListFilter) {
      params.price_list = priceListFilter;
    }

    if (currencyFilter) {
      params.currency = currencyFilter;
    }

    if (uomFilter) {
      params.uom = uomFilter;
    }

    if (sellingFilter !== undefined) {
      params.selling = sellingFilter;
    }

    if (asOfFilter) {
      params.as_of = asOfFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    priceListFilter,
    currencyFilter,
    uomFilter,
    sellingFilter,
    asOfFilter,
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
      price_list: priceListFilter,
      currency: currencyFilter,
      uom: uomFilter,
      selling: sellingFilter,
      as_of: asOfFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchItemPriceParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Handle date change for as_of filter
  const handleAsOfDateChange = (date: Dayjs | null) => {
    const dateStr = date ? date.format('YYYY-MM-DD') : '';
    handleTempFilterChange('as_of', dateStr);
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setPriceListFilter(tempFilters.price_list || '');
    setCurrencyFilter(tempFilters.currency || '');
    setUomFilter(tempFilters.uom || '');
    setSellingFilter(tempFilters.selling);
    setAsOfFilter(tempFilters.as_of || '');

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchItemPriceParams = {
      page: 1,
      limit: pageSize,
      name: '',
      item_ref: '',
      item_name: '',
      price_list: '',
      selling: undefined,
      currency: '',
      uom: '',
      valid_from: '',
      as_of: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setPriceListFilter('');
    setCurrencyFilter('');
    setUomFilter('');
    setSellingFilter(undefined);
    setAsOfFilter('');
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

  // Handle edit item price
  const handleEdit = (itemPriceName: string) => {
    navigate(`/dashboard/item-price/item-price-list/${itemPriceName}/edit-item-price`);
  };

  // Handle view item price
  const handleView = (itemPriceName: string) => {
    navigate(`/dashboard/item-price/item-price-list/${itemPriceName}/view`);
  };

  // Handle delete item price
  const handleDelete = async (itemPriceName: string) => {
    try {
      await dispatch(deleteItemPrice(itemPriceName)).unwrap();
      message.success(`Item Price ${itemPriceName} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Item Price Deleted Successfully',
        message: `Item Price "${itemPriceName}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete item price data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique price lists from API (lebih optimal dari unique dari itemPrices)
  const uniquePriceLists = priceLists
    .map((pl) => pl.price_list)
    .filter(Boolean)
    .sort();

  // Get unique currencies for filter
  const uniqueCurrencies = Array.from(new Set(itemPrices.map((ip) => ip.currency)))
    .filter(Boolean)
    .sort();

  // Get unique UOMs for filter
  const uniqueUOMs = Array.from(new Set(itemPrices.map((ip) => ip.uom)))
    .filter(Boolean)
    .sort();

  // Format currency
  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency || 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'price_list',
      label: 'Price List',
      icon: <TagOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All price lists"
          style={{ width: '100%' }}
          value={tempFilters.price_list || undefined}
          onChange={(value) => handleTempFilterChange('price_list', value)}
          allowClear
          showSearch
          loading={priceListLoading}
          filterOption={(input, option) =>
            (option?.children as unknown as string).toLowerCase().includes(input.toLowerCase())
          }
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniquePriceLists && uniquePriceLists.length > 0 ? (
            uniquePriceLists.map((priceList) => (
              <Option key={priceList} value={priceList}>
                {priceList}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              {priceListLoading ? 'Loading price lists...' : 'No price lists available'}
            </Option>
          )}
        </Select>
      ),
      helpText: 'Select specific price list',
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
      helpText: 'Filter by currency',
    },
    {
      key: 'uom',
      label: 'Unit of Measure',
      icon: <BoxPlotOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All UOMs"
          style={{ width: '100%' }}
          value={tempFilters.uom || undefined}
          onChange={(value) => handleTempFilterChange('uom', value)}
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
          {uniqueUOMs && uniqueUOMs.length > 0 ? (
            uniqueUOMs.map((uom) => (
              <Option key={uom} value={uom}>
                {uom}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No UOMs available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by unit of measure',
    },
    {
      key: 'selling',
      label: 'Selling Status',
      icon: <ShoppingOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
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
      helpText: 'Filter by selling status',
    },
    {
      key: 'as_of',
      label: 'As Of Date',
      icon: <CalendarOutlined style={{ color: 'var(--theme-indigo-500)' }} />,
      component: (
        <DatePicker
          placeholder="Select date"
          style={{ width: '100%' }}
          value={tempFilters.as_of ? dayjs(tempFilters.as_of) : null}
          onChange={handleAsOfDateChange}
          format="YYYY-MM-DD"
          className="theme-datepicker"
        />
      ),
      helpText: 'View prices valid as of specific date',
    },
  ];

  // All columns definition
const allColumns = [
  {
    title: 'Item',
    key: 'item',
    width: '25%',
    render: (_: any, record: ItemPrice) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            color: '#fff',
            fontWeight: 600,
          }}
        >
          <BarcodeOutlined />
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 500,
              marginBottom: '2px',
            }}
          >
            {record.item_name}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '12px',
            }}
          >
            {record.item_ref}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Price List',
    dataIndex: 'price_list',
    key: 'price_list',
    width: '18%',
    render: (text: string) => (
      <Tag
        icon={<TagOutlined />}
        style={{
          background: 'rgba(139, 92, 246, 0.1)',
          color: 'var(--theme-violet-500)',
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
    title: 'UOM',
    dataIndex: 'uom',
    key: 'uom',
    width: '10%',
    render: (uom: string) => (
      <Tag
        icon={<BoxPlotOutlined />}
        style={{
          background: 'rgba(59, 130, 246, 0.1)',
          color: 'var(--theme-blue-500)',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 8px',
          fontSize: '12px',
        }}
      >
        {uom}
      </Tag>
    ),
  },
  {
    title: 'Currency',
    dataIndex: 'currency',
    key: 'currency',
    width: '10%',
    render: (currency: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <DollarOutlined style={{ color: 'var(--theme-emerald-500)' }} />
        <span
          style={{
            color: 'var(--theme-text-primary)',
            fontWeight: 500,
            fontFamily: 'monospace',
          }}
        >
          {currency}
        </span>
      </div>
    ),
  },
  {
    title: 'Rate',
    dataIndex: 'rate',
    key: 'rate',
    width: '15%',
    render: (rate: number, record: ItemPrice) => (
      <div
        style={{
          color: 'var(--theme-emerald-500)',
          fontWeight: 600,
          fontFamily: 'monospace',
          fontSize: '14px',
        }}
      >
        {formatCurrency(rate, record.currency)}
      </div>
    ),
  },
  {
    title: 'Valid From',
    dataIndex: 'valid_from',
    key: 'valid_from',
    width: '12%',
    render: (date: string) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <CalendarOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
        <div>
          <div style={{ color: 'var(--theme-text-primary)' }}>
            {dayjs(date).format('DD MMM YYYY')}
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Selling',
    dataIndex: 'selling',
    key: 'selling',
    width: '10%',
    render: (selling: number) => (
      <Tag
        icon={selling === 1 ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
        style={{
          background: selling === 1 
            ? 'rgba(16, 185, 129, 0.1)' 
            : 'rgba(156, 163, 175, 0.1)',
          color: selling === 1 
            ? 'var(--theme-emerald-500)' 
            : 'var(--theme-gray-500)',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 500,
          padding: '4px 8px',
        }}
      >
        {selling === 1 ? 'Yes' : 'No'}
      </Tag>
    ),
  },
  
  // Additional columns
  {
    title: 'Name (ID)',
    dataIndex: 'name',
    key: 'name_id',
    width: '20%',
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
    title: 'Item Code',
    dataIndex: 'item_ref',
    key: 'item_ref',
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
    title: 'Item Name Only',
    dataIndex: 'item_name',
    key: 'item_name',
    width: '20%',
    render: (text: string) => (
      <span style={{ color: 'var(--theme-text-primary)' }}>
        {text}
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
    render: (_: any, record: ItemPrice) => {
      const items: MenuProps['items'] = [
        {
          key: 'view',
          label: 'View Details',
          icon: <EyeOutlined />,
          onClick: () => handleView(record.name),
        },
        {
          key: 'edit',
          label: 'Edit Item Price',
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
                Item Price List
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
                <span>Item Price</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/item-price/item-price-list/add-item-price')}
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
              Add Item Price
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
                placeholder="Search item price..."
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
    storageKey="item-price-list-columns"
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
                {filters.price_list && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, price_list: '' }));
                      setPriceListFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Price List: {filters.price_list}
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
                {filters.uom && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, uom: '' }));
                      setUomFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    UOM: {filters.uom}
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
                {filters.as_of && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, as_of: '' }));
                      setAsOfFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    As Of: {dayjs(filters.as_of).format('DD MMM YYYY')}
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
              dataSource={itemPrices}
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

export default ItemPriceList;