import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Shield, User, Lock } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Select, ConfigProvider, theme, Switch } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, UserOutlined, SafetyOutlined } from '@ant-design/icons';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { createUserPermission } from '../../store/slices/userPermissionSlice';
import type { UserPermissionRequest } from '../../types/userPermission';
import Modal from '../../components/Modal';

const { Option } = Select;

const AddUserPermissionPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { loading, error } = useAppSelector((state) => state.userPermission);
  
  const [isSaving, setIsSaving] = useState(false);
  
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

  useEffect(() => {
    // Set default values
    form.setFieldsValue({
      is_default: false,
      apply_to_all_doctypes: true,
      hide_descendants: false,
    });
  }, [form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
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
      
      await dispatch(createUserPermission(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'User Permission Created Successfully',
        message: `User Permission for "${values.user_code}" has been created successfully.`,
      });
      
      message.success('User permission created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create user permission data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create user permission');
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

  if (loading) {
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
                        Add New User Permission
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new user permission with access control settings
                      </p>
                    </div>
                  </div>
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
                    <button
                      onClick={handleSave}
                      disabled={isSaving}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        background: 'var(--theme-emerald-500)',
                        color: 'white',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        opacity: isSaving ? 0.5 : 1
                      }}
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Creating...' : 'Create Permission'}
                    </button>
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
                              <Switch defaultChecked />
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

                  {/* Required Fields Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Required Fields
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <ul style={{ paddingLeft: '20px', margin: 0 }}>
                        <li>User Code / Email</li>
                        <li>Permission Type</li>
                        <li>For Value</li>
                      </ul>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fill in all required fields. The permission will control what resources the user can access.
                    </p>
                    <button style={{
                      fontSize: '14px',
                      color: 'var(--theme-emerald-500)',
                      fontWeight: 500,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 0
                    }}>
                      View Documentation →
                    </button>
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

export default AddUserPermissionPage;