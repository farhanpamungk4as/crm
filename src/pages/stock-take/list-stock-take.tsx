// pages/StockTake/StockTakeList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, DatePicker, Badge } from 'antd';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import {
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  SettingOutlined,
  PlusOutlined,
  EyeOutlined,
  CalendarOutlined,
  ClearOutlined,
  TagOutlined,
  BranchesOutlined,
  UserOutlined,
  EnvironmentOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterCondition, type FilterFieldOption } from '../../components/filterfrappe';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchStockTakes } from '../../store/slices/stockTakeSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { useNavigate } from 'react-router-dom';
import type { StockTake } from '../../types/stockTake';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';
import ExcelExport, { type ExportFieldGroup } from '../../components/ExcelExport';

const STORAGE_KEYS = {
  FILTERS: 'stock-take-list-filters',
  COLUMNS: 'stock-take-list-columns',
  PAGE_SIZE: 'stock-take-list-pagesize',
};

const saveToLocalStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const loadFromLocalStorage = (key: string, defaultValue: any) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return defaultValue;
  }
};

const { Search } = Input;
const { RangePicker } = DatePicker;

export interface FetchStockTakeParams {
  page?: number;
  limit?: number;
  name?: string;
  division_ref?: string;
  warehouse?: string;
  from_date?: string;
  to_date?: string;
  status?: string;
}

const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  { key: 'name', title: 'Stock Take', visible: true, isDefault: true },
  { key: 'warehouse', title: 'Warehouse', visible: true, isDefault: true },
  { key: 'division', title: 'Division', visible: true, isDefault: true },
  { key: 'transaction_date', title: 'Transaction Date', visible: true, isDefault: true },
  { key: 'total_items', title: 'Total Items', visible: true, isDefault: true },
  { key: 'variance', title: 'Variance', visible: true, isDefault: true },
  { key: 'status', title: 'Status', visible: true, isDefault: true },
  { key: 'created_at', title: 'Created At', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  { key: 'created_by', title: 'Created By', visible: false, isDefault: false },
  { key: 'updated_by', title: 'Updated By', visible: false, isDefault: false },
  { key: 'total_system_qty', title: 'System Qty', visible: false, isDefault: false },
  { key: 'total_physical_qty', title: 'Physical Qty', visible: false, isDefault: false },
];

