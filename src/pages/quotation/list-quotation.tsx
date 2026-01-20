// pages/Quotation/QuotationList.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Table, Tag, Button, Input, Select, message, Dropdown, DatePicker, Badge } from 'antd';
import {
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  SettingOutlined,
  MoreOutlined,
  PlusOutlined,
  EditOutlined,
  EyeOutlined,
  DeleteOutlined,
  CalendarOutlined,
  ShoppingCartOutlined,
  ClearOutlined,
  SendOutlined,
  CheckCircleOutlined,
  SortAscendingOutlined,
  SortDescendingOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterFieldOption, type FilterCondition } from '../../components/filterfrappe';
import ColumnSelector, { type ColumnConfig } from '../../components/ColumnSelector';
import ActionDropdown from '../../components/ActionDropdown';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { 
  fetchQuotations, 
  deleteQuotation,
  bulkSubmitQuotations,
  bulkPartialProceedQuotations,
  bulkReadyToSyncQuotations 
} from '../../store/slices/quotationSlice';
import { fetchBranches } from '../../store/slices/branchSlice';
import { fetchCustomers } from '../../store/slices/customerSlice';
import { fetchDivisions } from '../../store/slices/divisionsSlice';
import { useNavigate } from 'react-router-dom';
import type { Quotation } from '../../types/quotation';
import type { MenuProps, TableColumnsType } from 'antd';
import { debounce } from 'lodash';
import Modal from '../../components/Modal';
import dayjs, { Dayjs } from 'dayjs';
import { fetchSalesPersons } from '../../store/slices/salesPersonSlice';
import ExcelExport, { type ExportFieldGroup } from '../../components/ExcelExport';


