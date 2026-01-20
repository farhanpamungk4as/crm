// pages/ReturnRequest/ReturnRequestList.tsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Tag,
  Button,
  Input,
  Select,
  message,
  Dropdown,
  DatePicker,
  Statistic,
  Card,
  Tooltip,
  Modal,
  Descriptions,
  Badge,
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
  UndoOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  UserOutlined,
  ShopOutlined,
  TeamOutlined,
  DollarOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchReturnRequests,
  deleteReturnRequest,
} from '../../store/slices/returnRequestSlice';
import { useNavigate } from 'react-router-dom';
import type { ReturnRequest, ReturnItem } from '../../types/returnRequest';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import dayjs from 'dayjs';
import CustomModal from '../../components/Modal';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;

// Interface untuk fetch params
export interface FetchReturnRequestParams {
  page?: number;
  limit?: number;
  customer?: string;
  salesman?: string;
  branch?: string;
  division?: string;
  transaction_date_from?: string;
  transaction_date_to?: string;
  docstatus_id?: number;
  approval_level?: number;
  name?: string;
}

const ReturnRequestList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { returnRequests, loading, error, pagination } = useAppSelector(
    (state) => state.returnRequest
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [customerFilter, setCustomerFilter] = useState<string>('');
  const [salesmanFilter, setSalesmanFilter] = useState<string>('');
  const [branchFilter, setBranchFilter] = useState<string>('');
  const [docStatusFilter, setDocStatusFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ReturnRequest | null>(null);

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchReturnRequestParams>({
    page: 1,
    limit: 10,
    customer: '',
    salesman: '',
    branch: '',
    transaction_date_from: '',
    transaction_date_to: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchReturnRequestParams>({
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
    debounce((params: FetchReturnRequestParams) => {
      dispatch(fetchReturnRequests(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  };

  // Initial fetch
  useEffect(() => {
    dispatch(fetchReturnRequests({ page: currentPage, limit: pageSize }));
  }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchReturnRequestParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.name = searchText;
    }

    if (customerFilter) {
      params.customer = customerFilter;
    }

    if (salesmanFilter) {
      params.salesman = salesmanFilter;
    }

    if (branchFilter) {
      params.branch = branchFilter;
    }

    if (docStatusFilter) {
      params.docstatus_id = parseInt(docStatusFilter);
    }

    if (dateRange) {
      params.transaction_date_from = dateRange[0];
      params.transaction_date_to = dateRange[1];
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    customerFilter,
    salesmanFilter,
    branchFilter,
    docStatusFilter,
    dateRange,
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

  // Handle date range change
  const handleDateRangeChange = (dates: any) => {
    if (dates && dates[0] && dates[1]) {
      const from = dates[0].format('YYYY-MM-DD');
      const to = dates[1].format('YYYY-MM-DD');
      setDateRange([from, to]);
      setFilters((prev) => ({
        ...prev,
        transaction_date_from: from,
        transaction_date_to: to,
      }));
      setCurrentPage(1);
    } else {
      setDateRange(null);
      setFilters((prev) => ({
        ...prev,
        transaction_date_from: '',
        transaction_date_to: '',
      }));
    }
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
      customer: customerFilter,
      salesman: salesmanFilter,
      branch: branchFilter,
      docstatus_id: docStatusFilter ? parseInt(docStatusFilter) : undefined,
      transaction_date_from: dateRange?.[0] || '',
      transaction_date_to: dateRange?.[1] || '',
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchReturnRequestParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setCustomerFilter(tempFilters.customer || '');
    setSalesmanFilter(tempFilters.salesman || '');
    setBranchFilter(tempFilters.branch || '');
    setDocStatusFilter(tempFilters.docstatus_id?.toString() || '');

    if (tempFilters.transaction_date_from && tempFilters.transaction_date_to) {
      setDateRange([tempFilters.transaction_date_from, tempFilters.transaction_date_to]);
    }

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchReturnRequestParams = {
      page: 1,
      limit: pageSize,
      customer: '',
      salesman: '',
      branch: '',
      transaction_date_from: '',
      transaction_date_to: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setCustomerFilter('');
    setSalesmanFilter('');
    setBranchFilter('');
    setDocStatusFilter('');
    setDateRange(null);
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

  // Handle view details
  const handleViewDetails = (id: number) => {
    navigate(`/dashboard/return-request/return-request-list/${id}/edit-return-request`);
  };

  // Handle edit
  const handleEdit = (id: number) => {
    navigate(`/dashboard/return-request/return-request-list/${id}/edit-return-request`);
  };

  // Handle delete
  const handleDelete = async (id: number, name: string) => {
    try {
      await dispatch(deleteReturnRequest(id.toString())).unwrap();
      message.success('Return Request deleted successfully');

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Return Request Deleted Successfully',
        message: `Return Request "${name}" has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete Return Request.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique values for filters
  const uniqueCustomers = Array.from(
    new Set(
      returnRequests
        .map((r) => JSON.stringify({ code: r.customer, name: r.customer_name }))
    )
  )
    .map((str) => JSON.parse(str))
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  const uniqueSalesmen = Array.from(
    new Set(
      returnRequests
        .map((r) => JSON.stringify({ code: r.salesman, name: r.salesman_name }))
        .filter((str) => {
          const parsed = JSON.parse(str);
          return parsed.code; // Filter out entries where salesman is undefined
        })
    )
  )
    .map((str) => JSON.parse(str))
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));

  const uniqueBranches = Array.from(new Set(returnRequests.map((r) => r.branch)))
    .filter(Boolean)
    .sort();

  // Calculate statistics
  const statistics = {
    total: returnRequests.length,
    draft: returnRequests.filter((r) => r.docstatus_id === 0).length,
    submitted: returnRequests.filter((r) => r.docstatus_id === 1).length,
    totalValue: returnRequests.reduce((sum, r) => sum + r.grand_total, 0),
    totalQuantity: returnRequests.reduce((sum, r) => sum + r.total_quantity, 0),
  };

  // Render docstatus badge
  const renderDocStatusBadge = (docstatus: number) => {
    const statusConfig: { [key: number]: { label: string; color: string; icon: any } } = {
      0: {
        label: 'Draft',
        color: 'orange',
        icon: <ClockCircleOutlined />,
      },
      1: {
        label: 'Submitted',
        color: 'blue',
        icon: <CheckCircleOutlined />,
      },
      2: {
        label: 'Cancelled',
        color: 'red',
        icon: <CloseCircleOutlined />,
      },
    };

    const config = statusConfig[docstatus] || {
      label: 'Unknown',
      color: 'default',
      icon: null,
    };

    return (
      <Tag icon={config.icon} color={config.color} style={{ borderRadius: '6px' }}>
        {config.label}
      </Tag>
    );
  };

  // Render workflow state badge
  const renderWorkflowStateBadge = (workflowState?: string) => {
    if (!workflowState) return null;

    const stateConfig: { [key: string]: { color: string; icon: any } } = {
      'Pending': {
        color: 'orange',
        icon: <ClockCircleOutlined />,
      },
      'Approved': {
        color: 'green',
        icon: <CheckCircleOutlined />,
      },
      'Rejected': {
        color: 'red',
        icon: <CloseCircleOutlined />,
      },
    };

    const config = stateConfig[workflowState] || {
      color: 'default',
      icon: null,
    };

    return (
      <Tag icon={config.icon} color={config.color} style={{ borderRadius: '6px' }}>
        {workflowState}
      </Tag>
    );
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'customer',
      label: 'Customer',
      icon: <UserOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All customers"
          style={{ width: '100%' }}
          value={tempFilters.customer || undefined}
          onChange={(value) => handleTempFilterChange('customer', value)}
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
          {uniqueCustomers && uniqueCustomers.length > 0 ? (
            uniqueCustomers.map((customer: any) => (
              <Option key={customer.code} value={customer.code}>
                {customer.name} ({customer.code})
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No customers available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by customer',
    },
    {
      key: 'salesman',
      label: 'Salesman',
      icon: <TeamOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All salesmen"
          style={{ width: '100%' }}
          value={tempFilters.salesman || undefined}
          onChange={(value) => handleTempFilterChange('salesman', value)}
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
          {uniqueSalesmen && uniqueSalesmen.length > 0 ? (
            uniqueSalesmen.map((salesman: any) => (
              <Option key={salesman.code} value={salesman.code}>
                {salesman.name} ({salesman.code})
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No salesmen available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by salesman',
    },
    {
      key: 'branch',
      label: 'Branch',
      icon: <ShopOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All branches"
          style={{ width: '100%' }}
          value={tempFilters.branch || undefined}
          onChange={(value) => handleTempFilterChange('branch', value)}
          allowClear
          showSearch
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          {uniqueBranches && uniqueBranches.length > 0 ? (
            uniqueBranches.map((branch) => (
              <Option key={branch} value={branch}>
                {branch}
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
      key: 'docstatus_id',
      label: 'Document Status',
      icon: <CheckCircleOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All statuses"
          style={{ width: '100%' }}
          value={tempFilters.docstatus_id?.toString() || undefined}
          onChange={(value) => handleTempFilterChange('docstatus_id', parseInt(value))}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="0">Draft</Option>
          <Option value="1">Submitted</Option>
          <Option value="2">Cancelled</Option>
        </Select>
      ),
      helpText: 'Filter by document status',
    },
  ];

  // Expandable row render for return items
  const expandedRowRender = (record: ReturnRequest) => {
    const itemColumns = [
      {
        title: 'Item Code',
        dataIndex: 'item_code',
        key: 'item_code',
        render: (code: string) => (
          <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{code}</span>
        ),
      },
      {
        title: 'Item Name',
        dataIndex: 'item_name',
        key: 'item_name',
      },
      {
        title: 'Requested Qty',
        dataIndex: 'requested_qty',
        key: 'requested_qty',
        align: 'right' as const,
      },
      {
        title: 'Approved Qty',
        dataIndex: 'approved_qty',
        key: 'approved_qty',
        align: 'right' as const,
        render: (qty: number) => (
          <span style={{ color: qty > 0 ? 'var(--theme-emerald-500)' : 'inherit' }}>
            {qty}
          </span>
        ),
      },
      {
        title: 'UOM',
        dataIndex: 'uom',
        key: 'uom',
      },
      {
        title: 'Rate',
        dataIndex: 'rate',
        key: 'rate',
        align: 'right' as const,
        render: (rate: number) => rate.toLocaleString(),
      },
      {
        title: 'Discount %',
        dataIndex: 'discount_percentage',
        key: 'discount_percentage',
        align: 'right' as const,
        render: (pct: number) => `${pct}%`,
      },
      {
        title: 'After Discount',
        dataIndex: 'price_after_discount',
        key: 'price_after_discount',
        align: 'right' as const,
        render: (price: number) => price.toLocaleString(),
      },
    ];

    return (
      <Table
        columns={itemColumns}
        dataSource={record.items || []}
        pagination={false}
        rowKey="item_code"
        size="small"
        style={{ margin: '0 48px' }}
      />
    );
  };

  const columns = [
    {
      title: 'Return Request',
      key: 'request',
      width: '18%',
      render: (_: any, record: ReturnRequest) => (
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 600,
              marginBottom: '4px',
              fontFamily: 'monospace',
            }}
          >
            {record.name}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--theme-text-tertiary)' }}>
            {dayjs(record.transaction_date).format('DD MMM YYYY')}
          </div>
        </div>
      ),
    },
    {
      title: 'Customer',
      key: 'customer',
      width: '15%',
      render: (_: any, record: ReturnRequest) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {record.customer_name || '-'}
          </div>
          <div
            style={{
              fontSize: '12px',
              color: 'var(--theme-text-tertiary)',
              fontFamily: 'monospace',
            }}
          >
            {record.customer}
          </div>
        </div>
      ),
    },
    {
      title: 'Branch',
      dataIndex: 'branch',
      key: 'branch',
      width: '10%',
      render: (branch: string) => (
        <Tag icon={<ShopOutlined />} color="blue">
          {branch}
        </Tag>
      ),
    },
    {
      title: 'Division',
      dataIndex: 'division',
      key: 'division',
      width: '12%',
    },
    {
      title: 'Items',
      key: 'items',
      width: '8%',
      align: 'center' as const,
      render: (_: any, record: ReturnRequest) => (
        <Badge
          count={record.items?.length || 0}
          style={{ backgroundColor: 'var(--theme-blue-500)' }}
        >
          <InboxOutlined style={{ fontSize: '20px' }} />
        </Badge>
      ),
    },
    {
      title: 'Total Value',
      key: 'value',
      width: '12%',
      align: 'right' as const,
      render: (_: any, record: ReturnRequest) => (
        <div>
          <div
            style={{
              color: 'var(--theme-text-primary)',
              fontWeight: 600,
              fontSize: '14px',
            }}
          >
            {record.grand_total.toLocaleString()}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--theme-text-tertiary)' }}>
            Qty: {record.total_quantity}
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'docstatus_id',
      key: 'docstatus_id',
      width: '10%',
      render: (status: number) => renderDocStatusBadge(status),
    },
    {
      title: 'Workflow',
      key: 'workflow',
      width: '10%',
      render: (_: any, record: ReturnRequest) => renderWorkflowStateBadge(record.workflow_state),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      render: (_: any, record: ReturnRequest) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleViewDetails(record.id),
          },
          {
            key: 'edit',
            label: 'Edit',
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
            onClick: () => handleDelete(record.id, record.name),
          },
        ];

        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record.id)}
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
                Return Requests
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
                <span>Sales</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>
                  Return Requests
                </span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/dashboard/return-request/return-request-list/add-return-request')}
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
              New Return Request
            </Button>
          </div>

          {/* Statistics Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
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
                title="Total Requests"
                value={statistics.total}
                prefix={<UndoOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Draft"
                value={statistics.draft}
                prefix={<ClockCircleOutlined style={{ color: 'var(--theme-orange-500)' }} />}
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
                title="Submitted"
                value={statistics.submitted}
                prefix={<CheckCircleOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Total Value"
                value={statistics.totalValue}
                prefix={<DollarOutlined style={{ color: 'var(--theme-emerald-500)' }} />}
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
                title="Total Quantity"
                value={statistics.totalQuantity}
                prefix={<InboxOutlined style={{ color: 'var(--theme-purple-500)' }} />}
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
                placeholder="Search by request number..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '250px', maxWidth: '350px' }}
                className="theme-input"
                onChange={(e) => handleSearch(e.target.value)}
                allowClear
                value={searchText}
              />

              <RangePicker
                format="YYYY-MM-DD"
                onChange={handleDateRangeChange}
                value={dateRange ? [dayjs(dateRange[0]), dayjs(dateRange[1])] : null}
                style={{ minWidth: '250px' }}
              />

              <Button
                icon={<ColumnHeightOutlined />}
                className="theme-button"
                style={{
                  border: '1px solid var(--theme-border-primary)',
                  background: 'var(--theme-bg-secondary)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                Columns
              </Button>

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
                {filters.customer && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, customer: '' }));
                      setCustomerFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Customer: {filters.customer}
                  </Tag>
                )}
                {filters.salesman && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, salesman: '' }));
                      setSalesmanFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Salesman: {filters.salesman}
                  </Tag>
                )}
                {filters.branch && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, branch: '' }));
                      setBranchFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Branch: {filters.branch}
                  </Tag>
                )}
                {filters.transaction_date_from && filters.transaction_date_to && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({
                        ...prev,
                        transaction_date_from: '',
                        transaction_date_to: '',
                      }));
                      setDateRange(null);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Date: {filters.transaction_date_from} to {filters.transaction_date_to}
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
              columns={columns}
              dataSource={returnRequests}
              loading={loading}
              rowKey="id"
              expandable={{
                expandedRowRender,
                rowExpandable: (record) =>
                  !!(record.items && record.items.length > 0),
              }}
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

      {/* Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UndoOutlined style={{ color: 'var(--theme-blue-500)' }} />
            <span>Return Request Details</span>
          </div>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={900}
      >
        {selectedRequest && (
          <div style={{ padding: '16px 0' }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Request Number" span={2}>
                <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                  {selectedRequest.name}
                </span>
              </Descriptions.Item>
              
              {/* SFA Reference Number - New Field */}
              {selectedRequest.sfa_reference_number && (
                <Descriptions.Item label="SFA Reference Number" span={2}>
                  <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>
                    {selectedRequest.sfa_reference_number}
                  </span>
                </Descriptions.Item>
              )}
              
              <Descriptions.Item label="Transaction Date">
                {dayjs(selectedRequest.transaction_date).format('DD MMM YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                {renderDocStatusBadge(selectedRequest.docstatus_id)}
              </Descriptions.Item>
              <Descriptions.Item label="Workflow State" span={2}>
                {renderWorkflowStateBadge(selectedRequest.workflow_state)}
              </Descriptions.Item>
              <Descriptions.Item label="Customer" span={2}>
                {selectedRequest.customer_name ? 
                  `${selectedRequest.customer_name} (${selectedRequest.customer})` : 
                  selectedRequest.customer
                }
              </Descriptions.Item>
              <Descriptions.Item label="Branch">
                {selectedRequest.branch}
              </Descriptions.Item>
              <Descriptions.Item label="Division">
                {selectedRequest.division}
              </Descriptions.Item>
              {selectedRequest.target_warehouse && (
                <Descriptions.Item label="Target Warehouse" span={2}>
                  {selectedRequest.target_warehouse}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Total Quantity">
                {selectedRequest.total_quantity}
              </Descriptions.Item>
              <Descriptions.Item label="Total Amount">
                {selectedRequest.total_amount.toLocaleString()}
              </Descriptions.Item>
              {selectedRequest.total_taxes_and_charges !== undefined && (
                <Descriptions.Item label="Taxes & Charges">
                  {selectedRequest.total_taxes_and_charges.toLocaleString()}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Grand Total" span={2}>
                <span style={{ fontSize: '16px', fontWeight: 600 }}>
                  {selectedRequest.grand_total.toLocaleString()}
                </span>
              </Descriptions.Item>
            </Descriptions>

            {selectedRequest.items && selectedRequest.items.length > 0 && (
              <div style={{ marginTop: '24px' }}>
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: '12px',
                    color: 'var(--theme-text-primary)',
                  }}
                >
                  Return Items ({selectedRequest.items.length})
                </div>
                <Table
                  dataSource={selectedRequest.items}
                  pagination={false}
                  size="small"
                  rowKey="item_code"
                  columns={[
                    {
                      title: 'Item Code',
                      dataIndex: 'item_code',
                      key: 'item_code',
                    },
                    {
                      title: 'Item Name',
                      dataIndex: 'item_name',
                      key: 'item_name',
                    },
                    {
                      title: 'Requested',
                      dataIndex: 'requested_qty',
                      key: 'requested_qty',
                      align: 'right',
                    },
                    {
                      title: 'Approved',
                      dataIndex: 'approved_qty',
                      key: 'approved_qty',
                      align: 'right',
                    },
                    {
                      title: 'UOM',
                      dataIndex: 'uom',
                      key: 'uom',
                    },
                    {
                      title: 'Rate',
                      dataIndex: 'rate',
                      key: 'rate',
                      align: 'right',
                      render: (val: number) => val.toLocaleString(),
                    },
                    {
                      title: 'After Discount',
                      dataIndex: 'price_after_discount',
                      key: 'price_after_discount',
                      align: 'right',
                      render: (val: number) => val.toLocaleString(),
                    },
                  ]}
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Result Modal */}
      <CustomModal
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

export default ReturnRequestList;