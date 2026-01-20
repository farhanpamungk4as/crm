// pages/Comment/CommentList.tsx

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
  Space,
  Statistic,
  Card,
  Tooltip,
  Modal,
  Form,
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
  CommentOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  WarningOutlined,
  UserOutlined,
  FolderOutlined,
  MailOutlined,
} from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import FilterPopover, { type FilterField } from '../../components/FilterPopover';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import {
  fetchComments,
  createComment,
  updateComment,
  deleteComment,
} from '../../store/slices/commentSlice';
import { useNavigate } from 'react-router-dom';
import type { Comment } from '../../types/comment';
import type { MenuProps } from 'antd';
import { debounce } from 'lodash';
import dayjs from 'dayjs';

const { Search } = Input;
const { Option } = Select;
const { RangePicker } = DatePicker;
const { TextArea } = Input;

// Interface untuk fetch params
export interface FetchCommentParams {
  page?: number;
  limit?: number;
  entity_type?: string;
  entity_ref?: string;
  comment_type?: string;
  comment_email?: string;
  created_by?: string;
  date_from?: string;
  date_to?: string;
}

const CommentList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { comments, loading, error, pagination } = useAppSelector(
    (state) => state.comment
  );

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [entityTypeFilter, setEntityTypeFilter] = useState<string>('');
  const [entityRefFilter, setEntityRefFilter] = useState<string>('');
  const [commentTypeFilter, setCommentTypeFilter] = useState<string>('');
  const [creatorFilter, setCreatorFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [filterPopoverVisible, setFilterPopoverVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);
  const [form] = Form.useForm();

  // Filter states sesuai interface
  const [filters, setFilters] = useState<FetchCommentParams>({
    page: 1,
    limit: 10,
    entity_type: '',
    entity_ref: '',
    comment_type: '',
    created_by: '',
    date_from: '',
    date_to: '',
  });

  // Temporary filter state untuk modal (sebelum apply)
  const [tempFilters, setTempFilters] = useState<FetchCommentParams>({ ...filters });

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
    debounce((params: FetchCommentParams) => {
      dispatch(fetchComments(params));
    }, 500),
    [dispatch]
  );

  const handleModalClose = () => {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  };

  // Initial fetch
