import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Shield, User, Lock } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Select, ConfigProvider, theme, Switch } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, UserOutlined, SafetyOutlined, CopyOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchUserPermissions, clearSelectedUserPermission, updateUserPermission, createUserPermission } from '../../store/slices/userPermissionSlice';
import type { UserPermission, UserPermissionRequest } from '../../types/userPermission';
import Modal from '../../components/Modal';
import ActionDropdown from '../../components/ActionDropdown';
import type { MenuProps } from 'antd';
import dayjs from 'dayjs';

const { Option } = Select;

const EditUserPermissionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user_ref } = useParams<{ user_ref: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  // ✅ Get userPermissions array from state (API returns array)
  const { userPermissions, loading, error } = useAppSelector((state) => state.userPermission);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isDuplicateMode, setIsDuplicateMode] = useState(false);
  const [originalPermissionName, setOriginalPermissionName] = useState('');
  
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

  // Detect dark mode
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    
    checkDarkMode();
    
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  // ✅ Fetch data using user_ref parameter
  useEffect(() => {
    if (user_ref) {
      console.log('🔍 Fetching user permission for:', user_ref);
      // Fetch with user_ref filter (backend returns array)
      dispatch(fetchUserPermissions({ user_ref: user_ref, limit: 1 }));
    }
    return () => {
      dispatch(clearSelectedUserPermission());
    };
  }, [user_ref, dispatch]);

  // ✅ Map data from userPermissions[0] to form
  useEffect(() => {
    if (userPermissions && userPermissions.length > 0) {
      const permission = userPermissions[0];
      console.log('✅ Permission data received:', permission);
      
      form.setFieldsValue({
        user_code: permission.user_ref || permission.user_code || '',
        allow: permission.allow || '',
        for_value: permission.for_value || '',
        is_default: permission.is_default === 1,
        apply_to_all_doctypes: permission.apply_to_all_doctypes === 1,
        hide_descendants: permission.hide_descendants === 1,
        applicable_for: permission.applicable_for || '',
      });
    }
  }, [userPermissions, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // Get current permission data
  const currentPermission = userPermissions && userPermissions.length > 0 ? userPermissions[0] : null;

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      if (!currentPermission) {
        message.error('Permission data not found');
        setIsSaving(false);
        return;
      }
      
      const payload: Partial<UserPermissionRequest> = {
        user_code: values.user_code,
        allow: values.allow,
        for_value: values.for_value,
        is_default: values.is_default ? 1 : 0,
        apply_to_all_doctypes: values.apply_to_all_doctypes ? 1 : 0,
        hide_descendants: values.hide_descendants ? 1 : 0,
        applicable_for: values.applicable_for || '',
      };
      
      // Update using the 'name' field from current permission
      await dispatch(updateUserPermission({ 
        name: currentPermission.name, 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'User Permission Updated Successfully',
        message: `User Permission for "${values.user_code}" has been updated successfully.`,
      });
      
      message.success('User permission updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update user permission data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update user permission');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/user-permission/user-permission-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      navigate('/dashboard/user-permission/user-permission-list');
    }
  };

  const handleSwitchToDuplicateMode = () => {
    try {
      if (!currentPermission) {
        message.error('Permission data not found');
        return;
      }
      
      // Save original name
      setOriginalPermissionName(currentPermission.name || '');
      
      // Switch to duplicate mode
      setIsDuplicateMode(true);
      
      message.success({
        content: 'Switched to duplicate mode. You can now edit and create a new User Permission.',
        duration: 5,
      });
      
      console.log('✅ Duplicate mode activated');
      
    } catch (err: any) {
      console.error('Error switching to duplicate mode:', err);
      message.error('Failed to switch to duplicate mode');
    }
  };

  const handleCancelDuplicateMode = () => {
    try {
      // Restore original data
      if (currentPermission) {
        form.setFieldsValue({
          user_code: currentPermission.user_ref || currentPermission.user_code || '',
          allow: currentPermission.allow || '',
          for_value: currentPermission.for_value || '',
          is_default: currentPermission.is_default === 1,
          apply_to_all_doctypes: currentPermission.apply_to_all_doctypes === 1,
          hide_descendants: currentPermission.hide_descendants === 1,
          applicable_for: currentPermission.applicable_for || '',
        });
      }
      
      setIsDuplicateMode(false);
      
      message.info('Cancelled duplicate mode. Returned to edit mode.');
      
    } catch (err: any) {
      console.error('Error cancelling duplicate mode:', err);
      message.error('Failed to cancel duplicate mode');
    }
  };

  const handleCreateFromDuplicate = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<UserPermissionRequest> = {
        user_code: values.user_code,
        allow: values.allow,
        for_value: values.for_value,
        is_default: values.is_default ? 1 : 0,
        apply_to_all_doctypes: values.apply_to_all_doctypes ? 1 : 0,
        hide_descendants: values.hide_descendants ? 1 : 0,
        applicable_for: values.applicable_for || '',
      };

      const response = await dispatch(createUserPermission(payload)).unwrap();
      
      const newPermissionUserRef = response?.user_ref;

      if (newPermissionUserRef) {
        setModalConfig({
          isOpen: true,
          type: 'success',
          title: 'New User Permission Created Successfully',
          message: `A new User Permission has been created from "${originalPermissionName}". Redirecting...`,
        });
        
        // Redirect to edit page of new permission using user_ref
        setTimeout(() => {
          navigate(`/dashboard/user-permission/user-permission-list/${newPermissionUserRef}/edit-user-permission`);
        }, 1500);
      } else {
        setModalConfig({
          isOpen: true,
          type: 'success',
          title: 'New User Permission Created Successfully',
          message: `A new User Permission has been created from "${originalPermissionName}".`,
        });
      }
      
      message.success('New User Permission created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create new User Permission.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create new User Permission');
    } finally {
      setIsSaving(false);
    }
  };

  const actionMenuItems: MenuProps['items'] = isDuplicateMode ? [
    // DUPLICATE MODE - Only create
    {
      key: 'create',
      label: 'Create User Permission',
      icon: <Save className="w-4 h-4" />,
      onClick: handleCreateFromDuplicate,
      disabled: isSaving,
    },
    {
      type: 'divider',
    },
    {
      key: 'cancel-duplicate',
      label: 'Cancel Duplicate',
      icon: <X className="w-4 h-4" />,
      onClick: handleCancelDuplicateMode,
      danger: true,
    },
  ] : [
    // EDIT MODE - Normal actions
    {
      key: 'save',
      label: 'Save Changes',
      icon: <Save className="w-4 h-4" />,
      onClick: handleSave,
    },
    {
      type: 'divider',
    },
    {
      key: 'duplicate',
      label: 'Duplicate as New',
      icon: <CopyOutlined />,
      onClick: handleSwitchToDuplicateMode,
    },
  ];

  // Permission type options
  const permissionTypes = [
    { value: 'Territory', label: 'Territory', icon: '🗺️' },
    { value: 'Customer', label: 'Customer', icon: '👤' },
    { value: 'Branch', label: 'Branch', icon: '🏢' },
    { value: 'Warehouse', label: 'Warehouse', icon: '📦' },
    { value: 'Company', label: 'Company', icon: '🏭' },
    { value: 'Cost Center', label: 'Cost Center', icon: '💰' },
    { value: 'Item Group', label: 'Item Group', icon: '📋' },
  ];

  // ✅ Loading check using userPermissions
  if (loading && (!userPermissions || userPermissions.length === 0)) {
    return (
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />
        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            background: 'var(--theme-bg-primary)'
          }}>
            <Spin size="large" />
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: isDark ? {
          colorPrimary: '#3fb950',
          colorBgContainer: '#161b22',
          colorBgElevated: '#161b22',
          colorBorder: '#30363d',
          colorText: '#e6edf3',
          colorTextSecondary: '#8b949e',
          colorTextTertiary: '#6e7681',
          colorBgLayout: '#0d1117',
        } : undefined,
      }}
    >
      <div className="flex h-screen theme-bg-primary">
        <Sidebar />

        <div className="flex-1 overflow-auto flex flex-col">
          <Navbar />

          <div style={{ flex: 1, background: 'var(--theme-bg-primary)' }}>
            {/* Header */}
            <div className="theme-bg-secondary border-b theme-border sticky top-0 z-10">
              <div style={{ padding: '16px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                      onClick={handleCancel}
                      className="p-2 theme-hover rounded-lg theme-text-secondary hover:theme-text-primary"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h1 style={{ 
                        fontSize: '24px', 
                        fontWeight: 600,
                        color: 'var(--theme-text-primary)',
                        marginBottom: '4px'
                      }}>
                        {isDuplicateMode ? 'Create New User Permission (Duplicate)' : 'Edit User Permission'}
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        {isDuplicateMode 
                          ? `Creating new User Permission from "${originalPermissionName}"` 
                          : 'Update user permission information and settings'
                        }
                      </p>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={handleCancel}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        color: 'var(--theme-text-secondary)',
                        border: '1px solid var(--theme-border-primary)',
                        background: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}
                      className="theme-hover"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                    
                    <ActionDropdown
                      showSaveButton={true}
                      onSave={isDuplicateMode ? handleCreateFromDuplicate : handleSave}
                      saveButtonText={isDuplicateMode ? 'Create' : 'Save'}
                      saveButtonLoading={isSaving}
                      showCancelButton={false}
                      items={actionMenuItems}
                      buttonText="More"
                      buttonType="default"
                      loading={isSaving}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '4fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* User Information */}
                    <Card 
                      title={<span><User className="w-5 h-5 inline mr-2" />User Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            label="User Code / Email"
                            name="user_code"
                            rules={[{ required: true, message: 'Please enter user code or email!' }]}
                            help="Enter the user's email address or user code"
                          >
                            <Input 
                              placeholder="e.g., ekamariyanti95@gmail.com" 
                              size="large"
                              prefix={<UserOutlined style={{ color: 'var(--theme-text-tertiary)' }} />}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Permission Details */}
                    <Card 
                      title={<span><Lock className="w-5 h-5 inline mr-2" />Permission Details</span>}
                      style={{ borderRadius: '12px', marginTop: '24px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Permission Type" 
                            name="allow"
                            rules={[{ required: true, message: 'Please select permission type!' }]}
                            help="Select the type of resource this permission applies to"
                          >
                            <Select 
                              placeholder="Select permission type" 
                              size="large"
                              showSearch
                            >
                              {permissionTypes.map((type) => (
                                <Option key={type.value} value={type.value}>
                                  <span>{type.icon} {type.label}</span>
                                </Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="For Value" 
                            name="for_value"
                            rules={[{ required: true, message: 'Please enter the value!' }]}
                            help="Specific value for this permission (e.g., Territory name)"
                          >
                            <Input 
                              placeholder="e.g., Kapal, Jawa Timur" 
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item 
                            label="Applicable For (Optional)" 
                            name="applicable_for"
                            help="Specify which doctype this permission applies to (leave empty for all)"
                          >
                            <Input 
                              placeholder="e.g., Sales Invoice, Purchase Order" 
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Permission Settings */}
                    <Card 
                      title={<span><Shield className="w-5 h-5 inline mr-2" />Permission Settings</span>}
                      style={{ borderRadius: '12px', marginTop: '24px' }}
                    >
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item 
                            label="Is Default Permission" 
                            name="is_default"
                            valuePropName="checked"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <Switch />
                              <span style={{ color: 'var(--theme-text-secondary)', fontSize: '14px' }}>
                                Set this as the default permission for the user
                              </span>
                            </div>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item 
                            label="Apply to All Doctypes" 
                            name="apply_to_all_doctypes"
                            valuePropName="checked"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <Switch />
                              <span style={{ color: 'var(--theme-text-secondary)', fontSize: '14px' }}>
                                Apply this permission to all document types
                              </span>
                            </div>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item 
                            label="Hide Descendants" 
                            name="hide_descendants"
                            valuePropName="checked"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <Switch />
                              <span style={{ color: 'var(--theme-text-secondary)', fontSize: '14px' }}>
                                Hide child records in hierarchical structures
                              </span>
                            </div>
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Summary
                    </h3>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Permission Type</span>}
                      value={form.getFieldValue('allow') || 'Not selected'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>User</span>}
                      value={form.getFieldValue('user_code') || 'Not entered'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '14px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>For Value</span>}
                      value={form.getFieldValue('for_value') || 'Not entered'}
                      valueStyle={{ color: 'var(--theme-emerald-500)', fontSize: '14px' }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  {/* Settings Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Settings Status
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {form.getFieldValue('is_default') ? (
                          <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
                        ) : (
                          <CloseCircleOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
                        )}
                        <span><strong>Default:</strong> {form.getFieldValue('is_default') ? 'Yes' : 'No'}</span>
                      </div>
                      <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {form.getFieldValue('apply_to_all_doctypes') ? (
                          <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
                        ) : (
                          <CloseCircleOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
                        )}
                        <span><strong>All Doctypes:</strong> {form.getFieldValue('apply_to_all_doctypes') ? 'Yes' : 'No'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {form.getFieldValue('hide_descendants') ? (
                          <CheckCircleOutlined style={{ color: 'var(--theme-emerald-500)' }} />
                        ) : (
                          <CloseCircleOutlined style={{ color: 'var(--theme-text-tertiary)' }} />
                        )}
                        <span><strong>Hide Descendants:</strong> {form.getFieldValue('hide_descendants') ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </Card>

                  {/* Metadata Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Metadata
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {currentPermission?.created_at ? dayjs(currentPermission.created_at).format('DD MMM YYYY HH:mm') : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Updated:</strong> {currentPermission?.updated_at ? dayjs(currentPermission.updated_at).format('DD MMM YYYY HH:mm') : 'N/A'}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </div>

        {/* Success/Error Modal */}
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
    </ConfigProvider>
  );
};

export default EditUserPermissionPage;