const STOCK_TAKE_EXPORT_FIELD_GROUPS: ExportFieldGroup[] = [
  {
    groupName: '📋 Stock Take Information',
    fields: [
      { key: 'name', label: 'Stock Take Name', defaultSelected: true },
      { key: 'division_ref', label: 'Division Ref', defaultSelected: true },
      { key: 'warehouse', label: 'Warehouse', defaultSelected: true },
      { 
        key: 'transaction_date', 
        label: 'Transaction Date', 
        defaultSelected: true,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { key: 'status', label: 'Status', defaultSelected: true },
      { key: 'remarks', label: 'Remarks', defaultSelected: false },
      { key: 'total_items', label: 'Total Items', defaultSelected: true },
      { key: 'total_system_qty', label: 'Total System Qty', defaultSelected: true },
      { key: 'total_physical_qty', label: 'Total Physical Qty', defaultSelected: true },
      { key: 'total_variance_qty', label: 'Total Variance Qty', defaultSelected: true },
      { key: 'created_by', label: 'Created By', defaultSelected: false },
      { key: 'updated_by', label: 'Updated By', defaultSelected: false },
      { 
        key: 'created_at', 
        label: 'Created At', 
        defaultSelected: false,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
      { 
        key: 'updated_at', 
        label: 'Updated At', 
        defaultSelected: false,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
      },
    ],
  },
  {
    groupName: '📦 Stock Take Details',
    groupKey: 'details',
    isNestedArray: true,
    fields: [
      { key: 'item_ref', label: 'Item Ref', defaultSelected: true },
      { key: 'item_name', label: 'Item Name', defaultSelected: true },
      { key: 'uom', label: 'UOM', defaultSelected: true },
      { 
        key: 'system_qty', 
        label: 'System Qty', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'physical_count', 
        label: 'Physical Count', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'variance_qty', 
        label: 'Variance Qty', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'remarks', label: 'Remarks', defaultSelected: false },
    ],
  },
];

const StockTakeList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { stockTakes, loading, error, pagination } = useAppSelector((state) => state.stockTake);
  const { divisions } = useAppSelector((state) => state.division);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);

  const [pageSize, setPageSize] = useState(
    loadFromLocalStorage(STORAGE_KEYS.PAGE_SIZE, 10)
  );

  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(() => {
    const saved = loadFromLocalStorage(STORAGE_KEYS.COLUMNS, null);
    return saved || INITIAL_COLUMN_CONFIG;
  });

  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>(() => {
    const saved = loadFromLocalStorage(STORAGE_KEYS.FILTERS, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
    payload?: any;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
    payload: undefined,
  });

  const debouncedFetch = useCallback(
    debounce((params: FetchStockTakeParams) => {
      dispatch(fetchStockTakes(params));
    }, 500),
    [dispatch]
  );

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.FILTERS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
          console.warn('Corrupt filter data in localStorage, clearing...');
          localStorage.removeItem(STORAGE_KEYS.FILTERS);
          setFilterConditions([]);
        }
      } catch (error) {
        console.error('Error parsing filter data, clearing...', error);
        localStorage.removeItem(STORAGE_KEYS.FILTERS);
        setFilterConditions([]);
      }
    }
  }, []);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.FILTERS, filterConditions);
  }, [filterConditions]);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.PAGE_SIZE, pageSize);
  }, [pageSize]);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.COLUMNS, columnConfig);
  }, [columnConfig]);

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/stock-take/stock-take-list');
    }
  };

  useEffect(() => {
    dispatch(fetchStockTakes({ page: currentPage, limit: pageSize }));
    dispatch(fetchDivisions({ limit: 1000 }));
  }, []);

  useEffect(() => {
    const params = buildQueryParamsFromConditions(filterConditions);
    debouncedFetch(params);
    return () => debouncedFetch.cancel();
  }, [currentPage, pageSize, searchText, filterConditions, debouncedFetch]);

  useEffect(() => {
    if (error) message.error(error);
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

  const handleApplyFilters = (conditions: FilterCondition[]) => {
    setFilterConditions(conditions);
    setCurrentPage(1);
    setFilterPopoverVisible(false);
    message.success('Filters applied successfully');
  };

  const handleResetFilters = () => {
    setFilterConditions([]);
    setSearchText('');
    setCurrentPage(1);
    setFilterPopoverVisible(false);
    localStorage.removeItem(STORAGE_KEYS.FILTERS);
    message.info('Filters reset successfully');
  };

  const handleResetColumns = () => {
    setColumnConfig(INITIAL_COLUMN_CONFIG);
    localStorage.removeItem(STORAGE_KEYS.COLUMNS);
    message.info('Column configuration reset to default');
  };

  const handleColumnConfigChange = (newConfig: ColumnConfig[]) => setColumnConfig(newConfig);

  const activeFiltersCount = Array.isArray(filterConditions) ? filterConditions.length : 0;

  const handleView = (id: string) => {
    navigate(`/dashboard/stock-take/stock-take-list/${id}/view`);
  };

  const selectedStockTakesData = useMemo(() => {
    return stockTakes.filter(st => selectedRowKeys.includes(st.name));
  }, [stockTakes, selectedRowKeys]);

  const buildQueryParamsFromConditions = (conditions: FilterCondition[]): FetchStockTakeParams => {
    const params: any = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (!Array.isArray(conditions)) {
      console.warn('Filter conditions is not an array:', conditions);
      return params;
    }

    conditions.forEach((condition) => {
      const { field, operator, value } = condition;

      const isValueValid = value !== null && value !== undefined && value !== '';
      const isOperatorWithoutValue = ['is_empty', 'is_not_empty'].includes(operator);

      if (!field || !operator || (!isValueValid && !isOperatorWithoutValue)) {
        return;
      }

      switch (operator) {
        case 'equals':
          params[field] = value;
          break;
        case 'between':
          if (Array.isArray(value) && value.length === 2) {
            if (field === 'transaction_date' || field.includes('date')) {
              params.from_date = value[0];
              params.to_date = value[1];
            }
          }
          break;
        default:
          params[field] = value;
      }
    });

    return params;
  };

  const renderStatus = (status: string) => {
    const statusColors: { [key: string]: { color: string; bg: string } } = {
      draft: { color: 'var(--theme-slate-600)', bg: 'rgba(100, 116, 139, 0.1)' },
      submitted: { color: 'var(--theme-blue-500)', bg: 'rgba(59, 130, 246, 0.1)' },
      cancelled: { color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
    };

    const style = statusColors[status?.toLowerCase()] || statusColors['draft'];

    return (
      <Tag
        style={{
          background: style.bg,
          color: style.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
          textTransform: 'capitalize',
        }}
      >
        {status}
      </Tag>
    );
  };

  const filterFields: FilterFieldOption[] = [
    {
      key: 'from_date',
      label: 'From Date',
      type: 'date',
      operators: ['equals'],
    },
    {
      key: 'to_date',
      label: 'To Date',
      type: 'date',
      operators: ['equals'],
    },
    {
      key: 'division_ref',
      label: 'Division',
      type: 'select',
      operators: ['equals'],
      options: divisions.map((div) => ({
        label: div.division_name || div.name,
        value: div.division_code,
      })),
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      operators: ['equals'],
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Submitted', value: 'submitted' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
  ];

  const allColumns = [
    {
      title: 'Stock Take',
      dataIndex: 'name',
      key: 'name',
      width: '20%',
      render: (text: string, record: StockTake) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              background:
                record.status === 'draft'
                  ? 'linear-gradient(135deg, #10b981, #059669)'
                  : 'linear-gradient(135deg, #6b7280, #4b5563)',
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
            //   onClick={() => handleEdit(record.name)}
              style={{ 
                color: 'var(--theme-blue-600)', 
                fontWeight: 500, 
                marginBottom: '2px',
                cursor: 'pointer',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.textDecoration = 'underline';
                e.currentTarget.style.color = 'var(--theme-blue-700)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.textDecoration = 'none';
                e.currentTarget.style.color = 'var(--theme-blue-600)';
              }}
            >
              {text}
            </div>
            <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
              {record.warehouse || '-'}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Warehouse',
      dataIndex: 'warehouse',
      key: 'warehouse',
      width: '15%',
      render: (warehouse: string) => (
        <Tag color="blue" style={{ borderRadius: '6px', fontWeight: 500, padding: '4px 12px' }}>
          {warehouse}
        </Tag>
      ),
    },
    {
      title: 'Division',
      dataIndex: 'division_ref',
      key: 'division',
      width: '15%',
      render: (division: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>{division || '-'}</span>
      ),
    },
    {
      title: 'Transaction Date',
      dataIndex: 'transaction_date',
      key: 'transaction_date',
      width: '12%',
      render: (date: string) => (
        <div style={{ color: 'var(--theme-text-primary)' }}>
          {date ? dayjs(date).format('DD MMM YYYY') : '-'}
        </div>
      ),
    },
    {
      title: 'Total Items',
      dataIndex: 'total_items',
      key: 'total_items',
      width: '10%',
      render: (total: number) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              color: '#fff',
              fontWeight: 600,
            }}
          >
            {total || 0}
          </div>
          <span style={{ color: 'var(--theme-text-secondary)', fontSize: '13px' }}>
            {total === 1 ? 'item' : 'items'}
          </span>
        </div>
      ),
    },
    {
      title: 'Variance',
      key: 'variance',
      width: '12%',
      render: (_: any, record: StockTake) => {
        const variance = record.total_variance_qty || 0;
        const color = variance > 0 ? 'var(--theme-emerald-500)' : variance < 0 ? 'var(--theme-red-500)' : 'var(--theme-text-secondary)';
        return (
          <span style={{ color, fontWeight: 500 }}>
            {variance > 0 ? '+' : ''}{variance.toLocaleString()}
          </span>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: '10%',
      render: (status: string) => renderStatus(status),
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      width: '13%',
      render: (date: string) => (
        <div style={{ color: 'var(--theme-text-primary)' }}>
          {date ? dayjs(date).format('DD MMM YYYY HH:mm') : '-'}
        </div>
      ),
    },
    {
      title: 'Created By',
      dataIndex: 'created_by',
      key: 'created_by',
      width: '12%',
      render: (v: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{v || '-'}</span>,
    },
    {
      title: 'Updated By',
      dataIndex: 'updated_by',
      key: 'updated_by',
      width: '12%',
      render: (v: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{v || '-'}</span>,
    },
    {
      title: 'System Qty',
      dataIndex: 'total_system_qty',
      key: 'total_system_qty',
      width: '12%',
      render: (v: number) => <span style={{ fontFamily: 'monospace' }}>{v?.toLocaleString() || 0}</span>,
    },
    {
      title: 'Physical Qty',
      dataIndex: 'total_physical_qty',
      key: 'total_physical_qty',
      width: '12%',
      render: (v: number) => <span style={{ fontFamily: 'monospace' }}>{v?.toLocaleString() || 0}</span>,
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      fixed: 'right' as const,
      render: (_: any, record: StockTake) => {
        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleView(record.name)}
              style={{
                borderColor: 'var(--theme-border-primary)',
                background: 'var(--theme-bg-secondary)',
                color: 'var(--theme-blue-500)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              View
            </Button>
          </div>
        );
      },
    },
  ];

  const visibleColumns = useMemo(() => {
    const visibleKeys = columnConfig.filter((c) => c.visible).map((c) => c.key);
    const filtered = allColumns.filter((col) => visibleKeys.includes(col.key as string));

    const actionColumn = filtered.find((col) => col.key === 'action');
    const otherColumns = filtered.filter((col) => col.key !== 'action');

    return actionColumn ? [...otherColumns, actionColumn] : otherColumns;
  }, [columnConfig, allColumns]);

  return (
    <div className="flex h-screen theme-bg-primary">
      <Sidebar />

      <div className="flex-1 overflow-auto flex flex-col">
        <Navbar />

        <div style={{ flex: 1, padding: '24px', background: 'var(--theme-bg-primary)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
            <div>
              <h1 style={{ color: 'var(--theme-text-primary)', fontSize: '32px', fontWeight: 600, margin: '16px 0 8px 0' }}>
                Stock Take List
              </h1>
              <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '14px', display: 'flex', gap: '8px' }}>
                <span>Dashboard</span>
                <span>•</span>
                <span>Stock Take</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate('/dashboard/stock-take/stock-take-list/add-stock-take')}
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
                Add Stock Take
              </Button>
            </div>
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
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
              <Search
                placeholder="Search Stock Take..."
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
                storageKey="stock-take-list-columns"
                maxHeight={320}
              />

              <Button
                icon={<ClearOutlined />}
                onClick={handleResetColumns}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-secondary)',
                }}
                title="Reset columns to default"
              >
                Reset Columns
              </Button>

              <FilterPopover
                fields={filterFields}
                visible={filterPopoverVisible}
                onVisibleChange={setFilterPopoverVisible}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                activeFiltersCount={activeFiltersCount}
                width={680}
                placement="bottomRight"
                initialConditions={filterConditions}
              />

              <ExcelExport
                data={selectedStockTakesData}
                fieldGroups={STOCK_TAKE_EXPORT_FIELD_GROUPS}
                filename="StockTake_Export"
                sheetName="Stock Take Data"
                disabled={selectedRowKeys.length === 0}
                buttonText={selectedRowKeys.length > 0 ? `Export (${selectedRowKeys.length})` : 'Export'}
                modalTitle="Export Stock Take Data to Excel"
              />

              <Badge count="SOON" offset={[-10, -1]} style={{ backgroundColor: '#999', fontSize: '10px' }}>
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

            {selectedRowKeys.length > 0 && (
              <div style={{ 
                marginBottom: '16px', 
                padding: '12px 16px', 
                background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)', 
                border: '1px solid #BFDBFE',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <span style={{ color: '#1E40AF', fontWeight: 600 }}>
                  ✓ {selectedRowKeys.length} Stock Take(s) selected
                </span>
                <Button 
                  type="link" 
                  size="small" 
                  onClick={() => setSelectedRowKeys([])}
                  style={{ color: '#DC2626', fontWeight: 500 }}
                >
                  Clear Selection
                </Button>
              </div>
            )}

            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
                preserveSelectedRowKeys: true,
              }}
              columns={visibleColumns as any}
              dataSource={stockTakes}
              loading={loading}
              rowKey={(record: any) => record?.name}
              pagination={{
                total: pagination?.total || 0,
                current: currentPage,
                pageSize: pageSize,
                showSizeChanger: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
                onChange: handleTableChange,
                onShowSizeChange: (_, size) => handleTableChange(1, size),
              }}
              style={{ background: 'transparent' }}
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
        payload={modalConfig.payload}
      />
    </div>
  );
};

export default StockTakeList;