//   useEffect(() => {
//     dispatch(fetchComments());
//   }, []);

  // Fetch when filters change
  useEffect(() => {
    const params: FetchCommentParams = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchText) {
      params.entity_ref = searchText;
    }

    if (entityTypeFilter) {
      params.entity_type = entityTypeFilter;
    }

    if (entityRefFilter) {
      params.entity_ref = entityRefFilter;
    }

    if (commentTypeFilter) {
      params.comment_type = commentTypeFilter;
    }

    if (creatorFilter) {
      params.created_by = creatorFilter;
    }

    if (dateRange) {
      params.date_from = dateRange[0];
      params.date_to = dateRange[1];
    }

    debouncedFetch(params);

    return () => {
      debouncedFetch.cancel();
    };
  }, [
    currentPage,
    pageSize,
    searchText,
    entityTypeFilter,
    entityRefFilter,
    commentTypeFilter,
    creatorFilter,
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
    setFilters((prev) => ({ ...prev, entity_ref: value }));
    setCurrentPage(1);
  };

  // Handle date range change
  const handleDateRangeChange = (dates: any) => {
    if (dates && dates[0] && dates[1]) {
      const from = dates[0].format('YYYY-MM-DD');
      const to = dates[1].format('YYYY-MM-DD');
      setDateRange([from, to]);
      setFilters((prev) => ({ ...prev, date_from: from, date_to: to }));
      setCurrentPage(1);
    } else {
      setDateRange(null);
      setFilters((prev) => ({ ...prev, date_from: '', date_to: '' }));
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
      entity_type: entityTypeFilter,
      entity_ref: entityRefFilter,
      comment_type: commentTypeFilter,
      created_by: creatorFilter,
      date_from: dateRange?.[0] || '',
      date_to: dateRange?.[1] || '',
    });
    setFilterPopoverVisible(true);
  };

  // Handle temp filter change
  const handleTempFilterChange = (key: keyof FetchCommentParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Apply filters dari popover
  const handleApplyFilters = () => {
    setEntityTypeFilter(tempFilters.entity_type || '');
    setEntityRefFilter(tempFilters.entity_ref || '');
    setCommentTypeFilter(tempFilters.comment_type || '');
    setCreatorFilter(tempFilters.created_by || '');

    if (tempFilters.date_from && tempFilters.date_to) {
      setDateRange([tempFilters.date_from, tempFilters.date_to]);
    }

    setFilters({ ...tempFilters, page: 1 });
    setCurrentPage(1);
    setFilterPopoverVisible(false);

    message.success('Filters applied successfully');
  };

  // Reset filters
  const handleResetFilters = () => {
    const resetFilters: FetchCommentParams = {
      page: 1,
      limit: pageSize,
      entity_type: '',
      entity_ref: '',
      comment_type: '',
      created_by: '',
      date_from: '',
      date_to: '',
    };

    setTempFilters(resetFilters);
    setFilters(resetFilters);
    setSearchText('');
    setEntityTypeFilter('');
    setEntityRefFilter('');
    setCommentTypeFilter('');
    setCreatorFilter('');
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

  // Handle add comment
  const handleAddComment = () => {
    setAddModalVisible(true);
    form.resetFields();
  };

  // Handle submit add comment
  const handleSubmitAdd = async () => {
    try {
      const values = await form.validateFields();
      await dispatch(createComment(values)).unwrap();
      message.success('Comment created successfully');
      setAddModalVisible(false);
      form.resetFields();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Comment Created Successfully',
        message: 'The comment has been created successfully.',
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Create Failed',
        message: 'Failed to create Comment.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during create.',
      });
    }
  };

  // Handle view details
  const handleViewDetails = (comment: Comment) => {
    setSelectedComment(comment);
    setDetailModalVisible(true);
  };

  // Handle edit
  const handleEdit = (id: number) => {
    navigate(`/dashboard/comments/${id}/edit`);
  };

  // Handle delete
  const handleDelete = async (id: number, content: string) => {
    try {
      await dispatch(deleteComment(id.toString())).unwrap();
      message.success('Comment deleted successfully');

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Comment Deleted Successfully',
        message: `Comment "${content.substring(0, 50)}..." has been deleted successfully.`,
      });
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Delete Failed',
        message: 'Failed to delete Comment.',
        error:
          backendError?.error ||
          err?.message ||
          'Unexpected error occurred during delete.',
      });
    }
  };

  // Get unique values for filters
  const uniqueEntityTypes = Array.from(new Set(comments.map((c) => c.entity_type)))
    .filter(Boolean)
    .sort();

  const uniqueEntityRefs = Array.from(new Set(comments.map((c) => c.entity_ref)))
    .filter(Boolean)
    .sort();

  const uniqueCommentTypes = Array.from(new Set(comments.map((c) => c.comment_type)))
    .filter(Boolean)
    .sort();

  const uniqueCreators = Array.from(new Set(comments.map((c) => c.created_by)))
    .filter(Boolean)
    .sort();

  // Calculate statistics
  const statistics = {
    total: comments.length,
    notes: comments.filter((c) => c.comment_type === 'note').length,
    info: comments.filter((c) => c.comment_type === 'info').length,
    warnings: comments.filter((c) => c.comment_type === 'warning').length,
    uniqueEntities: new Set(comments.map((c) => `${c.entity_type}-${c.entity_ref}`))
      .size,
  };

  // Render comment type badge
  const renderCommentType = (type: string) => {
    const typeConfig: { [key: string]: { color: string; icon: any; bg: string } } = {
      note: {
        color: 'var(--theme-blue-500)',
        icon: <FileTextOutlined />,
        bg: 'rgba(59, 130, 246, 0.1)',
      },
      comment: {
        color: 'var(--theme-purple-500)',
        icon: <CommentOutlined />,
        bg: 'rgba(168, 85, 247, 0.1)',
      },
      info: {
        color: 'var(--theme-emerald-500)',
        icon: <InfoCircleOutlined />,
        bg: 'rgba(16, 185, 129, 0.1)',
      },
      warning: {
        color: 'var(--theme-orange-500)',
        icon: <WarningOutlined />,
        bg: 'rgba(251, 146, 60, 0.1)',
      },
    };

    const config = typeConfig[type] || {
      color: 'var(--theme-text-primary)',
      icon: <CommentOutlined />,
      bg: 'rgba(107, 114, 128, 0.1)',
    };

    return (
      <Tag
        icon={config.icon}
        style={{
          background: config.bg,
          color: config.color,
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Tag>
    );
  };

  // Render entity type badge
  const renderEntityType = (type: string) => {
    return (
      <Tag
        icon={<FolderOutlined />}
        style={{
          background: 'rgba(59, 130, 246, 0.1)',
          color: 'var(--theme-blue-500)',
          border: 'none',
          borderRadius: '6px',
          padding: '4px 12px',
          fontWeight: 500,
        }}
      >
        {type}
      </Tag>
    );
  };

  // Define filter fields for FilterPopover
  const filterFields: FilterField[] = [
    {
      key: 'entity_type',
      label: 'Entity Type',
      icon: <FolderOutlined style={{ color: 'var(--theme-blue-500)' }} />,
      component: (
        <Select
          placeholder="All entity types"
          style={{ width: '100%' }}
          value={tempFilters.entity_type || undefined}
          onChange={(value) => handleTempFilterChange('entity_type', value)}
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
          {uniqueEntityTypes && uniqueEntityTypes.length > 0 ? (
            uniqueEntityTypes.map((type) => (
              <Option key={type} value={type}>
                {type}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No entity types available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by entity type',
    },
    {
      key: 'entity_ref',
      label: 'Entity Reference',
      icon: <SearchOutlined style={{ color: 'var(--theme-purple-500)' }} />,
      component: (
        <Select
          placeholder="All entity references"
          style={{ width: '100%' }}
          value={tempFilters.entity_ref || undefined}
          onChange={(value) => handleTempFilterChange('entity_ref', value)}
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
          {uniqueEntityRefs && uniqueEntityRefs.length > 0 ? (
            uniqueEntityRefs.map((ref) => (
              <Option key={ref} value={ref}>
                {ref}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No entity references available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by entity reference',
    },
    {
      key: 'comment_type',
      label: 'Comment Type',
      icon: <CommentOutlined style={{ color: 'var(--theme-emerald-500)' }} />,
      component: (
        <Select
          placeholder="All comment types"
          style={{ width: '100%' }}
          value={tempFilters.comment_type || undefined}
          onChange={(value) => handleTempFilterChange('comment_type', value)}
          allowClear
          dropdownStyle={{
            backgroundColor: 'var(--theme-bg-secondary)',
            borderColor: 'var(--theme-border-primary)',
          }}
        >
          <Option value="note">Note</Option>
          <Option value="comment">Comment</Option>
          <Option value="info">Info</Option>
          <Option value="warning">Warning</Option>
        </Select>
      ),
      helpText: 'Filter by comment type',
    },
    {
      key: 'created_by',
      label: 'Created By',
      icon: <UserOutlined style={{ color: 'var(--theme-orange-500)' }} />,
      component: (
        <Select
          placeholder="All creators"
          style={{ width: '100%' }}
          value={tempFilters.created_by || undefined}
          onChange={(value) => handleTempFilterChange('created_by', value)}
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
          {uniqueCreators && uniqueCreators.length > 0 ? (
            uniqueCreators.map((creator) => (
              <Option key={creator} value={creator}>
                {creator}
              </Option>
            ))
          ) : (
            <Option value="" disabled>
              No creators available
            </Option>
          )}
        </Select>
      ),
      helpText: 'Filter by creator',
    },
  ];

  const columns = [
    {
      title: 'Comment',
      key: 'comment',
      width: '35%',
      render: (_: any, record: Comment) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            {renderCommentType(record.comment_type)}
            <div
              style={{
                color: 'var(--theme-text-tertiary)',
                fontSize: '12px',
              }}
            >
              ID: {record.id}
            </div>
          </div>
          <Tooltip title={record.content}>
            <div
              style={{
                color: 'var(--theme-text-primary)',
                fontSize: '14px',
                lineHeight: '1.5',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {record.content}
            </div>
          </Tooltip>
        </div>
      ),
    },
    {
      title: 'Entity',
      key: 'entity',
      width: '20%',
      render: (_: any, record: Comment) => (
        <div>
          <div style={{ marginBottom: '4px' }}>{renderEntityType(record.entity_type)}</div>
          <div
            style={{
              color: 'var(--theme-text-secondary)',
              fontSize: '13px',
              fontFamily: 'monospace',
            }}
          >
            {record.entity_ref}
          </div>
        </div>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'comment_email',
      key: 'comment_email',
      width: '15%',
      render: (email: string) => (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--theme-text-secondary)',
            fontSize: '13px',
          }}
        >
          <MailOutlined />
          {email}
        </div>
      ),
    },
    {
      title: 'Created',
      key: 'created',
      width: '15%',
      render: (_: any, record: Comment) => (
        <div>
          <div style={{ color: 'var(--theme-text-primary)', fontWeight: 500 }}>
            {dayjs(record.created_at).format('DD MMM YYYY')}
          </div>
          <div
            style={{
              color: 'var(--theme-text-tertiary)',
              fontSize: '12px',
            }}
          >
            {dayjs(record.created_at).format('HH:mm')}
          </div>
          <div
            style={{
              color: 'var(--theme-text-secondary)',
              fontSize: '11px',
              marginTop: '2px',
            }}
          >
            {record.created_by}
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'action',
      width: '10%',
      render: (_: any, record: Comment) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => handleViewDetails(record),
          },
          {
            key: 'edit',
            label: 'Edit Comment',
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
            onClick: () => handleDelete(record.id, record.content),
          },
        ];

        return (
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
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
                Comments & Notes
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
                <span>System</span>
                <span>•</span>
                <span style={{ color: 'var(--theme-text-primary)' }}>Comments</span>
              </div>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddComment}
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
              Add Comment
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
                title="Total Comments"
                value={statistics.total}
                prefix={<CommentOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Notes"
                value={statistics.notes}
                prefix={<FileTextOutlined style={{ color: 'var(--theme-blue-500)' }} />}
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
                title="Info"
                value={statistics.info}
                prefix={
                  <InfoCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
                }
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
                title="Warnings"
                value={statistics.warnings}
                prefix={<WarningOutlined style={{ color: 'var(--theme-orange-500)' }} />}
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
                title="Entities"
                value={statistics.uniqueEntities}
                prefix={<FolderOutlined style={{ color: 'var(--theme-purple-500)' }} />}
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
                placeholder="Search by entity reference..."
                prefix={<SearchOutlined />}
                style={{ flex: 1, minWidth: '250px' }}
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
                {filters.entity_type && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, entity_type: '' }));
                      setEntityTypeFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Entity Type: {filters.entity_type}
                  </Tag>
                )}
                {filters.entity_ref && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, entity_ref: '' }));
                      setEntityRefFilter('');
                      setSearchText('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Entity Ref: {filters.entity_ref}
                  </Tag>
                )}
                {filters.comment_type && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, comment_type: '' }));
                      setCommentTypeFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Type: {filters.comment_type}
                  </Tag>
                )}
                {filters.created_by && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, created_by: '' }));
                      setCreatorFilter('');
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Creator: {filters.created_by}
                  </Tag>
                )}
                {filters.date_from && filters.date_to && (
                  <Tag
                    closable
                    onClose={() => {
                      setFilters((prev) => ({ ...prev, date_from: '', date_to: '' }));
                      setDateRange(null);
                    }}
                    style={{
                      background: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      color: '#166534',
                    }}
                  >
                    Date: {filters.date_from} to {filters.date_to}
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
              dataSource={comments}
              loading={loading}
              rowKey="id"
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

      {/* Add Comment Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PlusOutlined style={{ color: 'var(--theme-blue-500)' }} />
            <span>Add New Comment</span>
          </div>
        }
        open={addModalVisible}
        onCancel={() => {
          setAddModalVisible(false);
          form.resetFields();
        }}
        onOk={handleSubmitAdd}
        okText="Create"
        cancelText="Cancel"
        width={600}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" style={{ padding: '16px 0' }}>
          <Form.Item
            label="Entity Type"
            name="entity_type"
            rules={[{ required: true, message: 'Please select entity type' }]}
          >
            <Select placeholder="Select entity type">
              <Option value="Quotation">Quotation</Option>
              <Option value="Sales Order">Sales Order</Option>
              <Option value="Customer">Customer</Option>
              <Option value="Invoice">Invoice</Option>
              <Option value="PJP Call">PJP Call</Option>
              <Option value="E-Cash">E-Cash</Option>
              <Option value="Item">Item</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Entity Reference"
            name="entity_ref"
            rules={[{ required: true, message: 'Please enter entity reference' }]}
          >
            <Input placeholder="e.g., CO25110110009301009" />
          </Form.Item>

          <Form.Item
            label="Comment Type"
            name="comment_type"
            rules={[{ required: true, message: 'Please select comment type' }]}
          >
            <Select placeholder="Select comment type">
              <Option value="note">Note</Option>
              <Option value="comment">Comment</Option>
              <Option value="info">Info</Option>
              <Option value="warning">Warning</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Email"
            name="comment_email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter valid email' },
            ]}
          >
            <Input placeholder="sales@uniramagroup.co.id" />
          </Form.Item>

          <Form.Item
            label="Content"
            name="content"
            rules={[{ required: true, message: 'Please enter comment content' }]}
          >
            <TextArea rows={4} placeholder="Enter your comment here..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CommentOutlined style={{ color: 'var(--theme-blue-500)' }} />
            <span>Comment Details</span>
          </div>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={700}
      >
        {selectedComment && (
          <div style={{ padding: '16px 0' }}>
            <div style={{ display: 'grid', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Comment Type
                  </div>
                  <div>{renderCommentType(selectedComment.comment_type)}</div>
                </div>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Entity Type
                  </div>
                  <div>{renderEntityType(selectedComment.entity_type)}</div>
                </div>
              </div>

              <div>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Entity Reference
                </div>
                <div
                  style={{
                    color: 'var(--theme-text-primary)',
                    fontWeight: 500,
                    fontFamily: 'monospace',
                  }}
                >
                  {selectedComment.entity_ref}
                </div>
              </div>

              <div>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Email
                </div>
                <div style={{ color: 'var(--theme-text-primary)' }}>
                  {selectedComment.comment_email}
                </div>
              </div>

              <div>
                <div
                  style={{
                    color: 'var(--theme-text-tertiary)',
                    fontSize: '12px',
                    marginBottom: '4px',
                  }}
                >
                  Content
                </div>
                <div
                  style={{
                    color: 'var(--theme-text-primary)',
                    lineHeight: '1.6',
                    padding: '12px',
                    background: 'var(--theme-bg-secondary)',
                    borderRadius: '8px',
                  }}
                >
                  {selectedComment.content}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Created By
                  </div>
                  <div style={{ color: 'var(--theme-text-primary)' }}>
                    {selectedComment.created_by}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      color: 'var(--theme-text-tertiary)',
                      fontSize: '12px',
                      marginBottom: '4px',
                    }}
                  >
                    Created At
                  </div>
                  <div style={{ color: 'var(--theme-text-primary)' }}>
                    {dayjs(selectedComment.created_at).format('DD MMM YYYY HH:mm:ss')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Result Modal */}
      <Modal
        open={modalConfig.isOpen}
        onCancel={handleModalClose}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {modalConfig.type === 'success' ? (
              <InfoCircleOutlined style={{ color: '#52c41a' }} />
            ) : (
              <InfoCircleOutlined style={{ color: '#ff4d4f' }} />
            )}
            <span>{modalConfig.title}</span>
          </div>
        }
        onOk={handleModalClose}
        okText="OK"
        cancelButtonProps={{ style: { display: 'none' } }}
      >
        <div>
          <p>{modalConfig.message}</p>
          {modalConfig.error && (
            <div style={{ color: '#ff4d4f', marginTop: '8px', fontSize: '12px' }}>
              {modalConfig.error}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default CommentList;