import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Shield, Lock, Home, Bell, Search, Layout, Users } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, Button, InputNumber, Switch, Select, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchRoleByName, clearSelectedRole, updateRole } from '../../store/slices/roleSlice';
import type { Role } from '../../types/role';
import Modal from '../../components/Modal';

const { TextArea } = Input;
const { Option } = Select;

const EditRolePage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedRole, loading, error } = useAppSelector((state) => state.role);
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
    if (name) {
      dispatch(fetchRoleByName(name));
    }
    return () => {
      dispatch(clearSelectedRole());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedRole) {
      form.setFieldsValue({
        role_name: selectedRole.role_name || '',
        home_page: selectedRole.home_page || '',
        desk_access: selectedRole.desk_access === 1,
        search_bar: selectedRole.search_bar === 1,
        notifications: selectedRole.notifications === 1,
        two_factor_auth: selectedRole.two_factor_auth !== undefined ? selectedRole.two_factor_auth : 0,
        is_active: selectedRole.disabled === 0, // disabled 0 = active, disabled 1 = inactive
        description: selectedRole.description || '',
      });
    }
  }, [selectedRole, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      // Payload sesuai dengan struktur yang diminta
      const payload = {
        role_name: values.role_name,
        home_page: values.home_page,
        desk_access: values.desk_access ? 1 : 0,
        search_bar: values.search_bar ? 1 : 0,
        notifications: values.notifications ? 1 : 0,
        two_factor_auth: values.two_factor_auth !== undefined ? values.two_factor_auth : 0,
        disabled: values.is_active ? 0 : 1, // is_active true = disabled 0 (active)
      };
      
      console.log('Payload to send:', payload); // Debug log
      
      await dispatch(updateRole({ 
        name: selectedRole?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Role Updated Successfully',
        message: `Role "${values.role_name}" has been updated successfully.`,
      });
      
      message.success('Role updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update role data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update role');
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

  if (loading && !selectedRole) {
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
                        Edit Role
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update role information and permissions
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
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '2fr 1fr',
                gap: '24px',
                width: '100%',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card 
                      title={<span><Shield className="w-5 h-5 inline mr-2" />Role Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Name (System ID)"
                            extra="System identifier - cannot be changed"
                          >
                            <Input 
                              value={selectedRole?.name || name || ''} 
                              size="large" 
                              disabled 
                              style={{ background: 'var(--theme-bg-tertiary)' }}
                            />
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
                            extra="Display name for the role"
                          >
                            <Input placeholder="e.g., Senior Sales Manager" size="large" />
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
                          placeholder="e.g., /sales/senior-dashboard" 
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
                  {/* Status Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Role Status
                    </h3>
                    <Tag 
                      color={selectedRole?.disabled === 0 ? 'success' : 'default'}
                      style={{ 
                        width: '100%', 
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      {selectedRole?.disabled === 0 ? '● Active' : '● Inactive'}
                    </Tag>
                    <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', marginTop: '12px' }}>
                      {selectedRole?.disabled === 0 ? 'Role is available for assignment' : 'Role is currently disabled'}
                    </p>
                  </Card>

                  {/* Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Role Name</span>}
                      value={selectedRole?.role_name || 'N/A'} 
                      prefix={<Shield className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Home Page</span>}
                      value={selectedRole?.home_page || 'N/A'}
                      prefix={<Home className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '14px' }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  {/* Access Summary Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Access Summary
                    </h3>
                    <div style={{ fontSize: '13px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span>Desk Access:</span>
                        <Tag color={selectedRole?.desk_access === 1 ? 'success' : 'default'}>
                          {selectedRole?.desk_access === 1 ? 'Enabled' : 'Disabled'}
                        </Tag>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span>Search Bar:</span>
                        <Tag color={selectedRole?.search_bar === 1 ? 'success' : 'default'}>
                          {selectedRole?.search_bar === 1 ? 'Enabled' : 'Disabled'}
                        </Tag>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span>Notifications:</span>
                        <Tag color={selectedRole?.notifications === 1 ? 'success' : 'default'}>
                          {selectedRole?.notifications === 1 ? 'Enabled' : 'Disabled'}
                        </Tag>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>2FA:</span>
                        <Tag color={
                          selectedRole?.two_factor_auth === 2 ? 'error' : 
                          selectedRole?.two_factor_auth === 1 ? 'warning' : 
                          'default'
                        }>
                          {selectedRole?.two_factor_auth === 2 ? 'Required' : 
                           selectedRole?.two_factor_auth === 1 ? 'Optional' : 
                           'Disabled'}
                        </Tag>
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
                        <strong>Created:</strong> {selectedRole?.created_at ? new Date(selectedRole.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created By:</strong> {selectedRole?.created_by || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedRole?.updated_at ? new Date(selectedRole.updated_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Updated By:</strong> {selectedRole?.updated_by || 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fields marked with * are required. Update role settings to modify access permissions and security requirements.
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

export default EditRolePage;