const STORAGE_KEYS = {
  FILTERS: 'quotation-list-filters',
  COLUMNS: 'quotation-list-columns',
  PAGE_SIZE: 'quotation-list-pagesize',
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
const { Option } = Select;
const { RangePicker } = DatePicker;

// Interface sesuai backend
export interface FetchQuotationParams {
  page?: number;
  limit?: number;
  from_date?: string;
  to_date?: string;
  name?: string;
  branch_ref?: string;
  customer_ref?: string;
  division_ref?: string;
  docstatus_id?: number;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
  [key: string]: any; // Allow dynamic keys for advanced filters
}

// Operator labels
const operatorLabels: { [key: string]: string } = {
  equals: 'Equals',
  not_equals: 'Not Equals',
  contains: 'Contains',
  not_contains: 'Does Not Contain',
  starts_with: 'Starts With',
  ends_with: 'Ends With',
  is_empty: 'Is Empty',
  is_not_empty: 'Is Not Empty',
  greater_than: 'Greater Than',
  less_than: 'Less Than',
  greater_than_or_equal: 'Greater Than or Equal',
  less_than_or_equal: 'Less Than or Equal',
  between: 'Between',
  in: 'Is In',
  not_in: 'Is Not In',
  after: 'After',
  before: 'Before',
  last_n_days: 'Last N Days',
  next_n_days: 'Next N Days',
};

// Initial column configuration - Default columns shown by default
// Additional columns can be enabled by user
const INITIAL_COLUMN_CONFIG: ColumnConfig[] = [
  // Default columns (visible by default)
  { key: 'name', title: 'Quotation', visible: true, isDefault: true },
  { key: 'docstatus_id', title: 'Status', visible: true, isDefault: true },
  { key: 'customer_name', title: 'Customer', visible: true, isDefault: true },
  { key: 'branch_division', title: 'Branch & Division', visible: true, isDefault: true },
  { key: 'total_quantity', title: 'Total Qty', visible: true, isDefault: true },
  { key: 'grand_total', title: 'Grand Total', visible: true, isDefault: true },
  { key: 'stock_status', title: 'Stock Status', visible: true, isDefault: true },
  { key: 'sync_status', title: 'Sync Status', visible: true, isDefault: true },
  { key: 'action', title: 'Actions', visible: true, locked: true, isDefault: true },
  
  // Additional columns (hidden by default, user can enable)
  { key: 'transaction_date', title: 'Transaction Date', visible: false, isDefault: false },
  { key: 'valid_till', title: 'Valid Till', visible: false, isDefault: false },
  { key: 'customer_ref', title: 'Customer Code', visible: false, isDefault: false },
  { key: 'branch_ref', title: 'Branch', visible: false, isDefault: false },
  { key: 'branch_code', title: 'Branch Code', visible: false, isDefault: false },
  { key: 'division_ref', title: 'Division', visible: false, isDefault: false },
  { key: 'division_code', title: 'Division Code', visible: false, isDefault: false },
  { key: 'branch_and_division_code', title: 'Branch & Division Code', visible: false, isDefault: false },
  { key: 'branch_warehouse', title: 'Warehouse', visible: false, isDefault: false },
  { key: 'sales_person_ref', title: 'Sales Person', visible: false, isDefault: false },
  { key: 'sfa_reference_number', title: 'SFA Reference', visible: false, isDefault: false },
  { key: 'customer_po_number', title: 'Customer P0 Number', visible: false, isDefault: false },
  { key: 'price_list_ref', title: 'Price List', visible: false, isDefault: false },
  { key: 'total', title: 'Subtotal', visible: false, isDefault: false },
  { key: 'sales_taxes_and_charges_ref', title: 'Tax Type', visible: false, isDefault: false },
  { key: 'sales_taxes_and_charges_rate', title: 'Tax Rate (%)', visible: false, isDefault: false },
  { key: 'total_taxes_and_charges', title: 'Total Tax', visible: false, isDefault: false },
  { key: 'discount_percentage', title: 'Discount (%)', visible: false, isDefault: false },
  { key: 'discount_amount', title: 'Discount Amount', visible: false, isDefault: false },
  { key: 'total_amount_after_discount', title: 'Amount After Discount', visible: false, isDefault: false },
  { key: 'grand_total_after_discount', title: 'Grand Total After Discount', visible: false, isDefault: false },
  { key: 'address_ref', title: 'Address', visible: false, isDefault: false },
  { key: 'pjp_id', title: 'PJP ID', visible: false, isDefault: false },
  { key: 'customer_service_level', title: 'Service Level', visible: false, isDefault: false },
  { key: 'promo_sync_status', title: 'Promo Sync Status', visible: false, isDefault: false },
  { key: 'created_at', title: 'Created At', visible: false, isDefault: false },
  { key: 'updated_at', title: 'Updated At', visible: false, isDefault: false },
  { key: 'sales_person_name', title: 'Sales Person Name', visible: false, isDefault: false },
  
];

// Tambahkan setelah INITIAL_COLUMN_CONFIG dan sebelum QuotationList component
const QUOTATION_EXPORT_FIELD_GROUPS: ExportFieldGroup[] = [
  {
    groupName: '📋 Quotation Information',
    fields: [
      { key: 'id', label: 'ID', defaultSelected: true },
      { key: 'name', label: 'Quotation', defaultSelected: true },
      { 
        key: 'transaction_date', 
        label: 'Transaction Date', 
        defaultSelected: true,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { 
        key: 'valid_till', 
        label: 'Valid Till', 
        defaultSelected: true,
        render: (value: any) => value ? dayjs(value).format('YYYY-MM-DD') : ''
      },
      { key: 'docstatus_id', label: 'Status', defaultSelected: true },
      { key: 'sync_status', label: 'Sync Status', defaultSelected: true },
      { key: 'stock_status', label: 'Stock Status', defaultSelected: true },
      { key: 'sales_order_id', label: 'Sales Order ID', defaultSelected: false },
      { key: 'sales_order_status', label: 'Sales Order Status', defaultSelected: false },
      { key: 'sales_order_progress', label: 'Sales Order Progress', defaultSelected: false },
      { key: 'sfa_reference_number', label: 'SFA Reference', defaultSelected: false },
      { key: 'customer_po_number', label: 'Customer PO Number', defaultSelected: false },
      { key: 'pjp_id', label: 'PJP ID', defaultSelected: false },
      { 
        key: 'is_promotion_calculated_manually', 
        label: 'Manual Promo Calc', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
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
  groupName: '👤 Customer Information',
  fields: [
    { 
      key: 'customer_name',     // ✅ Ambil dari key customer_name
      label: 'Customer Name',   // ✅ Tampilkan sebagai "Customer Name"
      defaultSelected: true 
    },
    { 
      key: 'customer_ref',      // ✅ Ambil dari key customer_ref
      label: 'Customer Code',   // ✅ Tampilkan sebagai "Customer Code"
      defaultSelected: true 
    },
    { 
      key: 'address_ref', 
      label: 'Address Ref', 
      defaultSelected: false 
    },
    { 
      key: 'address_code', 
      label: 'Address Code', 
      defaultSelected: false 
    },
  ],
},
  {
    groupName: '🏢 Branch & Division',
    fields: [
      { key: 'branch_ref', label: 'Branch Ref', defaultSelected: true },
      { key: 'branch_name', label: 'Branch Name', defaultSelected: true },
      { key: 'branch_code', label: 'Branch Code', defaultSelected: false },
      { key: 'division_ref', label: 'Division Ref', defaultSelected: true },
      { key: 'division_name', label: 'Division Name', defaultSelected: true },
      { key: 'division_code', label: 'Division Code', defaultSelected: false },
      { key: 'branch_and_division_code', label: 'Branch & Division Code', defaultSelected: false },
      { key: 'branch_warehouse', label: 'Warehouse', defaultSelected: false },
    ],
  },
  {
    groupName: '💰 Pricing & Amounts',
    fields: [
      { 
        key: 'total_quantity', 
        label: 'Total Quantity', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'total', 
        label: 'Subtotal', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'grand_total', 
        label: 'Grand Total', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'price_list_ref', label: 'Price List Ref', defaultSelected: false },
      { key: 'price_list_code', label: 'Price List Code', defaultSelected: false },
      { key: 'sales_taxes_and_charges_ref', label: 'Tax Type Ref', defaultSelected: false },
      { key: 'sales_taxes_and_charges_code', label: 'Tax Type Code', defaultSelected: false },
      { 
        key: 'sales_taxes_and_charges_rate', 
        label: 'Tax Rate (%)', 
        defaultSelected: false,
        render: (value: any) => value ? `${value}%` : '0%'
      },
      { 
        key: 'total_taxes_and_charges', 
        label: 'Total Tax', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'apply_additional_discount_on', label: 'Apply Discount On', defaultSelected: false },
      { 
        key: 'discount_percentage', 
        label: 'Discount (%)', 
        defaultSelected: false,
        render: (value: any) => value ? `${value}%` : '0%'
      },
      { 
        key: 'discount_amount', 
        label: 'Discount Amount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'total_amount_after_discount', 
        label: 'Amount After Discount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'grand_total_after_discount', 
        label: 'Grand Total After Discount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
    ],
  },
  {
    groupName: '👨‍💼 Sales Information',
    fields: [
      { key: 'sales_person_ref', label: 'Sales Person Ref', defaultSelected: true },
      { key: 'sales_person_name', label: 'Sales Person Name', defaultSelected: true },
      { key: 'sales_person_code', label: 'Sales Person Code', defaultSelected: false },
    ],
  },
  {
    groupName: '🎁 Quotation Promotions',
    groupKey: 'promotions',
    isNestedArray: true,
    fields: [
      { key: 'name', label: 'Promotion Name', defaultSelected: true },
      { key: 'promotional_scheme', label: 'Promotional Scheme', defaultSelected: true },
      { key: 'promotion_expense_account', label: 'Expense Account', defaultSelected: false },
      { key: 'applied_on', label: 'Applied On', defaultSelected: true },
      { key: 'item_code', label: 'Item Code', defaultSelected: true },
      { key: 'item_group', label: 'Item Group', defaultSelected: false },
      { key: 'applicable_for', label: 'Applicable For', defaultSelected: false },
      { key: 'customer', label: 'Customer', defaultSelected: false },
      { key: 'customer_group', label: 'Customer Group', defaultSelected: false },
      { key: 'territory', label: 'Territory', defaultSelected: false },
      { key: 'price_or_product_discount', label: 'Discount Type', defaultSelected: true },
      { 
        key: 'same_item', 
        label: 'Same Item', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
      { key: 'free_item', label: 'Free Item', defaultSelected: false },
      { key: 'currency', label: 'Currency', defaultSelected: false },
      { key: 'priority', label: 'Priority', defaultSelected: false },
      { 
        key: 'min_qty', 
        label: 'Min Qty', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'max_qty', 
        label: 'Max Qty', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'uom', label: 'UOM', defaultSelected: false },
      { 
        key: 'min_amount', 
        label: 'Min Amount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'max_amount', 
        label: 'Max Amount', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'compare_with_total_qty', 
        label: 'Compare With Total Qty', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
      { 
        key: 'allow_multiplication_for_price_discount', 
        label: 'Allow Multiplication (Price)', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
      { 
        key: 'allow_multiplication_for_product_discount', 
        label: 'Allow Multiplication (Product)', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
      { 
        key: 'calculate_on_previous_row', 
        label: 'Calculate On Previous Row', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
      { 
        key: 'multiple_of_qty', 
        label: 'Multiple Of Qty', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'multiple_of_uom', label: 'Multiple Of UOM', defaultSelected: false },
      { key: 'rate_or_discount', label: 'Rate Or Discount', defaultSelected: false },
      { 
        key: 'rate', 
        label: 'Rate', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'discount_percentage', 
        label: 'Discount (%)', 
        defaultSelected: true,
        render: (value: any) => value ? `${value}%` : '0%'
      },
      { 
        key: 'discount_amount', 
        label: 'Discount Amount', 
        defaultSelected: true,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'quotation_item', label: 'Quotation Item', defaultSelected: false },
      { 
        key: 'free_qty', 
        label: 'Free Qty', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { key: 'free_item_uom', label: 'Free Item UOM', defaultSelected: false },
      { 
        key: 'is_auto_filled', 
        label: 'Auto Filled', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
      { 
        key: 'is_recursive', 
        label: 'Is Recursive', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
      { 
        key: 'recurse_for', 
        label: 'Recurse For', 
        defaultSelected: false,
        render: (value: any) => value ? Number(value).toLocaleString() : '0'
      },
      { 
        key: 'is_bundle_promotion', 
        label: 'Bundle Promotion', 
        defaultSelected: false,
        render: (value: any) => value === 1 ? 'Yes' : 'No'
      },
    ],
  },
];

const QuotationList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { quotations, loading, error, pagination } = useAppSelector((state: any) => state.quotation);
  const { branches, loading: branchesLoading } = useAppSelector((state: any) => state.branch);
  const { customers, loading: customersLoading } = useAppSelector((state: any) => state.customer);
  const { divisions, loading: divisionsLoading } = useAppSelector((state: any) => state.division);
  const { salesPersons, loading: salesPersonsLoading } = useAppSelector((state: any) => state.salesPerson);
  const [customerSearchText, setCustomerSearchText] = useState('');
  const [salesPersonSearchText, setSalesPersonSearchText] = useState('');
  

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  



  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(
    loadFromLocalStorage(STORAGE_KEYS.PAGE_SIZE, 10)
  );
  
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  
  
  
  // Sort state
  const [sortBy, setSortBy] = useState<string>('updated_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [sortPopoverVisible, setSortPopoverVisible] = useState(false);
  
  // Bulk action loading states
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  const [isBulkPartialProceeding, setIsBulkPartialProceeding] = useState(false);
  const [isBulkReadyToSync, setIsBulkReadyToSync] = useState(false);

  const [exportLoading, setExportLoading] = useState(false);
  
  // Confirmation modal state
  const [confirmModalConfig, setConfirmModalConfig] = useState<{
    isOpen: boolean;
    type: 'submit' | 'partial-proceed' | 'ready-to-sync' | null; 
    count: number;
  }>({
    isOpen: false,
    type: null,
    count: 0,
  });

  
  
  // Column visibility state - load from localStorage
  const [columnConfig, setColumnConfig] = useState<ColumnConfig[]>(() => {
    const saved = loadFromLocalStorage(STORAGE_KEYS.COLUMNS, null);
    return saved || INITIAL_COLUMN_CONFIG;
  });
  
  // Filter conditions state - NEW: Dynamic filters like Frappe
  const [filterConditions, setFilterConditions] = useState<FilterCondition[]>(() => {
  const saved = loadFromLocalStorage(STORAGE_KEYS.FILTERS, []);
  // Validasi bahwa saved adalah array
  return Array.isArray(saved) ? saved : [];
});

useEffect(() => {
  const style = document.createElement('style');
  style.textContent = `
    .export-button-wrapper:hover .export-tooltip {
      opacity: 1 !important;
      pointer-events: auto !important;
    }
  `;
  document.head.appendChild(style);
  return () => {
    document.head.removeChild(style);
  };
}, []);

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

  const fetchAllFilteredData = async () => {
  try {
    setExportLoading(true);
    message.loading('Fetching all filtered data...', 0);
    
    // Build params dengan filter yang sama tapi limit 100000
    const params = buildQueryParamsFromConditions(filterConditions);
    const exportParams = {
      ...params,
      page: 1,
      limit: 100000, // Fetch semua data dengan limit maksimal
    };
    
    // Convert array params
    const convertedParams = convertArrayParamsToMultiple(exportParams);
    
    // Fetch data menggunakan dispatch
    const response = await dispatch(fetchQuotations(convertedParams)).unwrap();
    
    message.destroy(); // Remove loading message
    
    // Return data quotations
    return response.data || response.data || [];
  } catch (error) {
    message.destroy();
    console.error('Error fetching export data:', error);
    message.error('Failed to fetch export data');
    return [];
  } finally {
    setExportLoading(false);
  }
};

  // Debounced fetch function
  const debouncedFetch = useCallback(
    debounce(
      (params: FetchQuotationParams) => {
        dispatch(fetchQuotations(params));
      },
      500
    ),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  };

  const convertArrayParamsToMultiple = (params: any) => {
  const converted: any = {};
  
  Object.entries(params).forEach(([key, value]) => {
    // Jika value adalah array dan key berakhiran '_in'
    if (Array.isArray(value) && key.endsWith('_in')) {
      // Biarkan sebagai array, axios akan convert otomatis ke multiple params
      converted[key] = value;
    } else {
      converted[key] = value;
    }
  });
  
  return converted;
};

  const debouncedCustomerSearch = useCallback(
    debounce((value: string) => {
      dispatch(fetchCustomers({ limit: 50, name: value }));
    }, 500),
    [dispatch]
  );

  // Handle customer search
  const handleCustomerSearch = (value: string) => {
    setCustomerSearchText(value);
    if (value) {
      debouncedCustomerSearch(value);
    } else {
      dispatch(fetchCustomers({ limit: 50 })); // Reset ke default
    }
  };

  const debouncedSalesPersonSearch = useCallback(
  debounce((value: string) => {
    if (value) {
      dispatch(fetchSalesPersons({ limit: 50, name: value }));
    } else {
      dispatch(fetchSalesPersons({ limit: 50 })); // Reset ke default jika kosong
    }
  }, 500),
  [dispatch]
);

const handleSalesPersonSearch = (value: string) => {
  setSalesPersonSearchText(value);
  debouncedSalesPersonSearch(value);
};

  // Clear corrupt localStorage data on mount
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

  // Save filter conditions to localStorage
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.FILTERS, filterConditions);
  }, [filterConditions]);

  // Save page size
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.PAGE_SIZE, pageSize);
  }, [pageSize]);

  // Save column config
  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.COLUMNS, columnConfig);
  }, [columnConfig]);

  // Initial fetch - Fetch branches, customers, divisions, and quotations
  useEffect(() => {
    dispatch(fetchBranches({})); // Fetch all branches
    dispatch(fetchCustomers({})); // Fetch all customers
    dispatch(fetchDivisions({})); // Fetch all divisions
    dispatch(fetchSalesPersons({}));
    dispatch(fetchQuotations({ 
      page: currentPage, 
      limit: pageSize,
      sort_by: sortBy,
      sort_dir: sortDir
    }));
  }, []);

  // Function to build query params from filter conditions
  // Function to build query params from filter conditions
// Function to build query params from filter conditions
const buildQueryParamsFromConditions = (conditions: FilterCondition[]): FetchQuotationParams => {
  const params: any = {
    page: currentPage,
    limit: pageSize,
    sort_by: sortBy,
    sort_dir: sortDir,
  };

  // Add search text if present
  if (searchText) {
    params.name = searchText;
  }

  // Safety check: pastikan conditions adalah array
  if (!Array.isArray(conditions)) {
    console.warn('Filter conditions is not an array:', conditions);
    return params;
  }

  console.log('🔍 Processing conditions:', conditions);

  conditions.forEach((condition) => {
    const { field, operator, value } = condition;

    console.log('🔍 Condition:', { field, operator, value, valueType: typeof value });

    // Check if value is valid (allow 0, false, but not null/undefined/empty string)
    const isValueValid = value !== null && value !== undefined && value !== '';
    const isOperatorWithoutValue = ['is_empty', 'is_not_empty'].includes(operator);

    console.log('🔍 Validation:', { isValueValid, isOperatorWithoutValue });

    if (!field || !operator || (!isValueValid && !isOperatorWithoutValue)) {
      console.log('❌ Skipping condition:', { field, operator, value });
      return;
    }

    console.log('✅ Processing condition:', { field, operator, value });

    // Map operator to backend format
    switch (operator) {
      case 'equals':
        params[field] = value;
        console.log('✅ Added equals:', field, '=', value);
        break;
      case 'is':
  if (value === 'NULL') {
    params[`${field}`] = 'NULL';
    console.log('✅ Added is null:', `${field}_null`, '=', true);
  } else if (value === 'NOT_NULL') {
    params[`${field}`] = 'NOT_NULL';
    console.log('✅ Added is not null:', `${field}_not_null`, '=', true);
  }
  break;
      case 'not_equals':
        params[`${field}_ne`] = value;
        break;
      case 'contains':
        params[`${field}_like`] = value;
        break;
      case 'not_contains':
        params[`${field}_not_like`] = value;
        break;
      case 'starts_with':
        params[`${field}_starts`] = value;
        break;
      case 'ends_with':
        params[`${field}_ends`] = value;
        break;
      case 'greater_than':
        params[`${field}_gt`] = value;
        break;
      case 'less_than':
        params[`${field}_lt`] = value;
        break;
      case 'greater_than_or_equal':
        params[`${field}_gte`] = value;
        break;
      case 'less_than_or_equal':
        params[`${field}_lte`] = value;
        break;
      // ✅ CASE 'IN' - KEEP ONLY THIS ONE
       case 'in':
        // ✅ CONVERT single value to array
        const arrayValue = Array.isArray(value) ? value : [value];
        params[`${field}_in`] = arrayValue;
        console.log('✅ Added in:', `${field}_in`, '=', arrayValue);
        break;
      case 'not_in':
        const arrayValueNotIn = Array.isArray(value) ? value : [value];
        params[`${field}_not_in`] = arrayValueNotIn;
        break;
      case 'not_in':
        if (Array.isArray(value)) {
          params[`${field}_not_in`] = value; // Keep as array
        } else {
          params[`${field}_not_in`] = [value];
        }
        break;
      case 'between':
        if (Array.isArray(value) && value.length === 2) {
          if (field === 'transaction_date') {
            params.from_date = value[0];
            params.to_date = value[1];
          } else if (field.includes('date')) {
            params.from_date = value[0];
            params.to_date = value[1];
          } else {
            params[`${field}_min`] = value[0];
            params[`${field}_max`] = value[1];
          }
        }
        break;
      case 'after':
        params[`${field}_after`] = value;
        break;
      case 'before':
        params[`${field}_before`] = value;
        break;
      case 'last_n_days':
        const lastDays = dayjs().subtract(parseInt(value), 'day').format('YYYY-MM-DD');
        params[`${field}_gte`] = lastDays;
        break;
      case 'next_n_days':
        const nextDays = dayjs().add(parseInt(value), 'day').format('YYYY-MM-DD');
        params[`${field}_lte`] = nextDays;
        break;
      case 'is_empty':
        params[`${field}_null`] = true;
        break;
      case 'is_not_empty':
        params[`${field}_not_null`] = true;
        break;
      default:
        params[field] = value;
    }
  });

  console.log('🔍 Final params:', params);

  return params;
};
  // Fetch when filters change
  useEffect(() => {
    const params = buildQueryParamsFromConditions(filterConditions);
    console.log('🔍 Fetch Params:', params);
    const convertedParams = convertArrayParamsToMultiple(params);

    debouncedFetch(convertedParams);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    sortBy,
    sortDir,
    filterConditions,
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

  // Define filter field options for dynamic filtering
  const filterFieldOptions: FilterFieldOption[] = [
  {
    key: 'name',
    label: 'Quotation ID',
    type: 'text',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
  },
  {
  key: 'sales_order_id',
  label: 'Sales Order ID',
  type: 'text',  // ✅ UBAH: dari 'select' ke 'text'
  operators: ['equals', 'is'], // ✅ TETAP: equals untuk input text, is untuk NULL check
  // ✅ HAPUS bagian options ini:
  // options: [
  //   { label: 'Set', value: 'NOT_NULL' },
  //   { label: 'Not Set', value: 'NULL' },
  // ],
},
  {
    key: 'sync_status',
    label: 'Sync Status',
    type: 'select',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
    options: [
      { label: 'Draft', value: 'Draft' },
      { label: 'Not Ready to Sync', value: 'Not Ready to Sync' },
      { label: 'Ready to Sync', value: 'Ready to Sync' },
      { label: 'Synchronized', value: 'Synchronized' },
      { label: 'Frozen or Disabled Customer', value: 'Frozen or Disabled Customer' },
      { label: 'Sync Error', value: 'Sync Error' },
      { label: 'Quotation will not Proceed', value: 'Quotation will not Proceed' },
    ],
  },
  {
    key: 'sales_order_status',
    label: 'Sales Order Status',
    type: 'select',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
    options: [
      { label: 'Awaiting for PJP to Finish', value: 'Awaiting for PJP to Finish' },
      { label: 'Over Limit', value: 'Over Limit' },
      { label: 'Stock Approval', value: 'Stock Approval' },
      { label: 'Sales Order is for Delivery and Billing', value: 'Sales Order is for Delivery and Billing' },
      { label: 'Expired', value: 'Expired' },
      { label: 'Order Not Approved', value: 'Order Not Approved' },
      { label: 'Minimum Purchase Not Met', value: 'Minimum Purchase Not Met' },
      { label: 'Customer is Frozen or Disabled', value: 'Customer is Frozen or Disabled' },
      { label: 'Customer is Currently Blocked', value: 'Customer is Currently Blocked' },
      { label: 'Pending Other Quotations Submission', value: 'Pending Other Quotations Submission' },
    ],
  },
  {
    key: 'grand_total',
    label: 'Grand Total',
    type: 'number',
    operators: ['equals', 'between'], // ✅ TAMBAHKAN: equals dan between saja
  },
  {
    key: 'promo_sync_status',
    label: 'Promo Sync Status',
    type: 'text',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
  },
  {
    key: 'customer_ref',
    label: 'Customer',
    type: 'select',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
    showSearch: true,
    searchPlaceholder: 'Search customer...',
    onSearch: handleCustomerSearch,
    loading: customersLoading,
    options: customers?.map((c: any) => ({ 
      label: `${c.customer} (${c.name})`, 
      value: c.name 
    })) || [],
  },
  {
    key: 'branch', // ✅ Sudah benar
    label: 'Branch',
    type: 'select',
    operators: ['in'], // ✅ Hanya 'in' untuk branch
    options: branches?.map((b: any) => ({ 
      label: b.name, 
      value: b.name 
    })) || [],
  },
  {
    key: 'division_ref',
    label: 'Division',
    type: 'select',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals (bukan 'in')
    options: divisions?.map((d: any) => ({ 
      label: d.name, 
      value: d.name 
    })) || [],
  },
  {
    key: 'sales_person_ref',
    label: 'Sales Person',
    type: 'select',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
    showSearch: true,
    searchPlaceholder: 'Search sales person...',
    onSearch: handleSalesPersonSearch,
    loading: false,
    options: salesPersons?.map((sp: any) => ({ 
      label: `${sp.sales_person} (${sp.name})`,
      value: sp.name 
    })) || [],
  },
  {
    key: 'stock_status',
    label: 'Stock Status',
    type: 'select',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
    options: [
      { label: 'Fulfilled', value: 'Fulfilled' },
      { label: 'Waiting for Stock', value: 'Waiting for Stock' },
      { label: 'Partial Process', value: 'Partial Process' },
      { label: 'Awaiting for Stock', value: 'Awaiting for Stock' },
    ],
  },
  {
    key: 'docstatus_id',
    label: 'Status',
    type: 'select',
    operators: ['equals'], // ✅ TAMBAHKAN: hanya equals
    options: [
      { label: 'Draft', value: 0 },
      { label: 'Submitted', value: 1 },
      { label: 'Cancelled', value: 2 },
    ],
  },
  {
    key: 'transaction_date',
    label: 'Transaction Date',
    type: 'daterange',
    operators: ['between'], // ✅ TAMBAHKAN: hanya between untuk daterange
  },
];

  // Handle apply filters
  const handleApplyFilters = (conditions: FilterCondition[]) => {
    setFilterConditions(conditions);
    setCurrentPage(1);
    message.success('Filters applied successfully');
  };

  // Handle reset filters
  const handleResetFilters = () => {
    setFilterConditions([]);
    setSearchText('');
    setCurrentPage(1);
    localStorage.removeItem(STORAGE_KEYS.FILTERS);
    message.info('Filters reset successfully');
  };

  const handleResetColumns = () => {
    setColumnConfig(INITIAL_COLUMN_CONFIG);
    localStorage.removeItem(STORAGE_KEYS.COLUMNS);
    message.info('Column configuration reset to default');
  };

  // Count active filters
  // Count active filters - dengan safety check
const activeFiltersCount = Array.isArray(filterConditions) ? filterConditions.length : 0;

const exportData = useMemo(() => {
  return quotations;
}, [quotations]);

// Check apakah ada filter aktif
const hasActiveFilters = useMemo(() => {
  return activeFiltersCount > 0 || searchText.trim() !== '';
}, [activeFiltersCount, searchText]);


// Render active filters display
const renderActiveFilters = () => {
  // Safety check: pastikan filterConditions adalah array
  if (!Array.isArray(filterConditions) || filterConditions.length === 0) return null;

  return (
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
      {filterConditions.map((condition) => {
        const fieldConfig = filterFieldOptions.find((f) => f.key === condition.field);
        const operatorLabel = operatorLabels[condition.operator] || condition.operator;
        let valueDisplay = condition.value;

        // Format value display
        if (Array.isArray(condition.value)) {
          // For date ranges, format nicely
          if (fieldConfig?.type === 'daterange' || fieldConfig?.type === 'date') {
            const [start, end] = condition.value;
            valueDisplay = `${dayjs(start).format('DD MMM YYYY')} - ${dayjs(end).format('DD MMM YYYY')}`;
          } else {
            valueDisplay = condition.value.join(' - ');
          }
        } else if (fieldConfig?.type === 'select') {
          const option = fieldConfig.options?.find((o) => o.value === condition.value);
          valueDisplay = option?.label || condition.value;
        }

        return (
          <Tag
            key={condition.id}
            closable
            onClose={() => {
              setFilterConditions(filterConditions.filter((c) => c.id !== condition.id));
            }}
            style={{ background: '#DCFCE7', border: '1px solid #86EFAC', color: '#166534' }}
          >
            {fieldConfig?.label}: {operatorLabel === 'Between' ? '' : operatorLabel} {valueDisplay}
          </Tag>
        );
      })}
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
  );
};

  // Handle edit quotation
  const handleEdit = (id: number) => {
    navigate(`/dashboard/quotation/quotation-list/${id}/edit-quotation`);
  };

  // Handle view quotation
  const handleView = (id: number) => {
    navigate(`/dashboard/quotation/quotation-list/${id}/view`);
  };

  // Handle delete quotation
  const handleDelete = async (id: number) => {
    try {
      await dispatch(deleteQuotation(id)).unwrap();
      message.success(`Quotation ${id} deleted successfully`);

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Quotation Deleted Successfully',
        message: `Quotation "${id}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete quotation data.',
        error:
          backendError?.error || err?.message || 'Unexpected error occurred during delete.',
      });
    }
  };

  // Handle bulk submit quotations
  const handleBulkSubmit = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select at least one quotation to submit');
      return;
    }

    // Show confirmation modal
    setConfirmModalConfig({
      isOpen: true,
      type: 'submit',
      count: selectedRowKeys.length,
    });
  };

  // Execute bulk submit after confirmation
  const executeBulkSubmit = async () => {
    try {
      setIsBulkSubmitting(true);
      setConfirmModalConfig({ isOpen: false, type: null, count: 0 });
      
      const ids = selectedRowKeys.map(key => Number(key));
      
      console.log('Submitting IDs:', ids);
      const response = await dispatch(bulkSubmitQuotations(ids)).unwrap();
      console.log('Bulk Submit Response:', response);
      
      // Response structure: { results: [{ id, status, error? }] }
      const results = response?.results || [];
      
      if (results.length === 0) {
        message.warning('No results returned from server');
        return;
      }
      
      const successCount = results.filter((r: any) => r.status === 'success').length;
      const failedCount = results.filter((r: any) => r.status === 'failed').length;
      
      // Prepare detailed results
      const successItems = results.filter((r: any) => r.status === 'success');
      const failedItems = results.filter((r: any) => r.status === 'failed');
      
      console.log('Success:', successCount, 'Failed:', failedCount);
      
      // Show modal with results
      if (successCount > 0 && failedCount === 0) {
        // All success
        setModalConfig({
          isOpen: true,
          type: 'success',
          title: 'Bulk Submit Successful',
          message: `All ${successCount} quotation(s) have been submitted successfully.`,
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            successItems: successItems.map((item: any) => ({ id: item.id, status: item.status })),
          },
        });
        message.success(`All ${successCount} quotation(s) submitted successfully!`);
      } else if (successCount > 0 && failedCount > 0) {
        // Mixed results
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Bulk Submit Completed with Errors',
          message: `${successCount} quotation(s) submitted successfully, but ${failedCount} failed.`,
          error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            successItems: successItems.map((item: any) => ({ id: item.id, status: item.status })),
            failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
          },
        });
        message.warning(`${successCount} submitted, ${failedCount} failed`);
      } else {
        // All failed
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Bulk Submit Failed',
          message: `All ${failedCount} quotation(s) failed to submit.`,
          error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
          },
        });
        message.error(`All ${failedCount} quotation(s) failed to submit`);
      }
      
      setSelectedRowKeys([]); // Clear selection
      
      // Refresh data
      dispatch(fetchQuotations({ 
        page: currentPage, 
        limit: pageSize,
        sort_by: sortBy,
        sort_dir: sortDir
      }));
    } catch (err: any) {
      console.error('Bulk Submit Error:', err);
      const errorMessage = err?.message || err?.error || 'Failed to submit quotations';
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Bulk Submit Error',
        message: 'An unexpected error occurred while submitting quotations.',
        error: errorMessage,
      });
    } finally {
      setIsBulkSubmitting(false);
    }
  };

  // Handle bulk partial proceed quotations
  const handleBulkPartialProceed = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select at least one quotation to proceed');
      return;
    }

    // Show confirmation modal
    setConfirmModalConfig({
      isOpen: true,
      type: 'partial-proceed',
      count: selectedRowKeys.length,
    });
  };

  // Execute bulk partial proceed after confirmation
  const executeBulkPartialProceed = async () => {
    try {
      setIsBulkPartialProceeding(true);
      setConfirmModalConfig({ isOpen: false, type: null, count: 0 });
      
      const ids = selectedRowKeys.map(key => Number(key));
      
      console.log('Proceeding IDs:', ids);
      const response = await dispatch(bulkPartialProceedQuotations(ids)).unwrap();
      console.log('Bulk Partial Proceed Response:', response);
      
      // Response structure: { code, status, message, data: [{ id, status, error? }] }
      const results = response?.data || [];
      
      if (results.length === 0) {
        message.warning('No results returned from server');
        return;
      }
      
      const successCount = results.filter((r: any) => r.status === 'success').length;
      const failedCount = results.filter((r: any) => r.status === 'failed').length;
      
      // Prepare detailed results
      const successItems = results.filter((r: any) => r.status === 'success');
      const failedItems = results.filter((r: any) => r.status === 'failed');
      
      console.log('Success:', successCount, 'Failed:', failedCount);
      
      // Show modal with results
      if (successCount > 0 && failedCount === 0) {
        // All success
        setModalConfig({
          isOpen: true,
          type: 'success',
          title: 'Bulk Partial Proceed Successful',
          message: `All ${successCount} quotation(s) have been partially proceeded successfully.`,
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            successItems: successItems.map((item: any) => ({ id: item.id, status: item.status })),
          },
        });
        message.success(`All ${successCount} quotation(s) partially proceeded successfully!`);
      } else if (successCount > 0 && failedCount > 0) {
        // Mixed results
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Bulk Partial Proceed Completed with Errors',
          message: `${successCount} quotation(s) proceeded successfully, but ${failedCount} failed.`,
          error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            successItems: successItems.map((item: any) => ({ id: item.id, status: item.status })),
            failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
          },
        });
        message.warning(`${successCount} proceeded, ${failedCount} failed`);
      } else {
        // All failed
        setModalConfig({
          isOpen: true,
          type: 'error',
          title: 'Bulk Partial Proceed Failed',
          message: `All ${failedCount} quotation(s) failed to proceed.`,
          error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
          payload: {
            total: results.length,
            success: successCount,
            failed: failedCount,
            failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
          },
        });
        message.error(`All ${failedCount} quotation(s) failed to proceed`);
      }
      
      setSelectedRowKeys([]); // Clear selection
      
      // Refresh data
      dispatch(fetchQuotations({ 
        page: currentPage, 
        limit: pageSize,
        sort_by: sortBy,
        sort_dir: sortDir
      }));
    } catch (err: any) {
      console.error('Bulk Partial Proceed Error:', err);
      const errorMessage = err?.message || err?.error || 'Failed to proceed quotations';
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Bulk Partial Proceed Error',
        message: 'An unexpected error occurred while proceeding quotations.',
        error: errorMessage,
      });
    } finally {
      setIsBulkPartialProceeding(false);
    }
  };

  // Handle bulk ready to sync quotations
const handleBulkReadyToSync = async () => {
  if (selectedRowKeys.length === 0) {
    message.warning('Please select at least one quotation to sync');
    return;
  }

  // Show confirmation modal
  setConfirmModalConfig({
    isOpen: true,
    type: 'ready-to-sync',
    count: selectedRowKeys.length,
  });
};

// Execute bulk ready to sync after confirmation
const executeBulkReadyToSync = async () => {
  try {
    setIsBulkReadyToSync(true);
    setConfirmModalConfig({ isOpen: false, type: null, count: 0 });
    
    const ids = selectedRowKeys.map(key => Number(key));
    
    console.log('Ready to Sync IDs:', ids);
    const response = await dispatch(bulkReadyToSyncQuotations(ids)).unwrap();
    console.log('Bulk Ready to Sync Response:', response);
    
    // Response structure: { code, status, message, data: [{ id, status, sync_status }] }
    const results = response?.data || [];
    
    if (results.length === 0) {
      message.warning('No results returned from server');
      return;
    }
    
    const successCount = results.filter((r: any) => r.status === 'success').length;
    const failedCount = results.filter((r: any) => r.status === 'failed').length;
    
    // Prepare detailed results
    const successItems = results.filter((r: any) => r.status === 'success');
    const failedItems = results.filter((r: any) => r.status === 'failed');
    
    console.log('Success:', successCount, 'Failed:', failedCount);
    
    // Show modal with results
    if (successCount > 0 && failedCount === 0) {
      // All success
      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Bulk Ready to Sync Successful',
        message: `All ${successCount} quotation(s) have been marked as ready to sync successfully.`,
        payload: {
          total: results.length,
          success: successCount,
          failed: failedCount,
          successItems: successItems.map((item: any) => ({ 
            id: item.id, 
            status: item.status,
            sync_status: item.sync_status 
          })),
        },
      });
      message.success(`All ${successCount} quotation(s) marked as ready to sync!`);
    } else if (successCount > 0 && failedCount > 0) {
      // Mixed results
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Bulk Ready to Sync Completed with Errors',
        message: `${successCount} quotation(s) marked as ready to sync successfully, but ${failedCount} failed.`,
        error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
        payload: {
          total: results.length,
          success: successCount,
          failed: failedCount,
          successItems: successItems.map((item: any) => ({ 
            id: item.id, 
            status: item.status,
            sync_status: item.sync_status 
          })),
          failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
        },
      });
      message.warning(`${successCount} marked, ${failedCount} failed`);
    } else {
      // All failed
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: 'Bulk Ready to Sync Failed',
        message: `All ${failedCount} quotation(s) failed to mark as ready to sync.`,
        error: failedItems.map((item: any) => `ID ${item.id}: ${item.error}`).join('\n'),
        payload: {
          total: results.length,
          success: successCount,
          failed: failedCount,
          failedItems: failedItems.map((item: any) => ({ id: item.id, error: item.error })),
        },
      });
      message.error(`All ${failedCount} quotation(s) failed to mark`);
    }
    
    setSelectedRowKeys([]); // Clear selection
    
    // Refresh data
    dispatch(fetchQuotations({ 
      page: currentPage, 
      limit: pageSize,
      sort_by: sortBy,
      sort_dir: sortDir
    }));
  } catch (err: any) {
    console.error('Bulk Ready to Sync Error:', err);
    const errorMessage = err?.message || err?.error || 'Failed to mark quotations as ready to sync';
    setModalConfig({
      isOpen: true,
      type: 'error',
      title: 'Bulk Ready to Sync Error',
      message: 'An unexpected error occurred while marking quotations as ready to sync.',
      error: errorMessage,
    });
  } finally {
    setIsBulkReadyToSync(false);
  }
};

  // Bulk action menu items
  const bulkActionItems: MenuProps['items'] = [
    {
      key: 'bulk-submit',
      label: 'Submit Selected',
      icon: <SendOutlined />,
      onClick: handleBulkSubmit,
      disabled: selectedRowKeys.length === 0 || isBulkSubmitting,
    },
    {
      key: 'bulk-partial-proceed',
      label: 'Partial Proceed Selected',
      icon: <CheckCircleOutlined />,
      onClick: handleBulkPartialProceed,
      disabled: selectedRowKeys.length === 0 || isBulkPartialProceeding,
    },
    {
    key: 'bulk-ready-to-sync',  // ✅ TAMBAHKAN INI
    label: 'Ready to Sync Selected',
    icon: <SwapOutlined />,
    onClick: handleBulkReadyToSync,
    disabled: selectedRowKeys.length === 0 || isBulkReadyToSync,
  },
  ];

  // Render sync status badge
  const renderSyncStatus = (sync_status: string) => {
    const statusMap: { [key: string]: { color: string; bg: string } } = {
      'Ready to Sync': { color: 'var(--theme-blue-500)', bg: 'rgba(59, 130, 246, 0.1)' },
      'Not Ready to Sync': { color: 'var(--theme-amber-500)', bg: 'rgba(245, 158, 11, 0.1)' },
      Synced: { color: 'var(--theme-emerald-500)', bg: 'rgba(16, 185, 129, 0.1)' },
      Failed: { color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
    };

    const status = statusMap[sync_status] || statusMap['Not Ready to Sync'];

    return (
      <Tag
        style={{
          background: status.bg,
          color: status.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {sync_status}
      </Tag>
    );
  };

  // Render doc status badge
  const renderDocStatus = (doc_status: number) => {
    const statusMap: { [key: number]: { text: string; color: string; bg: string } } = {
      0: { 
        text: 'Draft', 
        color: 'var(--theme-slate-600)', 
        bg: 'rgba(100, 116, 139, 0.1)' 
      },
      1: { 
        text: 'Submitted', 
        color: 'var(--theme-blue-500)', 
        bg: 'rgba(59, 130, 246, 0.1)' 
      },
      2: { 
        text: 'Cancelled', 
        color: 'var(--theme-red-500)', 
        bg: 'rgba(239, 68, 68, 0.1)' 
      },
    };

    const status = statusMap[doc_status] || statusMap[0];

    return (
      <Tag
        style={{
          background: status.bg,
          color: status.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {status.text}
      </Tag>
    );
  };

  // Render stock status badge
  const renderStockStatus = (stock_status: string) => {
    const statusMap: { [key: string]: { color: string; bg: string } } = {
      Available: { color: 'var(--theme-emerald-500)', bg: 'rgba(16, 185, 129, 0.1)' },
      'Partially Available': {
        color: 'var(--theme-amber-500)',
        bg: 'rgba(245, 158, 11, 0.1)',
      },
      'Out of Stock': { color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
    };

    const status = statusMap[stock_status] || statusMap['Available'];

    return (
      <Tag
        style={{
          background: status.bg,
          color: status.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
        }}
      >
        {stock_status}
      </Tag>
    );
  };

  // Check if quotation is expired
// Check if quotation is expired (valid_till < transaction_date)
const isExpired = (valid_till: string, transaction_date: string) => {
  if (!valid_till || !transaction_date) return false;
  return new Date(valid_till) < new Date(transaction_date);
};
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // All columns definition
  const allColumns: TableColumnsType<Quotation> = [
   // Ubah column 'name' (Quotation ID) menjadi seperti ini:
{
  title: 'Quotation',
  dataIndex: 'name',
  key: 'name',
  width: 220,
  fixed: 'left',
  render: (text: string, record: Quotation) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '8px',
          background: isExpired(record.valid_till, record.transaction_date)
            ? 'linear-gradient(135deg, #ef4444, #dc2626)'
            : 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          color: '#fff',
          fontWeight: 600,
        }}
      >
        <ShoppingCartOutlined />
      </div>
      <div>
        <div
          onClick={() => handleEdit(record.id)}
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
        <div
          style={{
            color: 'var(--theme-text-tertiary)',
            fontSize: '13px',
          }}
        >
          {dayjs(record.transaction_date).format('DD MMM YYYY')}
          {isExpired(record.valid_till, record.transaction_date) && (
            <Tag
              color="red"
              style={{
                marginLeft: '8px',
                fontSize: '11px',
                padding: '0 6px',
              }}
            >
              Expired
            </Tag>
          )}
        </div>
      </div>
    </div>
  ),
},
    {
      title: 'Status',
      dataIndex: 'docstatus_id',
      key: 'docstatus_id',
      width: 120,
      render: (docstatus_id: number) => renderDocStatus(docstatus_id),
    },
    {
      title: 'Customer',
      dataIndex: 'customer_name',
      key: 'customer_name',
      width: 180,
      render: (text: string, record: Quotation) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>{text}</div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
            {record.customer_ref}
          </div>
        </div>
      ),
    },
    {
      title: 'Branch & Division',
      key: 'branch_division',
      width: 180,
      render: (_: any, record: Quotation) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {record.branch_ref}
          </div>
          <div style={{ color: 'var(--theme-text-tertiary)', fontSize: '13px' }}>
            {record.division_ref}
          </div>
        </div>
      ),
    },
    {
      title: 'Total Qty',
      dataIndex: 'total_quantity',
      key: 'total_quantity',
      width: 100,
      render: (qty: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
          {qty?.toLocaleString() || 0}
        </span>
      ),
    },
    {
      title: 'Grand Total',
      dataIndex: 'grand_total',
      key: 'grand_total',
      width: 150,
      render: (amount: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontWeight: 500, fontFamily: 'monospace' }}>
          {formatCurrency(amount || 0)}
        </span>
      ),
    },
    {
      title: 'Stock Status',
      dataIndex: 'stock_status',
      key: 'stock_status',
      width: 150,
      render: (stock_status: string) => renderStockStatus(stock_status),
    },
    {
      title: 'Sync Status',
      dataIndex: 'sync_status',
      key: 'sync_status',
      width: 150,
      render: (sync_status: string) => renderSyncStatus(sync_status),
    },
    // Additional columns
    {
      title: 'Transaction Date',
      dataIndex: 'transaction_date',
      key: 'transaction_date',
      width: 140,
      render: (date: string) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>
          {date ? dayjs(date).format('DD MMM YYYY') : '-'}
        </span>
      ),
    },
    {
      title: 'Valid Till',
      dataIndex: 'valid_till',
      key: 'valid_till',
      width: 140,
      render: (date: string, record: Quotation) => (
        <span style={{ 
          color: isExpired(date, record.transaction_date) ? 'var(--theme-red-500)' : 'var(--theme-text-primary)',
          fontWeight: isExpired(date, record.transaction_date) ? 600 : 400,
        }}>
          {date ? dayjs(date).format('DD MMM YYYY') : '-'}
        </span>
      ),
    },
    {
      title: 'Customer Code',
      dataIndex: 'customer_ref',
      key: 'customer_ref',
      width: 150,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>{text || '-'}</span>
      ),
    },
    {
      title: 'Branch',
      dataIndex: 'branch_ref',
      key: 'branch_ref',
      width: 150,
      render: (text: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>,
    },
    {
      title: 'Branch Code',
      dataIndex: 'branch_code',
      key: 'branch_code',
      width: 100,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>{text || '-'}</span>
      ),
    },
    {
      title: 'Division',
      dataIndex: 'division_ref',
      key: 'division_ref',
      width: 150,
      render: (text: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>,
    },
    {
      title: 'Division Code',
      dataIndex: 'division_code',
      key: 'division_code',
      width: 100,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>{text || '-'}</span>
      ),
    },
    {
      title: 'Branch & Division Code',
      dataIndex: 'branch_and_division_code',
      key: 'branch_and_division_code',
      width: 150,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>{text || '-'}</span>
      ),
    },
    {
      title: 'Warehouse',
      dataIndex: 'branch_warehouse',
      key: 'branch_warehouse',
      width: 250,
      ellipsis: true,
      render: (text: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>,
    },
    {
  title: 'Sales Person Name', // ✅ TAMBAHKAN INI
  dataIndex: 'sales_person_name',
  key: 'sales_person_name',
  width: 180,
  render: (text: string) => (
    <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>
  ),
},
    {
      title: 'Sales Person',
      dataIndex: 'sales_person_ref',
      key: 'sales_person_ref',
      width: 130,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>{text || '-'}</span>
      ),
    },
    {
      title: 'SFA Reference',
      dataIndex: 'sfa_reference_number',
      key: 'sfa_reference_number',
      width: 280,
      ellipsis: true,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-tertiary)', fontFamily: 'monospace', fontSize: '12px' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Customer PO Number',
      dataIndex: 'customer_po_number',
      key: 'customer_po_number',
      width: 280,
      ellipsis: true,
      render: (text: string) => (
        <span style={{ color: 'var(--theme-text-tertiary)', fontFamily: 'monospace', fontSize: '12px' }}>
          {text || '-'}
        </span>
      ),
    },
    {
      title: 'Price List',
      dataIndex: 'price_list_ref',
      key: 'price_list_ref',
      width: 180,
      render: (text: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>,
    },
    {
      title: 'Subtotal',
      dataIndex: 'total',
      key: 'total',
      width: 150,
      render: (amount: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {formatCurrency(amount || 0)}
        </span>
      ),
    },
    {
      title: 'Tax Type',
      dataIndex: 'sales_taxes_and_charges_ref',
      key: 'sales_taxes_and_charges_ref',
      width: 150,
      render: (text: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>,
    },
    {
      title: 'Tax Rate (%)',
      dataIndex: 'sales_taxes_and_charges_rate',
      key: 'sales_taxes_and_charges_rate',
      width: 100,
      render: (rate: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
          {rate ? `${rate}%` : '-'}
        </span>
      ),
    },
    {
      title: 'Total Tax',
      dataIndex: 'total_taxes_and_charges',
      key: 'total_taxes_and_charges',
      width: 150,
      render: (amount: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {formatCurrency(amount || 0)}
        </span>
      ),
    },
    {
      title: 'Discount (%)',
      dataIndex: 'discount_percentage',
      key: 'discount_percentage',
      width: 110,
      render: (percentage: number) => (
        <span style={{ 
          color: percentage > 0 ? 'var(--theme-emerald-500)' : 'var(--theme-text-tertiary)',
          fontWeight: percentage > 0 ? 600 : 400,
        }}>
          {percentage ? `${percentage}%` : '-'}
        </span>
      ),
    },
    {
      title: 'Discount Amount',
      dataIndex: 'discount_amount',
      key: 'discount_amount',
      width: 150,
      render: (amount: number) => (
        <span style={{ 
          color: amount > 0 ? 'var(--theme-emerald-500)' : 'var(--theme-text-tertiary)',
          fontFamily: 'monospace',
        }}>
          {amount > 0 ? formatCurrency(amount) : '-'}
        </span>
      ),
    },
    {
      title: 'Amount After Discount',
      dataIndex: 'total_amount_after_discount',
      key: 'total_amount_after_discount',
      width: 170,
      render: (amount: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>
          {formatCurrency(amount || 0)}
        </span>
      ),
    },
    {
      title: 'Grand Total After Discount',
      dataIndex: 'grand_total_after_discount',
      key: 'grand_total_after_discount',
      width: 180,
      render: (amount: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace', fontWeight: 600 }}>
          {amount > 0 ? formatCurrency(amount) : '-'}
        </span>
      ),
    },
    {
      title: 'Address',
      dataIndex: 'address_ref',
      key: 'address_ref',
      width: 200,
      ellipsis: true,
      render: (text: string) => <span style={{ color: 'var(--theme-text-primary)' }}>{text || '-'}</span>,
    },
    {
      title: 'PJP ID',
      dataIndex: 'pjp_id',
      key: 'pjp_id',
      width: 80,
      render: (id: number) => (
        <span style={{ color: 'var(--theme-text-primary)', fontFamily: 'monospace' }}>{id || '-'}</span>
      ),
    },
    {
      title: 'Service Level',
      dataIndex: 'customer_service_level',
      key: 'customer_service_level',
      width: 120,
      render: (level: number) => (
        <span style={{ color: 'var(--theme-text-primary)' }}>{level ?? '-'}</span>
      ),
    },
    {
      title: 'Promo Sync Status',
      dataIndex: 'promo_sync_status',
      key: 'promo_sync_status',
      width: 150,
      render: (status: string) => {
        const colorMap: { [key: string]: { color: string; bg: string } } = {
          pending: { color: 'var(--theme-amber-500)', bg: 'rgba(245, 158, 11, 0.1)' },
          synced: { color: 'var(--theme-emerald-500)', bg: 'rgba(16, 185, 129, 0.1)' },
          failed: { color: 'var(--theme-red-500)', bg: 'rgba(239, 68, 68, 0.1)' },
        };
        const style = colorMap[status] || colorMap['pending'];
        return (
          <Tag style={{ background: style.bg, color: style.color, border: 'none', borderRadius: '6px' }}>
            {status || 'pending'}
          </Tag>
        );
      },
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
      title: 'Updated At',
      dataIndex: 'updated_at',
      key: 'updated_at',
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
      fixed: 'right',
      render: (_: any, record: Quotation) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleView(record.id),
          },
          {
            key: 'edit',
            label: 'Edit Quotation',
            icon: <EditOutlined />,
            onClick: () => handleEdit(record.id),
          },
          {
            type: 'divider',
          },
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: () => handleDelete(record.id),
          },
        ];

        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"  
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record.id)}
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
                Quotation List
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
                <span>Quotation</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>List</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              {/* Bulk Actions Dropdown - Always visible */}
              <ActionDropdown
                items={bulkActionItems}
                buttonText={
                  selectedRowKeys.length > 0
                    ? `Bulk Actions (${selectedRowKeys.length})`
                    : 'Bulk Actions'
                }
                buttonIcon={<CheckCircleOutlined />}
                loading={isBulkSubmitting || isBulkPartialProceeding || isBulkReadyToSync} 
                disabled={selectedRowKeys.length === 0}
              />

              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate('/dashboard/quotation/quotation-list/add-quotation')}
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
                Add Quotation
              </Button>
            </div>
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

              <Search
                placeholder="Search quotation..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '200px' }}
                className="theme-input"
                onChange={(e) => handleSearch(e.target.value)}
                allowClear
                value={searchText}
              />

              {/* Column Selector Component */}
              <ColumnSelector
                columns={columnConfig}
                onChange={handleColumnConfigChange}
                storageKey="quotation-list-columns"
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
              
              {/* Using FilterPopover Component */}
              <FilterPopover
                fields={filterFieldOptions}
                visible={filterPopoverVisible}
                onVisibleChange={setFilterPopoverVisible}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
                activeFiltersCount={activeFiltersCount}
                width={520}
                placement="bottomRight"
                initialConditions={filterConditions}
              />

              {/* Sort Popover */}
              <Dropdown
                open={sortPopoverVisible}
                onOpenChange={setSortPopoverVisible}
                trigger={['click']}
                placement="bottomRight"
                dropdownRender={() => (
                  <div
                    style={{
                      background: 'var(--theme-bg-card)',
                      border: '1px solid var(--theme-border-primary)',
                      borderRadius: '12px',
                      padding: '16px',
                      minWidth: '320px',
                      boxShadow: 'var(--theme-shadow-lg)',
                    }}
                  >
                    <div style={{ marginBottom: '12px' }}>
                      <h4 style={{ 
                        color: 'var(--theme-text-primary)', 
                        fontSize: '14px', 
                        fontWeight: 600,
                        marginBottom: '8px' 
                      }}>
                        Sort By
                      </h4>
                      <Select
                        style={{ width: '100%' }}
                        value={sortBy}
                        onChange={(value) => setSortBy(value)}
                        placeholder="Select field"
                      >
                        <Option value="updated_at">Updated At</Option>
                        <Option value="created_at">Created At</Option>
                        <Option value="transaction_date">Transaction Date</Option>
                        <Option value="valid_till">Valid Till</Option>
                        <Option value="name">Quotation ID</Option>
                        <Option value="customer_name">Customer Name</Option>
                        <Option value="grand_total">Grand Total</Option>
                        <Option value="total_quantity">Total Quantity</Option>
                        <Option value="docstatus_id">Status</Option>
                      </Select>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <h4 style={{ 
                        color: 'var(--theme-text-primary)', 
                        fontSize: '14px', 
                        fontWeight: 600,
                        marginBottom: '8px' 
                      }}>
                        Sort Direction
                      </h4>
                      <Select
                        style={{ width: '100%' }}
                        value={sortDir}
                        onChange={(value) => setSortDir(value)}
                      >
                        <Option value="desc">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <SortDescendingOutlined />
                            <span>Descending (Z → A, 9 → 0, Newest First)</span>
                          </div>
                        </Option>
                        <Option value="asc">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <SortAscendingOutlined />
                            <span>Ascending (A → Z, 0 → 9, Oldest First)</span>
                          </div>
                        </Option>
                      </Select>
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      gap: '8px', 
                      justifyContent: 'flex-end',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--theme-border-primary)'
                    }}>
                      <Button
                        size="small"
                        onClick={() => {
                          setSortBy('updated_at');
                          setSortDir('desc');
                          setSortPopoverVisible(false);
                        }}
                        style={{
                          color: 'var(--theme-text-secondary)',
                        }}
                      >
                        Reset
                      </Button>
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => setSortPopoverVisible(false)}
                        style={{
                          background: 'var(--theme-emerald-500)',
                          borderColor: 'var(--theme-emerald-500)',
                        }}
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                )}
              >
                <Button
                  icon={sortDir === 'asc' ? <SortAscendingOutlined /> : <SortDescendingOutlined />}
                  className="theme-button"
                  style={{
                    border: '1px solid var(--theme-border-primary)',
                    background: 'var(--theme-bg-secondary)',
                    color: 'var(--theme-text-primary)',
                  }}
                >
                  Sort
                  {(sortBy !== 'updated_at' || sortDir !== 'desc') && (
                    <span style={{
                      display: 'inline-block',
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: 'var(--theme-emerald-500)',
                      marginLeft: '6px',
                    }} />
                  )}
                </Button>
              </Dropdown>

<div 
  style={{ position: 'relative' }}
  onMouseEnter={() => {
    const tooltip = document.querySelector('.export-tooltip') as HTMLElement;
    if (tooltip && !hasActiveFilters) {
      tooltip.style.opacity = '1';
      tooltip.style.pointerEvents = 'auto';
    }
  }}
  onMouseLeave={() => {
    const tooltip = document.querySelector('.export-tooltip') as HTMLElement;
    if (tooltip && !hasActiveFilters) {
      tooltip.style.opacity = '0';
      tooltip.style.pointerEvents = 'none';
    }
  }}
>
 {!hasActiveFilters ? (
  <Button
    icon={<DownloadOutlined />}
    disabled
    style={{
      border: '1px solid var(--theme-border-primary)',
      background: 'var(--theme-bg-secondary)',
      color: 'var(--theme-text-tertiary)',
      opacity: 0.5,
      cursor: 'not-allowed',
    }}
    title="⚠️ Please apply filters first to export data"
  >
    Export (Filter Required)
  </Button>
) : (
  <ExcelExport
    data={[]} // Data kosong, akan di-fetch saat export via onBeforeExport
    fieldGroups={QUOTATION_EXPORT_FIELD_GROUPS}
    filename={`Quotation_Export_${dayjs().format('YYYYMMDD_HHmmss')}`}
    sheetName="Quotation Data"
    disabled={false}
    buttonText={exportLoading ? 'Fetching Data...' : `Export (${pagination?.total || 0} records)`}
    modalTitle="Export Filtered Quotation Data to Excel"
    loading={exportLoading}
    onBeforeExport={async () => {
      // Fetch semua data sebelum export
      const params = buildQueryParamsFromConditions(filterConditions);
      const exportParams = {
        ...params,
        page: 1,
        limit: 100000,
      };
      
      const convertedParams = convertArrayParamsToMultiple(exportParams);
      const response = await dispatch(fetchQuotations(convertedParams)).unwrap();
      
      return response.data || [];
    }}
  />
)}
</div>
            </div>

            {/* Active Filters Display */}
            {renderActiveFilters()}

            {/* Selected Items Info */}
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
                  ✓ {selectedRowKeys.length} quotation(s) selected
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

            {/* Table */}
            <Table
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
                preserveSelectedRowKeys: true,
              }}
              columns={visibleColumns}
              dataSource={quotations}
              loading={loading}
              rowKey="id"
              pagination={{
                total: pagination?.total || 0,
                current: currentPage,
                pageSize: pageSize,
                showSizeChanger: true,
                pageSizeOptions: ['10', '25', '50', '100', '200'],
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
      
      {/* Confirmation Modal */}
      <Modal
        isOpen={confirmModalConfig.isOpen}
        onClose={() => setConfirmModalConfig({ isOpen: false, type: null, count: 0 })}
        type="success"
        title={
         confirmModalConfig.type === 'submit' 
      ? 'Confirm Bulk Submit' 
      : confirmModalConfig.type === 'partial-proceed'
      ? 'Confirm Bulk Partial Proceed'
      : 'Confirm Bulk Ready to Sync'  // ✅ TAMBAHKAN INI
  }
        message={
          confirmModalConfig.type === 'submit'
            ? `Are you sure you want to submit ${confirmModalConfig.count} quotation(s)?`
            : `Are you sure you want to partially proceed ${confirmModalConfig.count} quotation(s)?`
        }
        confirmText={
    confirmModalConfig.type === 'submit' 
      ? 'Yes, Submit' 
      : confirmModalConfig.type === 'partial-proceed'
      ? 'Yes, Proceed'
      : 'Yes, Mark as Ready'  // ✅ TAMBAHKAN INI
  }
        onConfirm={() => {
          if (confirmModalConfig.type === 'submit') {
            executeBulkSubmit();
          } else if (confirmModalConfig.type === 'partial-proceed') {
            executeBulkPartialProceed();
          } else if (confirmModalConfig.type === 'ready-to-sync') {  // ✅ TAMBAHKAN INI
      executeBulkReadyToSync();
    }
        }}
      />
      
      {/* Results Modal */}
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

export default QuotationList;