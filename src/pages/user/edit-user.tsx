import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, User as UserIcon, Key } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Select, ConfigProvider, theme, Switch, Button } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchUserById, clearSelectedUser, updateUser } from '../../store/slices/userSlice';
import type { User } from '../../types/user';
import Modal from '../../components/Modal';
import ApiKeyModal from '../../components/Apikeymodal';
import { generateApiKey } from '../../services/Apikeyservice';

const EditUserPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedUser, loading, error } = useAppSelector((state) => state.user);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [generatedApiKey, setGeneratedApiKey] = useState('');
  const [generatedApiSecret, setGeneratedApiSecret] = useState('');
  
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
    if (name) {
      dispatch(fetchUserById(name));
    }
    return () => {
      dispatch(clearSelectedUser());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedUser) {
      form.setFieldsValue({
        name: selectedUser.name || '',
        enabled: selectedUser.enabled === 1,
        email: selectedUser.email || '',
        first_name: selectedUser.first_name || '',
        middle_name: selectedUser.middle_name || '',
        last_name: selectedUser.last_name || '',
        username: selectedUser.username || '',
        user_image: selectedUser.user_image || '',
        role_ref: selectedUser.role_ref || '',
        role_name: selectedUser.role_name || '',
        api_key: selectedUser.api_key || '',
        api_secret: selectedUser.api_secret || '',
        user_type: selectedUser.user_type || '',
        active: selectedUser.active === 1,
      });
    }
  }, [selectedUser, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleGenerateApiKey = async () => {
    try {
      setIsGeneratingKey(true);
      const response = await generateApiKey();
      
      if (response.code === 200 && response.data) {
        setGeneratedApiKey(response.data.api_key);
        setGeneratedApiSecret(response.data.api_secret);
        setApiKeyModalOpen(true);
        message.success('API credentials generated successfully!');
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Failed to generate API credentials');
      console.error('API Key Generation Error:', err);
    } finally {
      setIsGeneratingKey(false);
    }
  };

  const handleApiKeyConfirm = (apiKey: string, apiSecret: string) => {
    form.setFieldsValue({
      api_key: apiKey,
      api_secret: '••••••••••••••••', // Mask the secret
    });
    // Store the actual secret temporarily for saving
    form.setFieldValue('api_secret_actual', apiSecret);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const payload: Partial<User> = {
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
        // Use the actual secret if it was just generated, otherwise use the form value
        api_secret: values.api_secret_actual || values.api_secret,
        user_type: values.user_type,
        active: values.active ? 1 : 0,
      };
      
      await dispatch(updateUser({ 
        name: name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'User Updated Successfully',
        message: `User "${values.username}" has been updated successfully.`,
        payload: JSON.stringify(payload, null, 2),
      });
      
      message.success('User updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update user data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update user');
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

  if (loading && !selectedUser) {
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
                        Edit User
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update user information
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
                gridTemplateColumns: '4fr 1fr',
                gap: '24px',
                width: '100%',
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
                            <Input placeholder="Enter user ID" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Username"
                            name="username"
                            rules={[{ required: true, message: 'Please input username!' }]}
                          >
                            <Input placeholder="Enter username" size="large" />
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
                            <Input placeholder="Enter email" size="large" />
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
                      style={{ borderRadius: '12px', marginTop: '25px' }}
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
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* API Credentials */}
                    <Card 
                      title={<span><Key className="w-5 h-5 inline mr-2" />API Credentials (Optional)</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                      extra={
                        <Button
                          type="primary"
                          icon={<Key className="w-4 h-4" />}
                          onClick={handleGenerateApiKey}
                          loading={isGeneratingKey}
                          style={{
                            background: 'var(--theme-emerald-500)',
                            borderColor: 'var(--theme-emerald-500)',
                          }}
                        >
                          Generate New Keys
                        </Button>
                      }
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="API Key"
                            name="api_key"
                          >
                            <Input placeholder="Enter API key (optional)" size="large" />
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
                      <Form.Item name="api_secret_actual" hidden>
                        <Input type="hidden" />
                      </Form.Item>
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
                        <strong>Username:</strong> {form.getFieldValue('username') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Email:</strong> {form.getFieldValue('email') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Role:</strong> {form.getFieldValue('role_name') || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>User Type:</strong> {form.getFieldValue('user_type') || 'N/A'}
                      </div>
                      <div>
                        <strong>Status:</strong> {form.getFieldValue('enabled') ? 'Enabled' : 'Disabled'}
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
                        <strong>Created:</strong> {selectedUser?.created_at ? new Date(selectedUser.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedUser?.updated_at ? new Date(selectedUser.updated_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Last Active:</strong> {selectedUser?.last_active ? new Date(selectedUser.last_active).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
            <Footer />
          </div>
        </div>

        {/* API Key Modal */}
        <ApiKeyModal
          isOpen={apiKeyModalOpen}
          onClose={() => setApiKeyModalOpen(false)}
          apiKey={generatedApiKey}
          apiSecret={generatedApiSecret}
          onConfirm={handleApiKeyConfirm}
        />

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

export default EditUserPage;