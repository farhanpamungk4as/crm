// pages/ItemSummaryBalance/ItemSummaryBalanceList.tsx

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
  InboxOutlined,
  ShopOutlined,
  TagOutlined,
  DollarOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  BoxPlotOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchItemSummaryBalances,
  deleteItemSummaryBalance,
} from '../../store/slices/itemSummaryBalanceSlice';
import { useNavigate } from 'react-router-dom';
import type { ItemSummaryBalance } from '../../types/itemSummaryBalance';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  // default visible
  { key: 'item', title: 'Item', visible: true, isDefault: true },
  { key: 'warehouse_ref', title: 'Warehouse', visible: true, isDefault: true },
  { key: 'uom_ref', title: 'UOM', visible: true, isDefault: true },
  { key: 'actual_qty', title: 'Actual Qty', visible: true, isDefault: true },
  { key: 'reserved_qty', title: 'Reserved Qty', visible: true, isDefault: true },
  { key: 'ordered_qty', title: 'Ordered Qty', visible: true, isDefault: true },
  { key: 'projected_qty', title: 'Projected Qty', visible: true, isDefault: true },
  { key: 'stock_total_value', title: 'Stock Value', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },

  // hidden by default (sesuai interface kamu)
  { key: 'requested_qty', title: 'Requested Qty', visible: false, isDefault: false },
  { key: 'planned_qty', title: 'Planned Qty', visible: false, isDefault: false },
  { key: 'valuation_rate', title: 'Valuation Rate', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'updated_at', title: 'Updated At', visible: false, isDefault: false },
];


// Interface untuk fetch params
export interface FetchItemSummaryBalanceParams {
  page?: number;
  limit?: number;
  name?: string;
  warehouse_ref?: string;
  item_ref?: string;
  uom_ref?: string;
  has_stock?: boolean;
  min_actual_qty?: number;
  max_actual_qty?: number;
}

