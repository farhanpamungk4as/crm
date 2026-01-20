import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, X, Building2, Network, Settings, Shield } from 'lucide-react';
import { message, Spin, Form, Input, Row, Col, Card, Statistic, Tag, Button, Switch, Select, ConfigProvider, theme } from 'antd';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hook';
import { fetchDivisionByName, clearSelectedDivision, updateDivision } from '../../store/slices/divisionsSlice';
import type { Division } from '../../types/division';
import Modal from '../../components/Modal';

const { TextArea } = Input;

const EditDivisionPage: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  
  const { selectedDivision, loading, error } = useAppSelector((state) => state.division);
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
      dispatch(fetchDivisionByName(name));
    }
    return () => {
      dispatch(clearSelectedDivision());
    };
  }, [name, dispatch]);

  useEffect(() => {
    if (selectedDivision) {
      form.setFieldsValue({
        name: selectedDivision.name || '',
        company_name: selectedDivision.company_name || '',
        division_code: selectedDivision.division_code || '',
        division_name: selectedDivision.division_name || '',
        sub_channel: selectedDivision.sub_channel || '',
        is_group: selectedDivision.is_group || 0,
        old_parent: selectedDivision.old_parent || '',
        parent_division: selectedDivision.parent_division || '',
        division_head: selectedDivision.division_head || '',
        recalculate: selectedDivision.recalculate || 0,
        revalidate: selectedDivision.revalidate || 0,
        principle_has_own_system: selectedDivision.principle_has_own_system || 0,
        principal_url: selectedDivision.principal_url || '',
        grant_type: selectedDivision.grant_type || '',
        client_id: selectedDivision.client_id || '',
        client_secret: selectedDivision.client_secret || '',
        client_id_scope: selectedDivision.client_id_scope || '',
        login_url: selectedDivision.login_url || '',
        username: selectedDivision.username || '',
        password: selectedDivision.password || '',
        api_token: selectedDivision.api_token || '',
        validation_type: selectedDivision.validation_type || '',
        enable_integration: selectedDivision.enable_integration || 0,
        sync_quotation_from_ftp: selectedDivision.sync_quotation_from_ftp || 0,
      });
    }
  }, [selectedDivision, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setIsSaving(true);
      
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const updated_by = user?.username || 'admin';
      
      const payload: Partial<Division> = {
        name: values.name || '',
        company_name: values.company_name,
        division_code: values.division_code,
        division_name: values.division_name,
        sub_channel: values.sub_channel,
        is_group: values.is_group ? 1 : 0,
        old_parent: values.old_parent,
        parent_division: values.parent_division,
        division_head: values.division_head,
        recalculate: values.recalculate ? 1 : 0,
        revalidate: values.revalidate ? 1 : 0,
        principle_has_own_system: values.principle_has_own_system ? 1 : 0,
        principal_url: values.principal_url,
        grant_type: values.grant_type,
        client_id: values.client_id,
        client_secret: values.client_secret,
        client_id_scope: values.client_id_scope,
        login_url: values.login_url,
        username: values.username,
        password: values.password,
        api_token: values.api_token,
        validation_type: values.validation_type,
        enable_integration: values.enable_integration ? 1 : 0,
        sync_quotation_from_ftp: values.sync_quotation_from_ftp ? 1 : 0,
        updated_by,
        updated_at: new Date().toISOString(),
      };
      
      await dispatch(updateDivision({ 
        name: selectedDivision?.name || name || '', 
        payload: payload 
      })).unwrap();

      setModalConfig({
        isOpen: true,
        type: 'success',
        title: 'Division Updated Successfully',
        message: `Division "${values.division_name || values.name}" has been updated successfully.`,
      });
      
      message.success('Division updated successfully!');
    } catch (err: any) {
      const backendError = err?.response?.data || (typeof err === 'object' ? err : null);

      setModalConfig({
        isOpen: true,
        type: 'error',
        title: backendError?.message || 'Update Failed',
        message: 'Failed to update division data.',
        error: backendError?.error || err?.message || 'Unexpected error occurred during update.',
      });
      message.error(err?.message || 'Failed to update division');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/division/division-list');
  };

  const handleModalClose = () => {
    setModalConfig(prev => ({ ...prev, isOpen: false }));
    if (modalConfig.type === 'success') {
      window.location.reload();

    }
  };

  if (loading && !selectedDivision) {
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
                        Edit Division
                      </h1>
                      <p style={{ 
                        fontSize: '14px',
                        color: 'var(--theme-text-secondary)'
                      }}>
                        Update division information and integration settings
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
                      title={<span><Building2 className="w-5 h-5 inline mr-2" />Basic Information</span>}
                      style={{ borderRadius: '12px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Division Name (System ID)"
                            name="name"
                            rules={[{ required: true, message: 'Please input division name!' }]}
                          >
                            <Input placeholder="Enter system name" size="large" disabled />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Division Code" 
                            name="division_code"
                            rules={[{ required: true, message: 'Please input division code!' }]}
                          >
                            <Input placeholder="e.g., DIV-001" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Company Name"
                            name="company_name"
                            rules={[{ required: true, message: 'Please input company name!' }]}
                          >
                            <Input placeholder="Enter company name" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Division Name (Display)" 
                            name="division_name"
                          >
                            <Input placeholder="Enter display name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Sub Channel" 
                            name="sub_channel"
                          >
                            <Input placeholder="Enter sub channel" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Division Head" 
                            name="division_head"
                          >
                            <Input placeholder="Enter division head name" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Hierarchy */}
                    <Card 
                      title={<span><Network className="w-5 h-5 inline mr-2" />Division Hierarchy</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Is Group"
                            name="is_group"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ is_group: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Parent Division" 
                            name="parent_division"
                          >
                            <Input placeholder="Enter parent division" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Old Parent" 
                            name="old_parent"
                          >
                            <Input placeholder="Enter old parent" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Settings */}
                    <Card 
                      title={<span><Settings className="w-5 h-5 inline mr-2" />Division Settings</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={8}>
                          <Form.Item
                            label="Recalculate"
                            name="recalculate"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ recalculate: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Revalidate"
                            name="revalidate"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ revalidate: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={8}>
                          <Form.Item
                            label="Enable Integration"
                            name="enable_integration"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ enable_integration: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            label="Principal Has Own System"
                            name="principle_has_own_system"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ principle_has_own_system: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            label="Sync Quotation from FTP"
                            name="sync_quotation_from_ftp"
                            valuePropName="checked"
                          >
                            <Switch
                              checkedChildren="Yes"
                              unCheckedChildren="No"
                              onChange={(checked) => form.setFieldsValue({ sync_quotation_from_ftp: checked ? 1 : 0 })}
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    </Card>

                    {/* Integration Configuration */}
                    <Card 
                      title={<span><Shield className="w-5 h-5 inline mr-2" />Integration Configuration</span>}
                      style={{ borderRadius: '12px', marginTop: '25px' }}
                    >
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Principal URL" 
                            name="principal_url"
                          >
                            <Input placeholder="https://api.example.com" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Login URL" 
                            name="login_url"
                          >
                            <Input placeholder="https://login.example.com" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Grant Type" 
                            name="grant_type"
                          >
                            <Select placeholder="Select grant type" size="large">
                              <Select.Option value="client_credentials">Client Credentials</Select.Option>
                              <Select.Option value="password">Password</Select.Option>
                              <Select.Option value="authorization_code">Authorization Code</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Validation Type" 
                            name="validation_type"
                          >
                            <Select placeholder="Select validation type" size="large">
                              <Select.Option value="oauth2">OAuth 2.0</Select.Option>
                              <Select.Option value="api_key">API Key</Select.Option>
                              <Select.Option value="basic">Basic Auth</Select.Option>
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Client ID" 
                            name="client_id"
                          >
                            <Input placeholder="Enter client ID" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Client Secret" 
                            name="client_secret"
                          >
                            <Input.Password placeholder="Enter client secret" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Client ID Scope" 
                            name="client_id_scope"
                          >
                            <Input placeholder="Enter scope" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="API Token" 
                            name="api_token"
                          >
                            <Input.Password placeholder="Enter API token" size="large" />
                          </Form.Item>
                        </Col>
                      </Row>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item 
                            label="Username" 
                            name="username"
                          >
                            <Input placeholder="Enter username" size="large" />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item 
                            label="Password" 
                            name="password"
                          >
                            <Input.Password placeholder="Enter password" size="large" />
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
                      Division Status
                    </h3>
                    <Tag 
                      color={selectedDivision?.deleted_at === null ? 'success' : 'error'}
                      style={{ 
                        width: '100%', 
                        padding: '8px 12px',
                        fontSize: '14px',
                        fontWeight: 600,
                        textAlign: 'center'
                      }}
                    >
                      {selectedDivision?.deleted_at === null ? '● Active' : '● Inactive'}
                    </Tag>
                    <p style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', marginTop: '12px' }}>
                      {selectedDivision?.deleted_at === null ? 'Division is operational' : 'Division is currently inactive'}
                    </p>
                  </Card>

                  {/* Info Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Division Code</span>}
                      value={selectedDivision?.division_code || 'N/A'} 
                      prefix={<Building2 className="w-4 h-4" />}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Company</span>}
                      value={selectedDivision?.company_name || 'N/A'}
                      valueStyle={{ color: 'var(--theme-text-primary)', fontSize: '16px' }}
                      style={{ marginTop: '16px' }}
                    />
                    <Statistic 
                      title={<span style={{ color: 'var(--theme-text-secondary)' }}>Integration Status</span>}
                      value={selectedDivision?.enable_integration ? 'Enabled' : 'Disabled'}
                      valueStyle={{ 
                        color: selectedDivision?.enable_integration ? 'var(--theme-emerald-500)' : 'var(--theme-text-tertiary)',
                        fontSize: '16px'
                      }}
                      style={{ marginTop: '16px' }}
                    />
                  </Card>

                  {/* Metadata Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '12px' }}>
                      Metadata
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--theme-text-secondary)', lineHeight: '1.8' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created:</strong> {selectedDivision?.created_at ? new Date(selectedDivision.created_at).toLocaleString() : 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Created By:</strong> {selectedDivision?.created_by || 'N/A'}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <strong>Last Updated:</strong> {selectedDivision?.updated_at ? new Date(selectedDivision.updated_at).toLocaleString() : 'N/A'}
                      </div>
                      <div>
                        <strong>Updated By:</strong> {selectedDivision?.updated_by || 'N/A'}
                      </div>
                    </div>
                  </Card>

                  {/* Help Card */}
                  <Card style={{ borderRadius: '12px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--theme-text-primary)', marginBottom: '8px' }}>
                      Need Help?
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--theme-text-secondary)', marginBottom: '16px', lineHeight: '1.5' }}>
                      Fields marked with * are required. Make sure integration credentials are accurate before saving.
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

export default EditDivisionPage;