import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Shield, Lock, Users, Home, Bell, Search, Layout } from 'lucide-react';
import { message, Form, Input, Row, Col, Card, Button, InputNumber, Switch, Select, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { createRole } from '../../store/slices/roleSlice';
import type { Role, RoleRequest } from '../../types/role';
import Modal from '../../components/Modal';

const { TextArea } = Input;
const { Option } = Select;

const AddRolePage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { loading } = useAppSelector((state) => state.role);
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

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      // Payload sesuai dengan backend requirements
      const payload: RoleRequest = {
        name: values.name,
        role_name: values.role_name,
        home_page: values.home_page,
        desk_access: values.desk_access ? 1 : 0,
        search_bar: values.search_bar ? 1 : 0,
        notifications: values.notifications ? 1 : 0,
        two_factor_auth: values.two_factor_auth !== undefined ? values.two_factor_auth : undefined,
        disabled: values.is_active ? 0 : 1, // 0=active, 1=disabled
      };
      
      console.log('Payload to send:', payload); // Debug log
      
      await dispatch(createRole(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Role Created Successfully',
        message: `Role "${values.role_name}" has been created successfully.`,
      });
      
      message.success('Role created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);
    
      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create role data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create role');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/role/role-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();
    }
  };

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
                        Add New Role
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new role with access permissions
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
                      {isSaving ? 'Creating...' : 'Create Role'}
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
                  <Form 
                    form={form} 
                    layout="vertical"
                    initialValues={{
                      is_active: true,
                      desk_access: true,
                      search_bar: true,
                      notifications: true,
                      two_factor_auth: 0, // Default: 0 = disabled, 1 = optional, 2 = required
                    }}
                  >
                    {/* Basic Information */}
                    <Card 
                      title={<span><Shield className="w-5 h-5 inline mr-2" />Role Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Name (Username/ID)"
                            name="name"
                            rules={[
                              { required: true, message: 'Please input name!' },
                              { 
                                pattern: /^[a-zA-Z0-9_-]+$/, 
                                message: 'Only alphanumeric, underscore, and dash allowed (no spaces)' 
                              }
                            ]}
                            extra="Unique identifier for the role (e.g., Managerr, admin)"
                          >
                            <Input placeholder="Enter name (e.g., Managerr)" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Role Name (Display Name)"
                            name="role_name"
                            rules={[
                              { required: true, message: 'Please input role name!' },
                              { 
                                pattern: /^[a-zA-Z0-9_-\s]+$/, 
                                message: 'Only alphanumeric, underscore, dash, and spaces allowed' 
                              }
                            ]}
                            extra="Display name for the role (e.g., Manager Role)"
                          >
                            <Input placeholder="Enter role name (e.g., Manager Role)" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      
                      <Form.Item
                        label="Home Page"
                        name="home_page"
                        rules={[
                          { required: true, message: 'Please input home page!' },
                        ]}
                        extra="Default landing page after login"
                      >
                        <Input 
                          placeholder="e.g., /sales/dashboard" 
                          size="large"
                          prefix={<Home className="w-4 h-4 text-gray-400" />}
                        />
                      </Form.Item>
                      
                      <Form.Item 
                        label="Description" 
                        name="description"
                      >
                        <TextArea 
                          placeholder="Enter role description and responsibilities (optional)" 
                          rows={4}
                          showCount
                          maxLength={500}
                        />
                      </Form.Item>
                    </Card>

                    {/* Access Permissions */}
                    <Card 
                      title={<span><Users className="w-5 h-5 inline mr-2" />Access Permissions</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Desk Access"
                            name="desk_access"
                            valuePropName="checked"
                            extra="Allow access to desk/workspace"
                          >
                            <Switch
                              checkedChildren={<Layout className="w-3 h-3" />}
                              unCheckedChildren={<Layout className="w-3 h-3" />}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Search Bar"
                            name="search_bar"
                            valuePropName="checked"
                            extra="Show search bar feature"
                          >
                            <Switch
                              checkedChildren={<Search className="w-3 h-3" />}
                              unCheckedChildren={<Search className="w-3 h-3" />}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Notifications"
                            name="notifications"
                            valuePropName="checked"
                            extra="Enable notifications"
                          >
                            <Switch
                              checkedChildren={<Bell className="w-3 h-3" />}
                              unCheckedChildren={<Bell className="w-3 h-3" />}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Settings */}
                    <Card 
                      title={<span><Lock className="w-5 h-5 inline mr-2" />Role Settings</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Two Factor Authentication"
                            name="two_factor_auth"
                            rules={[{ required: false }]}
                            extra="Security requirement for this role"
                          >
                            <Select placeholder="Select 2FA requirement" size="large">
                              <Option value={0}>Disabled</Option>
                              <Option value={1}>Optional</Option>
                              <Option value={2}>Required</Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Active Status"
                            name="is_active"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Active"
                              unCheckedChildren="Inactive"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Quick Guide Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Quick Guide
                    </h3>
                    <div style={{ fontSize: '13px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>1. Name</strong>
                        <p style={{ margin: '4px 0' }}>Unique ID (e.g., Managerr)</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>2. Role Name</strong>
                        <p style={{ margin: '4px 0' }}>Display name (e.g., Manager Role)</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>3. Home Page</strong>
                        <p style={{ margin: '4px 0' }}>Default landing page</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>4. Access</strong>
                        <p style={{ margin: '4px 0' }}>Set desk, search, and notification permissions</p>
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>5. Security</strong>
                        <p style={{ margin: '4px 0' }}>Configure 2FA requirement</p>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--theme-text-primary)' }}>6. Status</strong>
                        <p style={{ margin: '4px 0' }}>Enable or disable the role</p>
                      </div>
                    </div>
                  </Card>



                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Required fields: Name, Role Name, and Home Page.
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

export default AddRolePage;