const ItemSummaryBalanceList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { itemSummaryBalances, loading, error, pagination } = useAppSelector(
    (state) => state.itemSummaryBalance
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [warehouseFilter, setWarehouseFilter] = useState<string>('');
  const [itemFilter, setItemFilter] = useState<string>('');
  const [uomFilter, setUomFilter] = useState<string>('');
  const [stockFilter, setStockFilter] = useState<boolean | undefined>(undefined);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(INITIAL_COLUMN_CONFIG);

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => {
  setColumnConfig(newConfig);
  };

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchItemSummaryBalanceParams>({
    page: 1,
    limit: 10,
    name: '',
    warehouse_ref: '',
    item_ref: '',
    uom_ref: '',
    has_stock: undefined,
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchItemSummaryBalanceParams>({
    ...filters,
  });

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
    debounce((params: FetchItemSummaryBalanceParams) => {
      dispatch(fetchItemSummaryBalances(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/item-summary-balance/item-summary-balance-list', {replace: true});
      window.location.reload()
    }
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchItemSummaryBalances({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchItemSummaryBalanceParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (warehouseFilter) {
      params.warehouse_ref = warehouseFilter;
    }

    if (itemFilter) {
      params.item_ref = itemFilter;
    }

    if (uomFilter) {
      params.uom_ref = uomFilter;
    }

    if (stockFilter !== undefined) {
      params.has_stock = stockFilter;
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    warehouseFilter,
    itemFilter,
    uomFilter,
    stockFilter,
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
      warehouse_ref: warehouseFilter,
      item_ref: itemFilter,
      uom_ref: uomFilter,
      has_stock: stockFilter,
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchItemSummaryBalanceParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setSearchText(tempFilters.name || '');
    setWarehouseFilter(tempFilters.warehouse_ref || '');
    setItemFilter(tempFilters.item_ref || '');
    setUomFilter(tempFilters.uom_ref || '');
    setStockFilter(tempFilters.has_stock);

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchItemSummaryBalanceParams = {
      page: 1,
      limit: pageSize,
      name: '',
      warehouse_ref: '',
      item_ref: '',
      uom_ref: '',
      has_stock: undefined,
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setWarehouseFilter('');
    setItemFilter('');
    setUomFilter('');
    setStockFilter(undefined);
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
    navigate(`/dashboard/item-summary-balance/item-summary-balance-list/${name}/edit-item-summary-balance`);
  };

  // Handle view
  const handleView = (name: string) => {
    navigate(`/dashboard/item-summary-balance/item-summary-balance-list/${name}/view`);
  };

  // Handle delete
  const handleDelete = async (name: string,) => {
    try {
      await dispatch(deleteItemSummaryBalance(name.toString())).unwrap();
      message.success(`Item Summary Balance ${name} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Item Summary Balance Deleted Successfully',
        message: `Item Summary Balance "${name}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete Item Summary Balance data.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique warehouses for filter
  const uniqueWarehouses = Array.from(
    new Set(itemSummaryBalances.map((b) => b.warehouse_ref).filter(Boolean))
  ).sort();

  // Get unique items for filter
  const uniqueItems = Array.from(
    new Set(itemSummaryBalances.map((b) => b.item_ref).filter(Boolean))
  ).sort();

  // Get unique UOMs for filter
  const uniqueUOMs = Array.from(
    new Set(itemSummaryBalances.map((b) => b.uom_ref).filter(Boolean))
  ).sort();

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format number with thousand separator
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('id-ID').format(num);
  };

  // Calculate statistics
  const statistics = {
    totalItems: itemSummaryBalances.length,
    totalStock: itemSummaryBalances.reduce((sum, b) => sum + b.actual_qty, 0),
    totalValue: itemSummaryBalances.reduce((sum, b) => sum + b.stock_total_value, 0),
    itemsWithStock: itemSummaryBalances.filter((b) => b.actual_qty > 0).length,
  };

  // Render stock status badge
  const renderStockStatus = (actualQty: number, reservedQty: number) => {
    if (actualQty === 0) {
      return (
        <Tag
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            color: 'var(--theme-red-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
          icon={<WarningOutlined />}
        >
          Out of Stock
        </Tag>
      );
    } else if (actualQty <= 10) {
      return (
        <Tag
          style={{
            background: 'rgba(251, 146, 60, 0.1)',
            color: 'var(--theme-orange-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
          icon={<WarningOutlined />}
        >
          Low Stock
        </Tag>
      );
    } else {
      return (
        <Tag
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            color: 'var(--theme-emerald-500)',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 12px',
            fontWeight: 500,
          }}
          icon={<CheckCircleOutlined />}
        >
          In Stock
        </Tag>
      );
    }
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'warehouse_ref',
      label: 'Warehouse',
      icon: <ShopOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All warehouses"
          style={{ width: '100%' }}
          value={tempFilters.warehouse_ref || undefined}
          onChange={(value) => handleTempFilterChange('warehouse_ref', value)}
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
          {uniqueWarehouses && uniqueWarehouses.length > 0 ? (
            uniqueWarehouses.map((warehouse) => (
              <Option key={warehouse} value={warehouse}>
                {warehouse}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No warehouses available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by warehouse',
    },
    {
      key: 'item_ref',
      label: 'Item',
      icon: <InboxOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All items"
          style={{ width: '100%' }}
          value={tempFilters.item_ref || undefined}
          onChange={(value) => handleTempFilterChange('item_ref', value)}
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
          {uniqueItems && uniqueItems.length > 0 ? (
            uniqueItems.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No items available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by item',
    },
    {
      key: 'uom_ref',
      label: 'Unit of Measure',
      icon: <TagOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All UOMs"
          style={{ width: '100%' }}
          value={tempFilters.uom_ref || undefined}
          onChange={(value) => handleTempFilterChange('uom_ref', value)}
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
      key: 'has_stock',
      label: 'Stock Availability',
      icon: <BoxPlotOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All stock status"
          style={{ width: '100%' }}
          value={tempFilters.has_stock}
          onChange={(value) => handleTempFilterChange('has_stock', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value={true}>In Stock</Option>
          <Option value={false}>Out of Stock</Option>
        </Select>
      ),
      helpText: 'Filter by stock availability',
    },
  ];

  const allColumns = [
    {
      title: 'Item',
      key: 'item',
      width: '18%',
      render: (_: any, record: ItemSummaryBalance) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              background:
                record.actual_qty > 0
                  ? 'linear-gradient(135deg, #10b981, #059669)'
                  : 'linear-gradient(135deg, #ef4444, #dc2626)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
              fontWeight: 600,
            }}
          >
            <InboxOutlined />
          </div>
          <div>
            <div
              style={{
                color: 'var(--theme-text-primary)',
                fontWeight: 500,
                marginBottom: '2px',
              }}
            >
              {record.item_ref}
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
      title: 'Warehouse',
      dataIndex: 'warehouse_ref',
      key: 'warehouse_ref',
      width: '15%',
      render: (warehouse: string) => (
        <Tag
          color="blue"
          style={{
            borderRadius: '6px',
            fontWeight: 500,
            padding: '4px 12px',
          }}
        >
          {warehouse}
        </Tag>
      ),
    },
    {
      title: 'UOM',
      dataIndex: 'uom_ref',
      key: 'uom_ref',
      width: '8%',
      render: (uom: string) => (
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
          {uom}
        </Tag>
      ),
    },
    {
      title: 'Actual Qty',
      dataIndex: 'actual_qty',
      key: 'actual_qty',
      width: '10%',
      render: (qty: number) => (
        <div
          style={{
            color: qty > 0 ? 'var(--theme-emerald-500)' : 'var(--theme-red-500)',
            fontWeight: 600,
            fontSize: '15px',
          }}
        >
          {formatNumber(qty)}
        </div>
      ),
    },
    {
      title: 'Reserved Qty',
      dataIndex: 'reserved_qty',
      key: 'reserved_qty',
      width: '10%',
      render: (qty: number) => (
        <div style={{ color: 'var(--theme-text-secondary)', fontWeight: 500 }}>
          {formatNumber(qty)}
        </div>
      ),
    },
    {
      title: 'Ordered Qty',
      dataIndex: 'ordered_qty',
      key: 'ordered_qty',
      width: '10%',
      render: (qty: number) => (
        <div style={{ color: 'var(--theme-text-secondary)', fontWeight: 500 }}>
          {formatNumber(qty)}
        </div>
      ),
    },
    {
      title: 'Projected Qty',
      dataIndex: 'projected_qty',
      key: 'projected_qty',
      width: '10%',
      render: (qty: number) => (
        <div style={{ color: 'var(--theme-blue-500)', fontWeight: 600 }}>
          {formatNumber(qty)}
        </div>
      ),
    },
    {
      title: 'Stock Value',
      dataIndex: 'stock_total_value',
      key: 'stock_total_value',
      width: '12%',
      render: (value: number) => (
        <div
          style={{
            color: 'var(--theme-text-primary)',
            fontWeight: 600,
          }}
        >
          {formatCurrency(value)}
        </div>
      ),
    },
    {
  title: 'Requested Qty',
  dataIndex: 'requested_qty',
  key: 'requested_qty',
  width: '10%',
  render: (qty: number) => (
    <div style={{ color: 'var(--theme-text-secondary)', fontWeight: 500 }}>
      {formatNumber(qty)}
    </div>
  ),
},
{
  title: 'Planned Qty',
  dataIndex: 'planned_qty',
  key: 'planned_qty',
  width: '10%',
  render: (qty: number) => (
    <div style={{ color: 'var(--theme-text-secondary)', fontWeight: 500 }}>
      {formatNumber(qty)}
    </div>
  ),
},
{
  title: 'Valuation Rate',
  dataIndex: 'valuation_rate',
  key: 'valuation_rate',
  width: '12%',
  render: (value: number) => (
    <div style={{ color: 'var(--theme-text-primary)', fontWeight: 600 }}>
      {formatCurrency(value)}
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

    {
      title: 'Status',
      key: 'status',
      width: '10%',
      render: (_: any, record: ItemSummaryBalance) =>
        renderStockStatus(record.actual_qty, record.reserved_qty),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      render: (_: any, record: ItemSummaryBalance) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => record.name && handleView(record.name),
          },
          {
            key: 'edit',
            label: 'Edit Balance',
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
  const visibleKeys = columnConfig.filter((c) => c.visible).map((c) => c.key);

  const filtered = allColumns.filter((col: any) => visibleKeys.includes(col.key));

  // action selalu terakhir
  const actionColumn = filtered.find((col: any) => col.key === 'action');
  const otherColumns = filtered.filter((col: any) => col.key !== 'action');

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
                Item Summary Balance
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
                <span>Inventory</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>
                  Item Summary Balance
                </span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/item-summary-balance/item-summary-balance-list/add-item-summary-balance')}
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
              Add Balance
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
                title="Total Items"
                value={statistics.totalItems}
                prefix={<InboxOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Total Stock Qty"
                value={formatNumber(statistics.totalStock)}
                prefix={<BoxPlotOutlined style={{ color: 'var(--theme-emerald-500)' }} />}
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
                title="Total Stock Value"
                value={formatCurrency(statistics.totalValue)}
                prefix={<DollarOutlined style={{ color: 'var(--theme-purple-500)' }} />}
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
                title="Items In Stock"
                value={statistics.itemsWithStock}
                suffix={`/ ${statistics.totalItems}`}
                prefix={
                  <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
                }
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
                placeholder="Search balance..."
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
  storageKey="item-summary-balance-list-columns"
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
                {filters.warehouse_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, warehouse_ref: '' }));
                      setWarehouseFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Warehouse: {filters.warehouse_ref}
                  </Tag>
                )}
                {filters.item_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, item_ref: '' }));
                      setItemFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Item: {filters.item_ref}
                  </Tag>
                )}
                {filters.uom_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, uom_ref: '' }));
                      setUomFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    UOM: {filters.uom_ref}
                  </Tag>
                )}
                {filters.has_stock !== undefined && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, has_stock: undefined }));
                      setStockFilter(undefined);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Stock: {filters.has_stock ? 'In Stock' : 'Out of Stock'}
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
              dataSource={itemSummaryBalances}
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

export default ItemSummaryBalanceList;