import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, User as UserIcon } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Switch } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { createUser } from '../../store/slices/userSlice';
import type { UserRequest } from '../../types/user';
import Modal from '../../components/Modal';

const AddUserPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { loading, error } = useAppSelector((state) => state.user);
  
  const [isSaving, setIsSaving] = useState(false);
  
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'success' | 'error';
    title: string;
    message: string;
    error?: string;
    payload?: string;
  }>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    error: '',
    payload: undefined,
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
      enabled: 1,
      active: 1,
      user_type: 'System User',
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
      
      const payload: Partial<UserRequest> = {
        name: values.name,
        enabled: values.enabled ? 1 : 0,
        email: values.email,
        first_name: values.first_name,
        middle_name: values.middle_name,
        last_name: values.last_name,
        full_name: `${values.first_name} ${values.middle_name || ''} ${values.last_name}`.trim(),
        username: values.username,
        user_image: values.user_image,
        role_ref: values.role_ref,
        role_name: values.role_name,
        api_key: values.api_key,
        api_secret: values.api_secret,
        user_type: values.user_type,
        active: values.active ? 1 : 0,
      };
      
      await dispatch(createUser(payload)).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'User Created Successfully',
        message: `User "${values.username}" has been created successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('User created successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Creation Failed',
        message: 'Failed to create user data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during creation.',
      });
      message.error(err?.message || 'Failed to create user');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/user/user-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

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
                        Add New User
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Create a new user account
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
                      {isSaving ? 'Creating...' : 'Create User'}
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
                width: '100%',
                gap: '24px',
                margin: '0 auto'
              }}>
                {/* Main Form Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <Form form={form} layout="vertical">
                    {/* Basic Information */}
                    <Card 
                      title={<span><UserIcon className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="User ID (Name)"
                            name="name"
                            rules={[{ required: true, message: 'Please input user ID!' }]}
                          >
                            <Input placeholder="e.g., USER-001" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Username"
                            name="username"
                            rules={[{ required: true, message: 'Please input username!' }]}
                          >
                            <Input placeholder="e.g., john.doe" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="First Name"
                            name="first_name"
                            rules={[{ required: true, message: 'Please input first name!' }]}
                          >
                            <Input placeholder="Enter first name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Middle Name"
                            name="middle_name"
                          >
                            <Input placeholder="Enter middle name (optional)" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Last Name"
                            name="last_name"
                            rules={[{ required: true, message: 'Please input last name!' }]}
                          >
                            <Input placeholder="Enter last name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Email"
                            name="email"
                            rules={[
                              { required: true, message: 'Please input email!' },
                              { type: 'email', message: 'Please enter a valid email!' }
                            ]}
                          >
                            <Input placeholder="e.g., john.doe@example.com" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="User Image URL"
                            name="user_image"
                          >
                            <Input placeholder="Enter image URL (optional)" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Role & Access */}
                    <Card 
                      title={<span><UserIcon className="w-5 h-5 inline mr-2" />Role & Access</span>}
                      style={{ borderRadius: '12px',marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Role Reference"
                            name="role_ref"
                          >
                            <Input placeholder="Enter role reference" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Role Name"
                            name="role_name"
                            rules={[{ required: true, message: 'Please input role name!' }]}
                          >
                            <Select placeholder="Select role" size="large">
                              <Select.Option value="Administrator">Administrator</Select.Option>
                              <Select.Option value="Manager">Manager</Select.Option>
                              <Select.Option value="Sales">Sales</Select.Option>
                              <Select.Option value="Viewer">Viewer</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="User Type"
                            name="user_type"
                            rules={[{ required: true, message: 'Please select user type!' }]}
                          >
                            <Select placeholder="Select user type" size="large">
                              <Select.Option value="System User">System User</Select.Option>
                              <Select.Option value="Website User">Website User</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Status"
                            name="enabled"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Enabled"
                              unCheckedChildren="Disabled"
                              defaultChecked
                            />
                          </Form.Item>
                        </Col>
                      </Row>

                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Active"
                            name="active"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Active"
                              unCheckedChildren="Inactive"
                              defaultChecked
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* API Credentials */}
                    <Card 
                      title={<span><UserIcon className="w-5 h-5 inline mr-2" />API Credentials (Optional)</span>}
                      style={{ borderRadius: '12px',marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="API Key"
                            name="api_key"
                          >
                            <Input.Password placeholder="Enter API key (optional)" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="API Secret"
                            name="api_secret"
                          >
                            <Input.Password placeholder="Enter API secret (optional)" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>
                  </Form>
                </div>

                {/* Right Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Details Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '16px' }}>
                      Details
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Username:</strong> {form.getFieldValue('username') || 'Not set'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Email:</strong> {form.getFieldValue('email') || 'Not set'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Role:</strong> {form.getFieldValue('role_name') || 'Not selected'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>User Type:</strong> {form.getFieldValue('user_type') || 'Not selected'}
                      </div>
                      <div>
                        <strong>Status:</strong> {form.getFieldValue('enabled') ? 'Enabled' : 'Disabled'}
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
                        <li>User ID (Name)</li>
                        <li>Username</li>
                        <li>First Name</li>
                        <li>Last Name</li>
                        <li>Email</li>
                        <li>Role Name</li>
                        <li>User Type</li>
                      </ul>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fill in all required fields to create a new user. API credentials are optional.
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
          payload={modalConfig.payload}
        />
      </div>
    </ConfigProvider>
  );
};

export default AddUserPage;